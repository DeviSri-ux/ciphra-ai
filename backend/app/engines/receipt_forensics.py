from __future__ import annotations

import base64
import io
import re
import time
import uuid
from datetime import datetime, timezone
from typing import Optional

import numpy as np
from PIL import ExifTags, Image

from app.schemas import ReceiptForensicsData, ScanEventResponse

EDITING_SOFTWARE_SIGNATURES: tuple[str, ...] = (
    "photoshop",
    "adobe",
    "canva",
    "gimp",
    "pixellab",
    "picsart",
    "snapseed",
    "figma",
    "photopea",
    "corel",
    "lightroom",
    "sketch",
    "illustrator",
    "paint.net",
    "pixelmator",
)


def _validate_utr(utr: Optional[str]) -> tuple[Optional[bool], str]:
    if not utr or not utr.strip():
        return (None, "No UTR entered (optional check skipped)")
    clean = utr.strip()
    if not re.match(r"^\d{12}$", clean):
        return (False, f"Invalid NPCI UTR format ('{clean}'): must be exactly 12 digits")
    if len(set(clean)) <= 2:
        return (False, "Suspicious repeated-digit UTR sequence detected")
    if clean in ("123456789012", "012345678901", "987654321098"):
        return (False, "Sequential placeholder UTR pattern detected")
    return (True, f"Valid 12-digit NPCI UTR structure ({clean})")


def _inspect_metadata(img: Image.Image) -> tuple[Optional[str], list[str]]:
    findings: list[str] = []
    software_detected: Optional[str] = None

    # Inspect PNG/WebP info dictionary
    for key, val in (img.info or {}).items():
        text_val = str(val)
        lower_val = text_val.lower()
        for sig in EDITING_SOFTWARE_SIGNATURES:
            if sig in lower_val:
                software_detected = text_val[:80]
                findings.append(f"Metadata tag '{key}' references image editor: {text_val[:64]}")
                break

    # Inspect EXIF tags if available
    try:
        exif = img.getexif()
        if exif:
            for tag_id, value in exif.items():
                tag_name = str(ExifTags.TAGS.get(tag_id, tag_id))
                val_str = str(value)
                lower_val = val_str.lower()
                if tag_name in ("Software", "ProcessingSoftware", "Artist", "ImageDescription"):
                    for sig in EDITING_SOFTWARE_SIGNATURES:
                        if sig in lower_val:
                            software_detected = software_detected or val_str[:80]
                            findings.append(f"EXIF {tag_name}: {val_str[:64]}")
                            break
    except Exception:
        pass

    if not findings:
        findings.append("No Photoshop/Canva/GIMP software tags in image metadata")

    return (software_detected, findings)


def _build_ela_heatmap_base64(ela_gray: np.ndarray) -> str:
    """Renders an inferno-inspired high-contrast ELA residual heatmap as base64 PNG."""
    # Amplify residuals for human forensic inspection
    p99 = float(np.percentile(ela_gray, 99.2))
    scale = max(p99, 12.0)
    norm = np.clip(ela_gray / scale, 0.0, 1.0)

    # Smooth 4-stop forensic palette: Slate-Navy (#0F172A) -> Cyan (#0284C7) -> Amber (#F59E0B) -> Crimson/White (#FFE4E6 / #E11D48)
    r = np.zeros_like(norm)
    g = np.zeros_like(norm)
    b = np.zeros_like(norm)

    # Low [0.0 .. 0.35]: dark navy -> royal cyan
    m1 = norm < 0.35
    t1 = norm[m1] / 0.35
    r[m1] = 15 + t1 * (2 - 15)
    g[m1] = 23 + t1 * (132 - 23)
    b[m1] = 42 + t1 * (199 - 42)

    # Mid [0.35 .. 0.70]: cyan -> amber
    m2 = (norm >= 0.35) & (norm < 0.70)
    t2 = (norm[m2] - 0.35) / 0.35
    r[m2] = 2 + t2 * (245 - 2)
    g[m2] = 132 + t2 * (158 - 132)
    b[m2] = 199 + t2 * (11 - 199)

    # High [0.70 .. 1.0]: amber -> rose-crimson highlight
    m3 = norm >= 0.70
    t3 = (norm[m3] - 0.70) / 0.30
    r[m3] = 245 + t3 * (255 - 245)
    g[m3] = 158 + t3 * (40 - 158)
    b[m3] = 11 + t3 * (88 - 11)

    rgb = np.stack([r, g, b], axis=-1).clip(0, 255).astype(np.uint8)
    heat_img = Image.fromarray(rgb, mode="RGB")

    # Cap preview dimension at 720px wide for snappy JSON payload
    if heat_img.width > 720:
        ratio = 720.0 / heat_img.width
        heat_img = heat_img.resize(
            (720, max(1, int(heat_img.height * ratio))), Image.Resampling.BILINEAR
        )

    out_buf = io.BytesIO()
    heat_img.save(out_buf, format="PNG", optimize=True)
    encoded = base64.b64encode(out_buf.getvalue()).decode("ascii")
    return f"data:image/png;base64,{encoded}"


def analyze_receipt_image(
    image_bytes: bytes,
    filename: str,
    user_id: str,
    utr: Optional[str] = None,
) -> ScanEventResponse:
    start_ts = time.perf_counter()

    with Image.open(io.BytesIO(image_bytes)) as src_img:
        orig_format = (src_img.format or "UNKNOWN").upper()
        orig_w, orig_h = src_img.size
        software_detected, exif_findings = _inspect_metadata(src_img)
        rgb_img = src_img.convert("RGB")

    # Resize huge screenshots down to max 1280px while preserving aspect ratio for deterministic ELA speed
    if rgb_img.width > 1280 or rgb_img.height > 1280:
        rgb_img.thumbnail((1280, 1280), Image.Resampling.LANCZOS)

    # Real JPEG Error Level Analysis (ELA) at Q=90
    recomp_buf = io.BytesIO()
    rgb_img.save(recomp_buf, format="JPEG", quality=90)
    recomp_buf.seek(0)
    with Image.open(recomp_buf) as recomp_img:
        orig_arr = np.asarray(rgb_img, dtype=np.float32)
        recomp_arr = np.asarray(recomp_img.convert("RGB"), dtype=np.float32)

    abs_diff = np.abs(orig_arr - recomp_arr)
    ela_gray = abs_diff.mean(axis=2)  # H x W residual map

    mean_residual = float(np.mean(ela_gray))
    high_threshold = max(mean_residual * 2.8, 14.0)
    high_residual_pct = float(np.mean(ela_gray > high_threshold) * 100.0)

    # 16x16 spatial block residual variance analysis
    h, w = ela_gray.shape
    bh = max(1, h // 16)
    bw = max(1, w // 16)
    trimmed = ela_gray[: bh * 16, : bw * 16]
    if trimmed.size > 0 and bh > 0 and bw > 0:
        blocks = trimmed.reshape(16, bh, 16, bw).mean(axis=(1, 3))
        block_means = blocks.flatten()
        max_block = float(np.max(block_means))
        median_block = float(np.median(block_means))
        block_std = float(np.std(block_means))
    else:
        max_block = mean_residual
        median_block = mean_residual
        block_std = 0.0

    contrast_ratio = float(max_block / max(median_block, 0.35))

    heatmap_b64 = _build_ela_heatmap_base64(ela_gray)
    utr_valid, utr_note = _validate_utr(utr)

    # Scoring synthesis
    risk_score = 8
    warning_tags: list[str] = []

    if software_detected:
        risk_score += 64
        warning_tags.append(f"Image editor metadata trace ({software_detected[:28]})")

    if (contrast_ratio >= 4.0 and max_block >= 6.2) or (contrast_ratio >= 3.2 and block_std >= 1.8 and max_block >= 5.2):
        risk_score += 64
        warning_tags.append(
            f"Localized ELA residual spike ({contrast_ratio:.1f}x block contrast)"
        )
    elif contrast_ratio >= 3.0 and max_block >= 4.8 and block_std >= 1.1:
        risk_score += 28
        warning_tags.append(f"Moderate spatial compression mismatch ({contrast_ratio:.1f}x)")

    if high_residual_pct >= 6.5 and mean_residual >= 3.0:
        risk_score += 20
        warning_tags.append(f"Anomalous high-error pixel patches ({high_residual_pct:.1f}%)")

    if utr_valid is False:
        risk_score += 35
        warning_tags.append("Invalid or forged 12-digit NPCI UTR pattern")

    risk_score = min(98, max(4, risk_score))

    if risk_score >= 70:
        verdict = "FORGED_RECEIPT"
        threat_class = "C3-Receipt (Manipulated Payment Screenshot)"
        pill = "Forged Receipt ELA"
        while len(warning_tags) < 3:
            defaults = [
                "Inconsistent JPEG re-compression error levels",
                "Text/amount overlay differs from background compression",
                "Verify credit inside official bank statement before releasing goods",
            ]
            for d in defaults:
                if d not in warning_tags and len(warning_tags) < 3:
                    warning_tags.append(d)
        decision_reason = (
            f"Error Level Analysis (ELA at Q=90) detected localized tampering anomalies "
            f"(max 16x16 block residual {max_block:.2f}, contrast ratio {contrast_ratio:.2f}x"
            + (f", editor signature '{software_detected}'" if software_detected else "")
            + (f", UTR check failed: {utr_note}" if utr_valid is False else "")
            + "). Edited numbers, timestamps, or UTR strings compress differently from the original screenshot."
        )
        prevention_advice = (
            "DO NOT release goods or services based on this screenshot. Open your bank/UPI app directly and verify that the exact amount and 12-digit UTR are settled in your account ledger."
        )
        trust_badge = None
    elif risk_score >= 35:
        verdict = "CAUTION"
        threat_class = "C3-Receipt (Inconclusive Compression Variance)"
        pill = "Receipt Requires Ledger Check"
        while len(warning_tags) < 3:
            defaults = [
                f"ELA contrast ratio: {contrast_ratio:.2f}x",
                "Screenshot may have been re-encoded or cropped",
                "Confirm UTR directly in banking app",
            ]
            for d in defaults:
                if d not in warning_tags and len(warning_tags) < 3:
                    warning_tags.append(d)
        decision_reason = (
            f"Receipt shows moderate compression variance (contrast {contrast_ratio:.2f}x, mean residual {mean_residual:.2f}). "
            "Messaging apps can re-encode images, so verify the UTR directly in your bank statement."
        )
        prevention_advice = (
            "Confirm receipt of funds inside your bank/UPI app transaction history before fulfilling the order."
        )
        trust_badge = None
    else:
        verdict = "AUTHENTIC_RECEIPT"
        threat_class = "C3-Receipt (Uniform Compression Integrity)"
        pill = "Authentic Receipt Compression"
        warning_tags = [
            f"Uniform Q=90 ELA profile (contrast {contrast_ratio:.2f}x)",
            "No Photoshop/Canva/GIMP editor tags",
            utr_note if utr_valid else "Consistent pixel residual distribution",
        ]
        decision_reason = (
            f"Error Level Analysis (ELA) shows uniform compression residuals across all 16x16 regions "
            f"(mean {mean_residual:.2f}, contrast {contrast_ratio:.2f}x) with zero image-editor metadata traces."
        )
        prevention_advice = (
            "Image integrity checks passed. As standard financial hygiene, confirm credit settlement in your banking app for high-value transactions."
        )
        trust_badge = "Uniform ELA Integrity Verified"

    latency_ms = round((time.perf_counter() - start_ts) * 1000.0, 2)

    receipt_data = ReceiptForensicsData(
        filename=filename,
        image_width=orig_w,
        image_height=orig_h,
        image_format=orig_format,
        utr_input=utr.strip() if utr else None,
        utr_valid=utr_valid,
        utr_note=utr_note,
        ela_mean_residual=round(mean_residual, 3),
        ela_max_block_residual=round(max_block, 3),
        ela_block_contrast_ratio=round(contrast_ratio, 3),
        ela_high_residual_pct=round(high_residual_pct, 2),
        exif_software_detected=software_detected,
        exif_findings=exif_findings,
        ela_heatmap_base64=heatmap_b64,
    )

    return ScanEventResponse(
        id=str(uuid.uuid4()),
        user_id=user_id,
        scan_type="RECEIPT",
        target_input=f"Receipt: {filename}" + (f" (UTR {utr.strip()})" if utr else ""),
        normalized_target=filename,
        etld_plus_one="ela-q90-forensics",
        verdict=verdict,
        threat_class=threat_class,
        classification_pill=pill,
        risk_score=risk_score,
        latency_ms=latency_ms,
        server_ip="Local Pixel Forensics",
        asn_provider="Pillow + NumPy JPEG ELA (Q=90)",
        tld_risk=f"Format: {orig_format} ({orig_w}x{orig_h})",
        shannon_entropy=round(mean_residual, 3),
        redirect_hops=[],
        dom_findings=exif_findings,
        warning_tags=warning_tags[:3],
        trust_badge=trust_badge,
        decision_reason=decision_reason,
        prevention_advice=prevention_advice,
        upi_details=None,
        receipt_forensics=receipt_data,
        created_at=datetime.now(timezone.utc).isoformat(),
    )
