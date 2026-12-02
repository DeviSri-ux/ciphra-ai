from __future__ import annotations

import ipaddress
import math
import re
import socket
from dataclasses import dataclass, field
from typing import Optional
from urllib.parse import parse_qs, unquote, urljoin, urlparse

import httpx

from app.schemas import RedirectHop

# Multi-label public suffixes for accurate right-anchored eTLD+1 extraction
MULTI_PART_TLDS: set[str] = {
    "gov.in",
    "nic.in",
    "bank.in",
    "org.in",
    "ac.in",
    "edu.in",
    "res.in",
    "co.in",
    "net.in",
    "ernet.in",
    "co.uk",
    "org.uk",
    "gov.uk",
    "ac.uk",
    "com.au",
    "gov.au",
    "edu.au",
    "co.jp",
    "go.jp",
    "ac.jp",
    "com.sg",
    "gov.sg",
    "edu.sg",
    "com.br",
    "gov.br",
}

SHORTENER_DOMAINS: set[str] = {
    "bit.ly",
    "tinyurl.com",
    "cutt.ly",
    "t.co",
    "is.gd",
    "rb.gy",
    "ow.ly",
    "goo.gl",
    "shorturl.at",
    "rebrand.ly",
    "tiny.cc",
    "bl.ink",
    "s.id",
}

REDIRECT_QUERY_KEYS: tuple[str, ...] = (
    "url",
    "redirect",
    "redirect_url",
    "redirect_uri",
    "next",
    "target",
    "dest",
    "destination",
    "continue",
    "return",
    "return_to",
    "goto",
    "link",
    "u",
)

HIGH_RISK_TLDS: set[str] = {
    "top",
    "xyz",
    "vip",
    "icu",
    "buzz",
    "click",
    "loan",
    "tk",
    "ml",
    "ga",
    "cf",
    "gq",
    "cfd",
    "sbs",
    "work",
    "support",
    "monster",
}

ELEVATED_RISK_TLDS: set[str] = {
    "info",
    "online",
    "site",
    "club",
    "live",
    "cc",
    "pw",
    "ws",
    "biz",
    "shop",
}

# Known ASN / Hosting mappings for fast deterministic labeling + DNS enrichment
KNOWN_ASN_MAP: dict[str, str] = {
    "gov.in": "AS131090 • National Informatics Centre (NICNET India)",
    "nic.in": "AS131090 • National Informatics Centre (NICNET India)",
    "uidai.gov.in": "AS131090 • NIC / UIDAI Sovereign Cloud",
    "incometax.gov.in": "AS131090 • NIC / Income Tax India",
    "onlinesbi.sbi": "AS45609 • State Bank of India Enterprise Core",
    "sbi.bank.in": "AS45609 • State Bank of India Enterprise Core (.bank.in Registry)",
    "onlinesbi.sbi.bank.in": "AS45609 • State Bank of India Enterprise Core (.bank.in Registry)",
    "sbi.co.in": "AS45609 • State Bank of India Enterprise Core",
    "hdfcbank.com": "AS55836 • HDFC Bank Financial Backbone",
    "icicibank.com": "AS45271 • ICICI Bank Financial Network",
    "axisbank.com": "AS132215 • Axis Bank Financial Infrastructure",
    "kotak.com": "AS45820 • Kotak Mahindra Bank Network",
    "npci.org.in": "AS133661 • National Payments Corporation of India (NPCI)",
    "irctc.co.in": "AS131090 • Indian Railways / IRCTC Official Portal",
    "digilocker.gov.in": "AS131090 • MeitY / DigiLocker Sovereign Cloud",
    "docs.google.com": "AS15169 • Google LLC Cloud Infrastructure",
    "meet.google.com": "AS15169 • Google LLC Cloud Infrastructure",
    "drive.google.com": "AS15169 • Google LLC Cloud Infrastructure",
    "forms.gle": "AS15169 • Google LLC Cloud Infrastructure",
    "youtube.com": "AS15169 • Google LLC / YouTube",
    "youtu.be": "AS15169 • Google LLC / YouTube",
    "zoom.us": "AS30103 • Zoom Video Communications",
    "teams.microsoft.com": "AS8075 • Microsoft Corporation Azure",
    "github.com": "AS36459 • GitHub Inc. (Microsoft)",
    "gitlab.com": "AS13335 • GitLab Inc.",
    "linkedin.com": "AS14413 • LinkedIn Corporation (Microsoft)",
    "unstop.com": "AS16509 • Amazon Web Services (AWS)",
    "devfolio.co": "AS13335 • Cloudflare / Devfolio",
    "hackerearth.com": "AS16509 • HackerEarth / AWS",
    "zoho.com": "AS26383 • Zoho Corporation",
    "notion.so": "AS13335 • Notion Labs Inc.",
    "canva.com": "AS13335 • Canva Pty Ltd",
    "amazon.in": "AS16509 • Amazon.com Inc.",
    "flipkart.com": "AS132770 • Flipkart Internet Pvt Ltd",
}


@dataclass
class UnrollResult:
    normalized_input: str
    final_url: str
    final_hostname: str
    etld_plus_one: str
    hops: list[RedirectHop] = field(default_factory=list)
    shortener_detected: bool = False
    open_redirect_detected: bool = False
    dom_findings: list[str] = field(default_factory=list)


def normalize_url(raw: str) -> str:
    candidate = raw.strip()
    if not candidate:
        return ""
    if candidate.lower().startswith("upi://"):
        return candidate
    if not re.match(r"^[a-zA-Z][a-zA-Z0-9+.-]*://", candidate):
        candidate = "https://" + candidate
    return candidate


def is_ip_literal(hostname: str) -> bool:
    clean = hostname.strip("[]")
    try:
        ipaddress.ip_address(clean)
        return True
    except ValueError:
        return False


def is_private_or_loopback_ip(ip_str: str) -> bool:
    try:
        ip_obj = ipaddress.ip_address(ip_str.strip("[]"))
        return (
            ip_obj.is_private
            or ip_obj.is_loopback
            or ip_obj.is_link_local
            or ip_obj.is_multicast
            or ip_obj.is_reserved
        )
    except ValueError:
        return False


def extract_etld_plus_one(hostname: str) -> str:
    host = (hostname or "").lower().strip().rstrip(".")
    if ":" in host and not host.startswith("["):
        host = host.split(":", 1)[0]
    if not host:
        return ""
    if is_ip_literal(host):
        return host

    labels = [p for p in host.split(".") if p]
    if len(labels) <= 2:
        return ".".join(labels)

    last_two = ".".join(labels[-2:])
    if last_two in MULTI_PART_TLDS and len(labels) >= 3:
        return ".".join(labels[-3:])
    return last_two


def extract_tld(etld_plus_one: str) -> str:
    if not etld_plus_one or is_ip_literal(etld_plus_one):
        return ""
    parts = etld_plus_one.split(".")
    return parts[-1] if parts else ""


def assess_tld_risk(etld_plus_one: str) -> str:
    if is_ip_literal(etld_plus_one):
        return "HIGH (Raw IP Literal)"
    tld = extract_tld(etld_plus_one)
    if (
        etld_plus_one.endswith((".gov.in", ".nic.in", ".bank.in", ".org.in", ".edu.in", ".ac.in", ".edu", ".sbi"))
        or etld_plus_one == "irctc.co.in"
    ):
        return "TRUSTED (Regulated Registry)"
    if tld in HIGH_RISK_TLDS:
        return f"HIGH (.{tld} Abuse-Prone TLD)"
    if tld in ELEVATED_RISK_TLDS:
        return f"ELEVATED (.{tld})"
    return f"STANDARD (.{tld or 'unknown'})"


def compute_shannon_entropy(text: str) -> float:
    if not text:
        return 0.0
    freq: dict[str, int] = {}
    for ch in text:
        freq[ch] = freq.get(ch, 0) + 1
    length = len(text)
    entropy = 0.0
    for count in freq.values():
        p = count / length
        entropy -= p * math.log2(p)
    return round(entropy, 3)


def _extract_query_redirect(url: str) -> Optional[str]:
    parsed = urlparse(url)
    qs = parse_qs(parsed.query, keep_blank_values=False)
    for key in REDIRECT_QUERY_KEYS:
        vals = qs.get(key)
        if not vals:
            continue
        candidate = unquote(vals[0]).strip()
        if candidate.startswith(("http://", "https://", "upi://")):
            return candidate
        if "." in candidate and "/" in candidate and " " not in candidate:
            return "https://" + candidate.lstrip("/")
    return None


def _inspect_html_forms(html_snippet: str, page_etld: str) -> list[str]:
    findings: list[str] = []
    if not html_snippet:
        return findings

    form_actions = re.findall(
        r"<form[^>]+action\s*=\s*['\"]([^'\"]+)['\"]", html_snippet, flags=re.IGNORECASE
    )
    for action in form_actions[:5]:
        act = action.strip()
        if act.startswith(("http://", "https://")):
            act_host = (urlparse(act).hostname or "").lower()
            act_etld = extract_etld_plus_one(act_host)
            is_official_target = act_etld.endswith((".gov.in", ".nic.in", ".bank.in", ".sbi"))
            if act_etld and page_etld and act_etld != page_etld and not is_official_target:
                findings.append(
                    f"Cross-origin form exfiltration target detected (<form action='{act_etld}'>)."
                )

    has_pw = bool(
        re.search(r"type\s*=\s*['\"]?password['\"]?", html_snippet, flags=re.IGNORECASE)
    )
    has_gov_lure = bool(
        re.search(
            r"\b(aadhaar|uidai|pan card|kyc update|upi pin|mpin|cvv|otp verify)\b",
            html_snippet,
            flags=re.IGNORECASE,
        )
    )
    if has_pw and has_gov_lure:
        findings.append(
            "Sensitive credential/PIN input fields paired with government/KYC lure text in DOM."
        )
    return findings


def unroll_url_chain(
    raw_url: str, max_hops: int = 5, allow_network: bool = True
) -> UnrollResult:
    normalized = normalize_url(raw_url)
    current = normalized
    hops: list[RedirectHop] = []
    shortener_detected = False
    open_redirect_detected = False
    dom_findings: list[str] = []

    visited: set[str] = set()
    step = 1
    origin_etld = extract_etld_plus_one((urlparse(normalized).hostname or "").lower())

    # Pass 1: Query-parameter open-redirect unrolling
    for _ in range(max_hops):
        if current in visited:
            break
        visited.add(current)
        parsed = urlparse(current)
        host = (parsed.hostname or "").lower()
        etld = extract_etld_plus_one(host)
        if etld in SHORTENER_DOMAINS or host in SHORTENER_DOMAINS:
            shortener_detected = True

        hops.append(RedirectHop(step=step, url=current, status_code=None, note="Origin / Hop"))
        step += 1

        q_next = _extract_query_redirect(current)
        if q_next and q_next not in visited:
            next_etld = extract_etld_plus_one((urlparse(q_next).hostname or "").lower())
            # Only flag external open-redirect when forwarding to a different eTLD+1 (or a upi:// intent)
            if q_next.lower().startswith("upi://") or (next_etld and origin_etld and next_etld != origin_etld):
                open_redirect_detected = True
                hops[-1].note = "External open-redirect query parameter detected"
                current = q_next
                continue
        break

    # Pass 2: Safe HTTP redirect hop tracing for live URLs (when enabled)
    if allow_network and current.startswith(("http://", "https://")):
        parsed = urlparse(current)
        host = (parsed.hostname or "").lower()
        if host and not is_ip_literal(host):
            try:
                resolved = socket.gethostbyname(host)
                safe_to_fetch = not is_private_or_loopback_ip(resolved)
            except Exception:
                safe_to_fetch = False
        elif host and is_ip_literal(host):
            safe_to_fetch = not is_private_or_loopback_ip(host)
        else:
            safe_to_fetch = False

        if safe_to_fetch:
            try:
                with httpx.Client(
                    follow_redirects=False,
                    timeout=httpx.Timeout(1.2, connect=0.8),
                    headers={"User-Agent": "CiphraAI-ForensicScanner/1.0"},
                ) as client:
                    for _ in range(max_hops):
                        resp = client.get(current)
                        if hops and hops[-1].url == current:
                            hops[-1].status_code = resp.status_code
                        if resp.status_code in (301, 302, 303, 307, 308):
                            loc = resp.headers.get("location")
                            if not loc:
                                break
                            next_url = urljoin(current, loc)
                            if next_url in visited:
                                break
                            visited.add(next_url)
                            hops.append(
                                RedirectHop(
                                    step=step,
                                    url=next_url,
                                    status_code=None,
                                    note=f"HTTP {resp.status_code} Redirect Target",
                                )
                            )
                            step += 1
                            current = next_url
                            continue

                        content_type = resp.headers.get("content-type", "")
                        if "text/html" in content_type.lower():
                            final_etld = extract_etld_plus_one(
                                (urlparse(current).hostname or "").lower()
                            )
                            dom_findings.extend(
                                _inspect_html_forms(resp.text[:16384], final_etld)
                            )
                        break
            except Exception:
                # Offline or blocked target — Stage 2 lexical + structural forensics still runs cleanly
                pass

    final_host = (urlparse(current).hostname or "").lower()
    final_etld = extract_etld_plus_one(final_host)
    if final_etld in SHORTENER_DOMAINS or final_host in SHORTENER_DOMAINS:
        shortener_detected = True

    return UnrollResult(
        normalized_input=normalized,
        final_url=current,
        final_hostname=final_host,
        etld_plus_one=final_etld,
        hops=hops,
        shortener_detected=shortener_detected,
        open_redirect_detected=open_redirect_detected,
        dom_findings=dom_findings,
    )


def resolve_infrastructure_forensics(
    hostname: str, etld_plus_one: str, allow_network: bool = True
) -> tuple[str, str, str]:
    """Returns (server_ip, asn_provider, tld_risk)."""
    tld_risk = assess_tld_risk(etld_plus_one)

    if not hostname:
        return ("N/A", "UPI Deep-Link Intent (No DNS Host)", "N/A (Deep-Link URI)")

    if is_ip_literal(hostname):
        clean_ip = hostname.strip("[]")
        return (
            clean_ip,
            "Unattributed Direct IP Endpoint (High Risk)",
            tld_risk,
        )

    server_ip = "Unresolved (NXDOMAIN / Offline)"
    if allow_network:
        try:
            old_timeout = socket.getdefaulttimeout()
            socket.setdefaulttimeout(0.8)
            try:
                server_ip = socket.gethostbyname(hostname)
            finally:
                socket.setdefaulttimeout(old_timeout)
        except Exception:
            server_ip = "Unresolved (NXDOMAIN / Sinkholed)"
    else:
        server_ip = "Evaluated Offline (Static Mode)"

    asn = KNOWN_ASN_MAP.get(hostname) or KNOWN_ASN_MAP.get(etld_plus_one)
    if not asn:
        if etld_plus_one.endswith((".gov.in", ".nic.in", ".org.in")):
            asn = "AS131090 • National Informatics Centre / Regulated .in Registry"
        elif etld_plus_one.endswith(".bank.in"):
            asn = "RBI / NPCI Regulated .bank.in Banking Infrastructure"
        elif etld_plus_one.endswith((".edu.in", ".ac.in", ".edu")):
            asn = "AS55824 • Academic / National Knowledge Network"
        elif extract_tld(etld_plus_one) in HIGH_RISK_TLDS:
            asn = "Ephemeral Bulletproof / Low-Rep Registrar Hosting"
        elif server_ip.startswith(("104.", "172.6", "188.114")):
            asn = "AS13335 • Cloudflare CDN Proxy"
        elif server_ip.startswith(("142.250", "172.217", "216.58")):
            asn = "AS15169 • Google LLC Infrastructure"
        elif server_ip.startswith(("13.", "52.", "54.", "3.")):
            asn = "AS16509 • Amazon Web Services (AWS)"
        else:
            asn = "Unverified External Hosting ASN"

    return (server_ip, asn, tld_risk)
