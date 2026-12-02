from __future__ import annotations

import base64
import json
import os
import sys
from pathlib import Path
from typing import Literal, Optional

# Ensure `app.*` imports resolve both under `uvicorn --app-dir backend` and Vercel Python
BACKEND_DIR = str(Path(__file__).resolve().parent.parent)
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)

from fastapi import FastAPI, File, Form, Header, HTTPException, Query, Request, Response, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from app.engines.benchmark_engine import (
    export_benchmark_chart_png,
    export_benchmark_csv,
    run_ieee_benchmark,
)
from app.engines.link_scanner import scan_link_or_upi
from app.engines.receipt_forensics import analyze_receipt_image
from app.schemas import BenchmarkRunResponse, LinkScanRequest, ScanEventResponse, UserStatsResponse
from app.storage import PreTapStorage

app = FastAPI(
    title="Ciphra AI Forensic & Firewall API",
    version="1.0.0",
    description="Real-Time Zero-Day Impersonation, Deceptive UPI Intent, QRishing, & Forged Payment Receipt Firewall",
)

default_origins = ["http://localhost:3000", "http://127.0.0.1:3000"]
allowed_origins_env = os.getenv("ALLOWED_ORIGINS", "")
env_origins = [
    o.strip()
    for o in allowed_origins_env.split(",")
    if o.strip() and o.strip() != "*"
]
allowed_origins = list(dict.fromkeys(default_origins + env_origins))

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

storage = PreTapStorage()

DEMO_USER_ID = "demo-admin-pretap"
ALLOWED_IMAGE_EXTS = {".png", ".jpg", ".jpeg", ".webp"}


def _decode_jwt_sub(token: str) -> Optional[str]:
    """Extracts `sub` from a Supabase JWT payload safely without leaking secrets."""
    parts = token.split(".")
    if len(parts) != 3:
        return None
    try:
        padded = parts[1] + "=" * ((4 - len(parts[1]) % 4) % 4)
        payload = json.loads(base64.urlsafe_b64decode(padded.encode("utf-8")).decode("utf-8"))
        sub = payload.get("sub")
        return str(sub) if sub else None
    except Exception:
        return None


def _resolve_user_id(
    request: Request,
    authorization: Optional[str] = None,
    x_pretap_user_id: Optional[str] = None,
) -> str:
    if authorization and authorization.lower().startswith("bearer "):
        token = authorization.split(" ", 1)[1].strip()
        sub = _decode_jwt_sub(token)
        if sub:
            return sub

    demo_cookie = request.cookies.get("pretap_demo_session")
    if demo_cookie == "active":
        return DEMO_USER_ID

    if x_pretap_user_id and x_pretap_user_id.strip():
        return x_pretap_user_id.strip()[:128]

    return "public-sandbox"


@app.get("/api/health")
def health_check() -> dict[str, str]:
    return {"status": "ok", "service": "Ciphra AI Forensic Firewall", "version": "1.0.0"}


@app.post("/api/v1/auth/demo")
def demo_login(response: Response) -> dict[str, str]:
    response.set_cookie(
        key="pretap_demo_session",
        value="active",
        httponly=False,
        samesite="lax",
        max_age=60 * 60 * 24 * 7,
        path="/",
    )
    return {
        "user_id": DEMO_USER_ID,
        "email": "admin@ciphra.ai",
        "role": "Demo Security Analyst",
        "status": "authenticated",
    }


@app.post("/api/v1/auth/logout")
def demo_logout(response: Response) -> dict[str, str]:
    response.delete_cookie(key="pretap_demo_session", path="/")
    return {"status": "signed_out"}


@app.post("/api/v1/scan/link", response_model=ScanEventResponse)
async def scan_link_endpoint(
    payload: LinkScanRequest,
    request: Request,
    authorization: Optional[str] = Header(default=None),
    x_pretap_user_id: Optional[str] = Header(default=None),
) -> ScanEventResponse:
    user_id = _resolve_user_id(request, authorization, x_pretap_user_id)
    event = scan_link_or_upi(
        target=payload.target,
        user_id=user_id,
        scan_type=payload.scan_type,
        allow_network=payload.allow_network,
    )
    if payload.persist and user_id != "public-sandbox":
        await storage.save_scan_event(event)
    return event


@app.post("/api/v1/scan/receipt", response_model=ScanEventResponse)
async def scan_receipt_endpoint(
    request: Request,
    file: UploadFile = File(...),
    utr: Optional[str] = Form(default=None),
    persist: bool = Form(default=True),
    authorization: Optional[str] = Header(default=None),
    x_pretap_user_id: Optional[str] = Header(default=None),
) -> ScanEventResponse:
    filename = file.filename or "payment_receipt.png"
    ext = Path(filename).suffix.lower()
    if ext not in ALLOWED_IMAGE_EXTS:
        raise HTTPException(
            status_code=400,
            detail="Unsupported file type. Upload a .png, .jpg, .jpeg, or .webp payment screenshot.",
        )

    raw_bytes = await file.read()
    if not raw_bytes:
        raise HTTPException(status_code=400, detail="Uploaded image file is empty.")
    if len(raw_bytes) > 12 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Image exceeds 12 MB limit.")

    user_id = _resolve_user_id(request, authorization, x_pretap_user_id)
    try:
        event = analyze_receipt_image(
            image_bytes=raw_bytes,
            filename=filename,
            user_id=user_id,
            utr=utr,
        )
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Failed to decode image for ELA: {exc}") from exc

    if persist and user_id != "public-sandbox":
        await storage.save_scan_event(event)
    return event


@app.get("/api/v1/events", response_model=list[ScanEventResponse])
async def list_events_endpoint(
    request: Request,
    limit: int = Query(default=50, ge=1, le=200),
    authorization: Optional[str] = Header(default=None),
    x_pretap_user_id: Optional[str] = Header(default=None),
) -> list[ScanEventResponse]:
    user_id = _resolve_user_id(request, authorization, x_pretap_user_id)
    if user_id == "public-sandbox":
        return []
    return await storage.list_scan_events(user_id=user_id, limit=limit)


@app.get("/api/v1/events/{event_id}", response_model=ScanEventResponse)
async def get_event_endpoint(
    event_id: str,
    request: Request,
    authorization: Optional[str] = Header(default=None),
    x_pretap_user_id: Optional[str] = Header(default=None),
) -> ScanEventResponse:
    user_id = _resolve_user_id(request, authorization, x_pretap_user_id)
    event = await storage.get_scan_event(user_id=user_id, event_id=event_id)
    if not event:
        raise HTTPException(status_code=404, detail="Forensic event not found for this user.")
    return event


@app.delete("/api/v1/events/{event_id}")
async def delete_event_endpoint(
    event_id: str,
    request: Request,
    authorization: Optional[str] = Header(default=None),
    x_pretap_user_id: Optional[str] = Header(default=None),
) -> dict[str, bool]:
    user_id = _resolve_user_id(request, authorization, x_pretap_user_id)
    removed = await storage.delete_scan_event(user_id=user_id, event_id=event_id)
    return {"deleted": removed}


@app.get("/api/v1/stats", response_model=UserStatsResponse)
async def user_stats_endpoint(
    request: Request,
    authorization: Optional[str] = Header(default=None),
    x_pretap_user_id: Optional[str] = Header(default=None),
) -> UserStatsResponse:
    user_id = _resolve_user_id(request, authorization, x_pretap_user_id)
    if user_id == "public-sandbox":
        return UserStatsResponse(
            user_id=user_id,
            total_scans=0,
            safe_count=0,
            caution_count=0,
            threat_count=0,
            forged_receipt_count=0,
            safe_percentage=0.0,
            threat_percentage=0.0,
            mean_latency_ms=0.0,
        )
    return await storage.get_user_stats(user_id=user_id)


@app.post("/api/v1/benchmark/run", response_model=BenchmarkRunResponse)
async def run_benchmark_endpoint(
    request: Request,
    authorization: Optional[str] = Header(default=None),
    x_pretap_user_id: Optional[str] = Header(default=None),
) -> BenchmarkRunResponse:
    user_id = _resolve_user_id(request, authorization, x_pretap_user_id)
    result = run_ieee_benchmark(user_id=user_id)
    if user_id != "public-sandbox":
        await storage.save_benchmark_run(result)
    return result


@app.get("/api/v1/benchmark/latest", response_model=Optional[BenchmarkRunResponse])
async def latest_benchmark_endpoint(
    request: Request,
    authorization: Optional[str] = Header(default=None),
    x_pretap_user_id: Optional[str] = Header(default=None),
) -> Optional[BenchmarkRunResponse]:
    user_id = _resolve_user_id(request, authorization, x_pretap_user_id)
    if user_id == "public-sandbox":
        return None
    return await storage.get_latest_benchmark_run(user_id=user_id)


@app.get("/api/v1/benchmark/export")
async def export_benchmark_endpoint(
    request: Request,
    format: Literal["csv", "png"] = Query(default="csv"),
    chart: Literal["comparison", "ablation", "latency_fpr"] = Query(default="comparison"),
    authorization: Optional[str] = Header(default=None),
    x_pretap_user_id: Optional[str] = Header(default=None),
) -> Response:
    user_id = _resolve_user_id(request, authorization, x_pretap_user_id)
    run = await storage.get_latest_benchmark_run(user_id=user_id)
    if not run:
        run = run_ieee_benchmark(user_id=user_id)
        if user_id != "public-sandbox":
            await storage.save_benchmark_run(run)

    if format == "csv":
        csv_text = export_benchmark_csv(run)
        return Response(
            content=csv_text,
            media_type="text/csv",
            headers={"Content-Disposition": 'attachment; filename="ciphra_ieee_benchmark_1000.csv"'},
        )

    png_bytes = export_benchmark_chart_png(run, chart_type=chart)
    return Response(
        content=png_bytes,
        media_type="image/png",
        headers={
            "Content-Disposition": f'attachment; filename="ciphra_ieee_{chart}_300dpi.png"'
        },
    )
