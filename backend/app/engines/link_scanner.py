from __future__ import annotations

import re
import time
import uuid
from datetime import datetime, timezone
from urllib.parse import parse_qs, unquote, urlparse

from app.engines.forensics import (
    HIGH_RISK_TLDS,
    SHORTENER_DOMAINS,
    compute_shannon_entropy,
    extract_etld_plus_one,
    extract_tld,
    is_ip_literal,
    resolve_infrastructure_forensics,
    unroll_url_chain,
)
from app.schemas import RedirectHop, ScanEventResponse, ScanType, UpiDetails

# Class C0: Official Government & Regulated Banking Infrastructure (right-anchored eTLD+1)
OFFICIAL_GOV_SUFFIXES: tuple[str, ...] = (".gov.in", ".nic.in", ".org.in")
OFFICIAL_BANK_SUFFIXES: tuple[str, ...] = (".bank.in",)
OFFICIAL_EXACT_ETLD: set[str] = {
    "uidai.gov.in",
    "incometax.gov.in",
    "parivahan.gov.in",
    "digilocker.gov.in",
    "epfindia.gov.in",
    "irctc.co.in",
    "onlinesbi.sbi",
    "sbi.bank.in",
    "onlinesbi.sbi.bank.in",
    "sbi.co.in",
    "hdfcbank.com",
    "icicibank.com",
    "axisbank.com",
    "kotak.com",
    "npci.org.in",
    "rbi.org.in",
    "bhimupi.org.in",
    "pnbindia.in",
    "bankofbaroda.in",
    "canarabank.com",
}

# Class C1: Benign Collaborative, Office, Hackathon, Academic & Mainstream Verified Domains
BENIGN_COLLAB_HOSTS: set[str] = {
    "docs.google.com",
    "forms.gle",
    "drive.google.com",
    "meet.google.com",
    "zoom.us",
    "us02web.zoom.us",
    "us04web.zoom.us",
    "teams.microsoft.com",
    "github.com",
    "gitlab.com",
    "linkedin.com",
    "youtube.com",
    "youtu.be",
    "unstop.com",
    "devfolio.co",
    "hackerearth.com",
    "zoho.com",
    "notion.so",
    "canva.com",
    "amazon.in",
    "flipkart.com",
    "coursera.org",
    "nptel.ac.in",
}
BENIGN_COLLAB_ETLDS: set[str] = {
    "zoom.us",
    "github.com",
    "gitlab.com",
    "linkedin.com",
    "youtube.com",
    "youtu.be",
    "unstop.com",
    "devfolio.co",
    "hackerearth.com",
    "zoho.com",
    "notion.so",
    "canva.com",
    "amazon.in",
    "flipkart.com",
    "forms.gle",
    "coursera.org",
}
BENIGN_EDU_SUFFIXES: tuple[str, ...] = (".edu.in", ".ac.in", ".edu")

# Protected brands/tokens for spoof & typosquat detection
PROTECTED_BRAND_TOKENS: set[str] = {
    "uidai",
    "aadhaar",
    "incometax",
    "parivahan",
    "digilocker",
    "epfo",
    "epfindia",
    "irctc",
    "npci",
    "onlinesbi",
    "sbi",
    "hdfcbank",
    "hdfc",
    "icicibank",
    "icici",
    "axisbank",
    "kotak",
    "rbi",
    "bhim",
    "paytm",
    "phonepe",
    "gpay",
    "amazon",
    "flipkart",
    "google",
    "microsoft",
    "github",
    "gov",
    "nic",
}

TYPOSQUAT_REFERENCE_DOMAINS: tuple[str, ...] = (
    "uidai.gov.in",
    "onlinesbi.sbi",
    "sbi.bank.in",
    "onlinesbi.sbi.bank.in",
    "hdfcbank.com",
    "icicibank.com",
    "incometax.gov.in",
    "digilocker.gov.in",
    "npci.org.in",
    "parivahan.gov.in",
    "docs.google.com",
    "github.com",
)

SUSPICIOUS_URL_KEYWORDS: tuple[str, ...] = (
    "kyc",
    "verify",
    "refund",
    "cashback",
    "reward",
    "prize",
    "subsidy",
    "suspend",
    "blocked",
    "urgent",
    "login-update",
    "pan-update",
    "aadhaar-update",
    "claim",
    "ekyc",
    "re-verify",
)

UPI_LURE_KEYWORDS: tuple[str, ...] = (
    "refund",
    "cashback",
    "kyc",
    "prize",
    "subsidy",
    "reward",
    "lottery",
    "claim",
    "bonus",
    "verify",
    "urgent",
    "fine",
    "penalty",
    "tax",
    "reversal",
    "ekyc",
    "winner",
    "grant",
)

PERSONAL_VPA_HANDLES: set[str] = {
    "okicici",
    "okaxis",
    "okhdfcbank",
    "oksbi",
    "ybl",
    "axl",
    "ibl",
    "paytm",
    "apl",
    "upi",
    "fbl",
    "barodampay",
    "icici",
}


def _normalize_homoglyphs(text: str) -> str:
    s = text.lower()
    s = s.replace("rn", "m").replace("vv", "w").replace("cl", "d")
    trans = str.maketrans({"0": "o", "1": "l", "3": "e", "5": "s", "4": "a", "7": "t", "@": "a"})
    return s.translate(trans)


def _levenshtein(a: str, b: str) -> int:
    if a == b:
        return 0
    if not a:
        return len(b)
    if not b:
        return len(a)
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a, start=1):
        curr = [i]
        for j, cb in enumerate(b, start=1):
            cost = 0 if ca == cb else 1
            curr.append(min(curr[-1] + 1, prev[j] + 1, prev[j - 1] + cost))
        prev = curr
    return prev[-1]


def _is_official_c0(host: str, etld: str) -> bool:
    if not host or not etld:
        return False
    if etld in OFFICIAL_EXACT_ETLD:
        return True
    if etld.endswith(OFFICIAL_GOV_SUFFIXES + OFFICIAL_BANK_SUFFIXES) and (
        host == etld or host.endswith("." + etld)
    ):
        return True
    return False


def _is_benign_c1(host: str, etld: str) -> bool:
    if not host or not etld:
        return False
    if etld in BENIGN_COLLAB_ETLDS:
        return True
    for allowed_host in BENIGN_COLLAB_HOSTS:
        if host == allowed_host or host.endswith("." + allowed_host):
            return True
    if etld.endswith(BENIGN_EDU_SUFFIXES) and (host == etld or host.endswith("." + etld)):
        return True
    return False


def _analyze_upi_intent(
    raw_target: str,
    user_id: str,
    scan_type: ScanType,
    start_ts: float,
) -> ScanEventResponse:
    parsed = urlparse(raw_target)
    qs = parse_qs(parsed.query, keep_blank_values=True)

    pa = unquote((qs.get("pa") or [""])[0]).strip()
    pn = unquote((qs.get("pn") or [""])[0]).strip()
    am_raw = unquote((qs.get("am") or [""])[0]).strip()
    mc = unquote((qs.get("mc") or [""])[0]).strip()
    tn = unquote((qs.get("tn") or [""])[0]).strip()
    cu = unquote((qs.get("cu") or ["INR"])[0]).strip() or "INR"
    tr = unquote((qs.get("tr") or [""])[0]).strip()

    vpa_handle = pa.split("@", 1)[1].lower() if "@" in pa else ""
    vpa_user = pa.split("@", 1)[0].lower() if "@" in pa else pa.lower()
    is_personal_vpa = vpa_handle in PERSONAL_VPA_HANDLES or not bool(mc and mc != "0000")

    try:
        amount_val = float(am_raw) if am_raw else 0.0
    except ValueError:
        amount_val = 0.0

    combined_text = f"{vpa_user} {pn} {tn} {tr}".lower()
    lure_hits = [kw for kw in UPI_LURE_KEYWORDS if kw in combined_text]

    gov_or_bank_impersonation = any(
        tok in combined_text
        for tok in ("uidai", "rbi", "sbi", "hdfc", "icici", "npci", "incometax", "govt", "government")
    )

    entropy = compute_shannon_entropy(raw_target)
    warning_tags: list[str] = []
    risk_score = 12

    if lure_hits:
        risk_score += 46
        warning_tags.append(f"Deceptive lure intent: {', '.join(lure_hits[:3])}")
    if amount_val > 0:
        risk_score += 24
        warning_tags.append(f"Outbound debit request (INR {amount_val:,.0f})")
    if is_personal_vpa and (lure_hits or gov_or_bank_impersonation or amount_val > 0):
        risk_score += 14
        warning_tags.append(f"Unverified personal VPA (@{vpa_handle or 'unknown'})")
    if gov_or_bank_impersonation and is_personal_vpa:
        risk_score += 12
        warning_tags.append("Claims official bank/gov entity on personal VPA")

    if not pa or "@" not in pa:
        risk_score = max(risk_score, 78)
        warning_tags.append("Malformed or missing VPA payee address")

    risk_score = min(98, max(5, risk_score))

    if risk_score >= 70:
        verdict = "PHISHING"
        threat_class = "C3-UPI (Deceptive UPI Deep-Link)"
        pill = "Fake UPI Refund Trap" if any(k in lure_hits for k in ("refund", "cashback", "reward", "reversal")) else "Deceptive UPI Intent"
        while len(warning_tags) < 3:
            fallback = [
                "PIN entry authorizes money OUT, never IN",
                "Missing verified NPCI merchant category code",
                "High-risk payment lure detected",
            ]
            for f in fallback:
                if f not in warning_tags and len(warning_tags) < 3:
                    warning_tags.append(f)
        decision_reason = (
            f"Ciphra intercepted a deceptive UPI pay intent addressed to '{pa or 'unknown VPA'}' "
            f"with amount INR {amount_val:,.2f} and lure signals ({', '.join(lure_hits) or 'impersonation'}). "
            "Approving a upi://pay intent debits funds from your account — receiving a refund or cashback NEVER requires tapping a pay link or entering your UPI PIN."
        )
        prevention_advice = (
            "Do NOT tap or enter your UPI PIN. Close your payment app immediately and verify any refund directly inside the official merchant or bank portal."
        )
        trust_badge = None
    elif risk_score >= 35:
        verdict = "CAUTION"
        threat_class = "C3-UPI (Unverified Payment Intent)"
        pill = "Unverified UPI Pay Intent"
        if len(warning_tags) == 0:
            warning_tags = [
                "Unverified merchant category code",
                "Verify payee identity before PIN entry",
                "Confirm exact debit amount",
            ]
        decision_reason = (
            f"UPI payment link targets VPA '{pa}' without a verified merchant category code (mc). "
            "Confirm the recipient's identity independently before authorizing."
        )
        prevention_advice = (
            "Verify the recipient name matches the intended payee and confirm you are sending—not expecting to receive—money."
        )
        trust_badge = None
    else:
        verdict = "SAFE"
        threat_class = "C3-UPI (Clean Merchant / Peer Intent)"
        pill = "Verified UPI Structure"
        warning_tags = [
            "No refund/KYC lure signatures",
            f"Payee VPA: {pa}",
            "Standard NPCI UPI schema",
        ]
        decision_reason = (
            f"UPI intent to '{pa}' contains no deceptive refund/KYC lure keywords or institutional impersonation markers."
        )
        prevention_advice = (
            "Standard safety check: still verify the payee name and amount on your UPI app screen before entering your PIN."
        )
        trust_badge = "Clean UPI Intent Schema"

    latency_ms = round((time.perf_counter() - start_ts) * 1000.0, 2)

    return ScanEventResponse(
        id=str(uuid.uuid4()),
        user_id=user_id,
        scan_type="UPI" if scan_type == "LINK" else scan_type,
        target_input=raw_target,
        normalized_target=raw_target,
        etld_plus_one=vpa_handle or "upi-intent",
        verdict=verdict,
        threat_class=threat_class,
        classification_pill=pill,
        risk_score=risk_score,
        latency_ms=latency_ms,
        server_ip="N/A (UPI Deep-Link)",
        asn_provider="NPCI UPI Intent Protocol (upi://pay)",
        tld_risk="N/A (Deep-Link URI)",
        shannon_entropy=entropy,
        redirect_hops=[
            RedirectHop(step=1, url=raw_target, status_code=None, note="UPI Intent Payload")
        ],
        dom_findings=[],
        warning_tags=warning_tags[:3],
        trust_badge=trust_badge,
        decision_reason=decision_reason,
        prevention_advice=prevention_advice,
        upi_details=UpiDetails(
            pa=pa,
            pn=pn,
            am=am_raw,
            mc=mc,
            tn=tn,
            cu=cu,
            tr=tr,
            lure_keywords_found=lure_hits,
            is_personal_vpa=is_personal_vpa,
        ),
        receipt_forensics=None,
        created_at=datetime.now(timezone.utc).isoformat(),
    )


def scan_link_or_upi(
    target: str,
    user_id: str,
    scan_type: ScanType = "LINK",
    allow_network: bool = True,
) -> ScanEventResponse:
    start_ts = time.perf_counter()
    raw = target.strip()

    # Handle direct UPI URI or QR payload containing UPI URI
    if raw.lower().startswith("upi://"):
        return _analyze_upi_intent(raw, user_id=user_id, scan_type=scan_type, start_ts=start_ts)

    # Stage 1: Shortened URL unroller, open-redirect expansion, and right-anchored eTLD+1
    unroll = unroll_url_chain(raw, max_hops=5, allow_network=allow_network)

    # If an open redirect or shortener unrolled into a upi:// URI, analyze it as UPI!
    if unroll.final_url.lower().startswith("upi://"):
        event = _analyze_upi_intent(
            unroll.final_url, user_id=user_id, scan_type=scan_type, start_ts=start_ts
        )
        event.target_input = raw
        event.redirect_hops = unroll.hops
        return event

    final_host = unroll.final_hostname
    etld = unroll.etld_plus_one
    parsed_final = urlparse(unroll.final_url)
    path_and_query = f"{parsed_final.path}?{parsed_final.query}".lower()
    entropy = compute_shannon_entropy(unroll.final_url)

    server_ip, asn_provider, tld_risk = resolve_infrastructure_forensics(
        final_host, etld, allow_network=allow_network
    )

    # Check Stage 2 classes
    # First: check if C0 or C1 AND ensure no external open-redirect trap to an untrusted domain
    has_dom_exfil = len(unroll.dom_findings) > 0
    untrusted_open_redirect = unroll.open_redirect_detected and not (
        _is_official_c0(final_host, etld) or _is_benign_c1(final_host, etld)
    )

    if _is_official_c0(final_host, etld) and not untrusted_open_redirect:
        risk_score = 0
        if etld.endswith(".bank.in"):
            trust_badge = "Official RBI/NPCI .bank.in Registry"
        elif etld.endswith((".gov.in", ".nic.in")):
            trust_badge = "Official .gov.in Registry"
        elif etld.endswith(".org.in"):
            trust_badge = "Official .org.in Institutional Registry"
        else:
            trust_badge = "Official Banking / Sovereign Infrastructure"
        latency_ms = round((time.perf_counter() - start_ts) * 1000.0, 2)
        return ScanEventResponse(
            id=str(uuid.uuid4()),
            user_id=user_id,
            scan_type=scan_type,
            target_input=raw,
            normalized_target=unroll.final_url,
            etld_plus_one=etld,
            verdict="SAFE",
            threat_class="C0 (Official Gov/Bank)",
            classification_pill="Verified Official Gov/Bank Portal",
            risk_score=risk_score,
            latency_ms=latency_ms,
            server_ip=server_ip,
            asn_provider=asn_provider,
            tld_risk=tld_risk,
            shannon_entropy=entropy,
            redirect_hops=unroll.hops,
            dom_findings=unroll.dom_findings,
            warning_tags=[
                f"Right-anchored eTLD+1: {etld}",
                trust_badge,
                "Zero external redirect traps",
            ],
            trust_badge=trust_badge,
            decision_reason=(
                f"Verified Official Gov/Bank Portal — Safe to Open. Right-anchored registrable domain '{etld}' "
                "matches sovereign government or regulated banking registry with zero external open-redirect hops."
            ),
            prevention_advice="Safe to proceed. Always ensure your browser address bar retains HTTPS padlock.",
            upi_details=None,
            receipt_forensics=None,
            created_at=datetime.now(timezone.utc).isoformat(),
        )

    if _is_benign_c1(final_host, etld) and not untrusted_open_redirect:
        risk_score = 7 if etld.endswith(BENIGN_EDU_SUFFIXES) else 9
        trust_badge = "Verified Collaborative / Academic Link"
        latency_ms = round((time.perf_counter() - start_ts) * 1000.0, 2)
        return ScanEventResponse(
            id=str(uuid.uuid4()),
            user_id=user_id,
            scan_type=scan_type,
            target_input=raw,
            normalized_target=unroll.final_url,
            etld_plus_one=etld,
            verdict="SAFE",
            threat_class="C1 (Benign Collaborative & Institutional)",
            classification_pill="Verified Office / College Link",
            risk_score=risk_score,
            latency_ms=latency_ms,
            server_ip=server_ip,
            asn_provider=asn_provider,
            tld_risk=tld_risk,
            shannon_entropy=entropy,
            redirect_hops=unroll.hops,
            dom_findings=unroll.dom_findings,
            warning_tags=[
                f"Verified host: {etld}",
                "Authorized academic / workplace / consumer domain",
                "Zero external open-redirect traps",
            ],
            trust_badge=trust_badge,
            decision_reason=(
                f"Verified Safe Office / College / Everyday Link. Right-anchored domain '{etld}' belongs to "
                "an authorized institutional, workplace, or verified consumer platform with zero external open-redirect traps."
            ),
            prevention_advice="Safe to open. Only submit personal credentials if you recognize the form organizer.",
            upi_details=None,
            receipt_forensics=None,
            created_at=datetime.now(timezone.utc).isoformat(),
        )

    # Otherwise evaluate Stage 2 Threat Signals (C2 Zero-Day Impersonation & .gov Spoofing)
    risk_score = 10
    warning_tags: list[str] = []
    pill = "Suspicious Unverified Link"
    reasons: list[str] = []

    subdomain_part = final_host[: -len(etld)].rstrip(".") if etld and final_host.endswith(etld) else final_host
    full_left_and_path = f"{subdomain_part}.{path_and_query}"

    # Signal 1: .gov / .nic / .bank.in / brand / domain-in-subdomain impersonation inside non-official domain
    gov_spoof_hit = bool(
        re.search(r"(^|[.\-])(gov|nic)([.\-]|$)", subdomain_part)
        or "gov.in" in subdomain_part
        or "nic.in" in subdomain_part
        or "bank.in" in subdomain_part
        or "gov.in" in path_and_query
        or "bank.in" in path_and_query
    )
    domain_in_subdomain = bool(
        re.search(r"\.(com|org|net|edu|in|co)\b", subdomain_part)
    )
    brand_hits = [
        tok
        for tok in PROTECTED_BRAND_TOKENS
        if tok not in ("gov", "nic") and (tok in subdomain_part or tok in etld.split(".")[0])
    ]

    if gov_spoof_hit:
        risk_score += 56
        is_bank_in_spoof = "bank.in" in subdomain_part or "bank.in" in path_and_query
        if is_bank_in_spoof and not (
            re.search(r"(^|[.\-])(gov|nic)([.\-]|$)", subdomain_part)
            or "gov.in" in subdomain_part
            or "nic.in" in subdomain_part
        ):
            pill = ".bank.in Subdomain Spoof"
            warning_tags.append(f"'.bank.in' decoy placed inside non-bank domain '{etld}'")
            reasons.append(
                f"Deceptive subdomain impersonation: '.bank.in' appears in '{final_host}' while the true right-anchored owner is '{etld}'."
            )
        else:
            pill = ".gov Subdomain Spoof"
            warning_tags.append(f"'.gov/.nic' decoy placed inside non-gov domain '{etld}'")
            reasons.append(
                f"Deceptive subdomain impersonation: '.gov' or '.nic' appears in '{final_host}' while the true right-anchored owner is '{etld}'."
            )
    elif domain_in_subdomain or brand_hits:
        risk_score += 52 if domain_in_subdomain else 48
        pill = "Zero-Day Brand Impersonation"
        hit_label = ", ".join(brand_hits[:2]) if brand_hits else subdomain_part
        warning_tags.append(f"Impersonates protected brand ({hit_label}) on '{etld}'")
        reasons.append(
            f"Domain '{final_host}' embeds protected domain/brand tokens ({hit_label}) under unverified owner '{etld}'."
        )

    # Signal 2: Homoglyph / Levenshtein typosquat check
    norm_etld = _normalize_homoglyphs(etld)
    typosquat_match = None
    for ref in TYPOSQUAT_REFERENCE_DOMAINS:
        if etld != ref and (_levenshtein(etld, ref) <= 2 or _levenshtein(norm_etld, ref) <= 2):
            typosquat_match = ref
            break
        ref_base = ref.split(".")[0]
        etld_base = norm_etld.split(".")[0]
        if etld != ref and len(ref_base) >= 5 and _levenshtein(etld_base, ref_base) == 1:
            typosquat_match = ref
            break

    if typosquat_match or "xn--" in final_host:
        risk_score += 42
        if pill == "Suspicious Unverified Link":
            pill = "Homoglyph Typosquat Trap"
        warning_tags.append(
            f"Lookalike typosquat of '{typosquat_match}'" if typosquat_match else "Punycode/IDN homoglyph encoding (xn--)"
        )
        reasons.append(
            f"Character-substitution / typosquat similarity detected against '{typosquat_match or 'official registry'}'."
        )

    # Signal 3: High-risk TLD or Raw IP literal
    tld = extract_tld(etld)
    if is_ip_literal(final_host):
        risk_score += 45
        pill = "Raw IP Phishing Endpoint"
        warning_tags.append("Direct IP address URL hides domain identity")
        reasons.append("Legitimate banking and government services do not serve login portals over raw IP literals.")
    elif tld in HIGH_RISK_TLDS:
        risk_score += 24
        warning_tags.append(f"Abuse-prone top-level domain (.{tld})")
        reasons.append(f"Hosted on '.{tld}', a high-abuse disposable TLD frequently used in zero-day campaigns.")

    # Signal 4: Shortened URL or Open Redirect Trap
    if unroll.shortener_detected:
        risk_score += 36
        if pill == "Suspicious Unverified Link":
            pill = "Short-URL Redirect Trap"
        warning_tags.append("Shortened URL masks true destination domain")
        reasons.append(
            "Link uses a URL shortener that obscures the final landing domain before tap."
        )
    if untrusted_open_redirect:
        risk_score += 34
        if pill == "Suspicious Unverified Link":
            pill = "Open-Redirect Payload Trap"
        warning_tags.append("Query-string open redirect chain detected")
        reasons.append(
            "Link embeds a redirect parameter forwarding users away from the apparent host."
        )

    # Signal 5: Lure keywords, excessive subdomains, @ obfuscation, entropy, DOM exfil
    kw_hits = [kw for kw in SUSPICIOUS_URL_KEYWORDS if kw in full_left_and_path]
    if kw_hits:
        risk_score += 26 if (tld in HIGH_RISK_TLDS or unroll.shortener_detected) else 18
        warning_tags.append(f"Urgency/credential lure keywords ({', '.join(kw_hits[:2])})")

    if "@" in raw.split("?", 1)[0]:
        risk_score += 30
        warning_tags.append("'@' credential obfuscation in URL authority")

    label_count = len([p for p in final_host.split(".") if p])
    if label_count >= 4:
        risk_score += 14
        warning_tags.append(f"Deep subdomain nesting ({label_count} DNS labels)")

    if entropy >= 3.95:
        risk_score += 12
        warning_tags.append(f"High lexical Shannon entropy (H={entropy})")

    if has_dom_exfil:
        risk_score += 28
        warning_tags.append("DOM form exfiltrates credentials externally")
        reasons.extend(unroll.dom_findings)

    # Concrete malicious evidence gate: prevent benign unknown blogs/sites from hitting PHISHING (>= 70)
    shortener_with_lure = unroll.shortener_detected and (
        bool(kw_hits)
        or any(tok in path_and_query for tok in ("gov", "sbi", "hdfc", "icici", "aadhaar", "upi"))
    )
    has_concrete_malicious_evidence = any(
        [
            gov_spoof_hit,
            domain_in_subdomain,
            bool(brand_hits),
            bool(typosquat_match) or "xn--" in final_host,
            is_ip_literal(final_host) or "@" in raw.split("?", 1)[0],
            tld in HIGH_RISK_TLDS and bool(kw_hits),
            has_dom_exfil,
            untrusted_open_redirect,
            shortener_with_lure,
        ]
    )

    if not has_concrete_malicious_evidence:
        risk_score = min(risk_score, 58)

    risk_score = min(98, max(8, risk_score))

    if risk_score >= 70:
        verdict = "PHISHING"
        threat_class = "C2 (Zero-Day Impersonation & .gov Spoofing)"
        if scan_type == "QR":
            pill = "Malicious QRishing Payload" if pill == "Suspicious Unverified Link" else pill
        while len(warning_tags) < 3:
            defaults = [
                f"Unverified registrable owner ({etld or 'unknown'})",
                "Zero-day impersonation heuristic triggered",
                "Do not enter OTP, Aadhaar, or bank credentials",
            ]
            for d in defaults:
                if d not in warning_tags and len(warning_tags) < 3:
                    warning_tags.append(d)
        decision_reason = (
            " ".join(reasons)
            if reasons
            else f"Zero-day threat heuristics flagged '{final_host}' (eTLD+1: '{etld}') with risk score {risk_score}/100."
        )
        prevention_advice = (
            "DO NOT TAP or enter Aadhaar, PAN, OTP, or banking passwords. Access government or bank portals exclusively by typing official .gov.in or bank URLs directly."
        )
        trust_badge = None
    elif risk_score >= 35:
        verdict = "CAUTION"
        threat_class = "C2-Watch (Unverified / Obfuscated Link)"
        if pill == "Suspicious Unverified Link":
            pill = "Unverified Short/External Link"
        while len(warning_tags) < 3:
            defaults = [
                f"Right-anchored owner: {etld or 'unknown'}",
                "Not in official institutional allowlist",
                "Inspect destination before submitting data",
            ]
            for d in defaults:
                if d not in warning_tags and len(warning_tags) < 3:
                    warning_tags.append(d)
        decision_reason = (
            " ".join(reasons)
            if reasons
            else f"Link resolves to unverified domain '{etld}' with moderate structural risk signals."
        )
        prevention_advice = (
            "Proceed with caution. Verify the sender's identity before signing in or sharing sensitive documents."
        )
        trust_badge = None
    else:
        verdict = "SAFE"
        threat_class = "C1-General (Clean Web Destination)"
        pill = "Low-Risk Web Destination"
        warning_tags = [
            f"Right-anchored eTLD+1: {etld or final_host}",
            "No brand spoof or redirect traps",
            f"Normal lexical entropy (H={entropy})",
        ]
        decision_reason = (
            f"No phishing, homoglyph, .gov spoof, or open-redirect indicators detected on '{etld or final_host}'."
        )
        prevention_advice = "Link appears structurally clean. Always verify SSL padlock before entering credentials."
        trust_badge = "Clean Structural Check"

    latency_ms = round((time.perf_counter() - start_ts) * 1000.0, 2)

    return ScanEventResponse(
        id=str(uuid.uuid4()),
        user_id=user_id,
        scan_type=scan_type,
        target_input=raw,
        normalized_target=unroll.final_url,
        etld_plus_one=etld or final_host,
        verdict=verdict,
        threat_class=threat_class,
        classification_pill=pill,
        risk_score=risk_score,
        latency_ms=latency_ms,
        server_ip=server_ip,
        asn_provider=asn_provider,
        tld_risk=tld_risk,
        shannon_entropy=entropy,
        redirect_hops=unroll.hops,
        dom_findings=unroll.dom_findings,
        warning_tags=warning_tags[:3],
        trust_badge=trust_badge,
        decision_reason=decision_reason,
        prevention_advice=prevention_advice,
        upi_details=None,
        receipt_forensics=None,
        created_at=datetime.now(timezone.utc).isoformat(),
    )
