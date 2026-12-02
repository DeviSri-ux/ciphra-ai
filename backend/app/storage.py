from __future__ import annotations

import json
import os
import sqlite3
import tempfile
from pathlib import Path
from typing import Any, Optional

import httpx

from app.schemas import BenchmarkRunResponse, ScanEventResponse, UserStatsResponse


class PreTapStorage:
    """Per-user isolated persistence backed by Supabase PostgREST or local SQLite."""

    def __init__(self) -> None:
        self.supabase_url = os.getenv("SUPABASE_URL", "").rstrip("/")
        self.supabase_key = os.getenv("SUPABASE_SERVICE_ROLE_KEY", "")
        self.use_supabase = bool(self.supabase_url and self.supabase_key)

        default_db = Path(__file__).resolve().parent.parent / "pretap_local.db"
        if os.getenv("VERCEL"):
            default_db = Path(tempfile.gettempdir()) / "pretap_local.db"
        self.db_path = str(default_db)
        self._init_sqlite()

    def _init_sqlite(self) -> None:
        conn = sqlite3.connect(self.db_path)
        try:
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS pretap_scan_events (
                    id TEXT PRIMARY KEY,
                    user_id TEXT NOT NULL,
                    scan_type TEXT NOT NULL,
                    target_input TEXT NOT NULL,
                    verdict TEXT NOT NULL,
                    risk_score INTEGER NOT NULL,
                    latency_ms REAL NOT NULL,
                    payload_json TEXT NOT NULL,
                    created_at TEXT NOT NULL
                )
                """
            )
            conn.execute(
                "CREATE INDEX IF NOT EXISTS idx_local_events_user ON pretap_scan_events (user_id, created_at DESC)"
            )
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS pretap_benchmark_runs (
                    id TEXT PRIMARY KEY,
                    user_id TEXT NOT NULL,
                    payload_json TEXT NOT NULL,
                    created_at TEXT NOT NULL
                )
                """
            )
            conn.execute(
                "CREATE INDEX IF NOT EXISTS idx_local_bench_user ON pretap_benchmark_runs (user_id, created_at DESC)"
            )
            conn.commit()
        finally:
            conn.close()

    def _sb_headers(self) -> dict[str, str]:
        return {
            "apikey": self.supabase_key,
            "Authorization": f"Bearer {self.supabase_key}",
            "Content-Type": "application/json",
            "Prefer": "return=representation",
        }

    async def save_scan_event(self, event: ScanEventResponse) -> None:
        if self.use_supabase:
            row = {
                "id": event.id,
                "user_id": event.user_id,
                "scan_type": event.scan_type,
                "target_input": event.target_input,
                "normalized_target": event.normalized_target,
                "etld_plus_one": event.etld_plus_one,
                "verdict": event.verdict,
                "threat_class": event.threat_class,
                "classification_pill": event.classification_pill,
                "risk_score": event.risk_score,
                "latency_ms": event.latency_ms,
                "server_ip": event.server_ip,
                "asn_provider": event.asn_provider,
                "tld_risk": event.tld_risk,
                "shannon_entropy": event.shannon_entropy,
                "redirect_hops": [h.model_dump() for h in event.redirect_hops],
                "dom_findings": event.dom_findings,
                "warning_tags": event.warning_tags,
                "trust_badge": event.trust_badge,
                "decision_reason": event.decision_reason,
                "prevention_advice": event.prevention_advice,
                "receipt_forensics": (
                    event.receipt_forensics.model_dump()
                    if event.receipt_forensics
                    else {
                        "upi_details": (
                            event.upi_details.model_dump()
                            if event.upi_details
                            else None
                        )
                    }
                ),
                "created_at": event.created_at,
            }
            try:
                async with httpx.AsyncClient(timeout=4.0) as client:
                    resp = await client.post(
                        f"{self.supabase_url}/rest/v1/pretap_scan_events",
                        headers=self._sb_headers(),
                        json=row,
                    )
                    if resp.status_code < 300:
                        return
            except Exception:
                pass

        conn = sqlite3.connect(self.db_path)
        try:
            conn.execute(
                """
                INSERT OR REPLACE INTO pretap_scan_events
                (id, user_id, scan_type, target_input, verdict, risk_score, latency_ms, payload_json, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    event.id,
                    event.user_id,
                    event.scan_type,
                    event.target_input,
                    event.verdict,
                    event.risk_score,
                    event.latency_ms,
                    event.model_dump_json(),
                    event.created_at,
                ),
            )
            conn.commit()
        finally:
            conn.close()

    def _row_from_supabase(self, row: dict[str, Any]) -> ScanEventResponse:
        rf = row.get("receipt_forensics")
        upi_details = None
        receipt_forensics = None
        if isinstance(rf, dict):
            if "ela_mean_residual" in rf:
                receipt_forensics = rf
            elif "upi_details" in rf and rf["upi_details"]:
                upi_details = rf["upi_details"]
        return ScanEventResponse(
            id=str(row["id"]),
            user_id=str(row["user_id"]),
            scan_type=row["scan_type"],
            target_input=row["target_input"],
            normalized_target=row.get("normalized_target") or row["target_input"],
            etld_plus_one=row.get("etld_plus_one") or "",
            verdict=row["verdict"],
            threat_class=row["threat_class"],
            classification_pill=row["classification_pill"],
            risk_score=int(row["risk_score"]),
            latency_ms=float(row.get("latency_ms", 0.0)),
            server_ip=row.get("server_ip") or "N/A",
            asn_provider=row.get("asn_provider") or "N/A",
            tld_risk=row.get("tld_risk") or "LOW",
            shannon_entropy=float(row.get("shannon_entropy") or 0.0),
            redirect_hops=row.get("redirect_hops") or [],
            dom_findings=row.get("dom_findings") or [],
            warning_tags=row.get("warning_tags") or [],
            trust_badge=row.get("trust_badge"),
            decision_reason=row["decision_reason"],
            prevention_advice=row["prevention_advice"],
            upi_details=upi_details,
            receipt_forensics=receipt_forensics,
            created_at=str(row["created_at"]),
        )

    async def list_scan_events(self, user_id: str, limit: int = 50) -> list[ScanEventResponse]:
        if self.use_supabase:
            try:
                async with httpx.AsyncClient(timeout=4.0) as client:
                    resp = await client.get(
                        f"{self.supabase_url}/rest/v1/pretap_scan_events",
                        headers=self._sb_headers(),
                        params={
                            "user_id": f"eq.{user_id}",
                            "order": "created_at.desc",
                            "limit": str(limit),
                        },
                    )
                    if resp.status_code == 200:
                        rows = resp.json()
                        return [self._row_from_supabase(r) for r in rows]
            except Exception:
                pass

        conn = sqlite3.connect(self.db_path)
        try:
            cur = conn.execute(
                """
                SELECT payload_json FROM pretap_scan_events
                WHERE user_id = ?
                ORDER BY created_at DESC
                LIMIT ?
                """,
                (user_id, limit),
            )
            return [ScanEventResponse.model_validate_json(r[0]) for r in cur.fetchall()]
        finally:
            conn.close()

    async def get_scan_event(self, user_id: str, event_id: str) -> Optional[ScanEventResponse]:
        if self.use_supabase:
            try:
                async with httpx.AsyncClient(timeout=4.0) as client:
                    resp = await client.get(
                        f"{self.supabase_url}/rest/v1/pretap_scan_events",
                        headers=self._sb_headers(),
                        params={
                            "id": f"eq.{event_id}",
                            "user_id": f"eq.{user_id}",
                            "limit": "1",
                        },
                    )
                    if resp.status_code == 200:
                        rows = resp.json()
                        if rows:
                            return self._row_from_supabase(rows[0])
            except Exception:
                pass

        conn = sqlite3.connect(self.db_path)
        try:
            cur = conn.execute(
                "SELECT payload_json FROM pretap_scan_events WHERE id = ? AND user_id = ?",
                (event_id, user_id),
            )
            row = cur.fetchone()
            return ScanEventResponse.model_validate_json(row[0]) if row else None
        finally:
            conn.close()

    async def delete_scan_event(self, user_id: str, event_id: str) -> bool:
        deleted = False
        if self.use_supabase:
            try:
                async with httpx.AsyncClient(timeout=4.0) as client:
                    resp = await client.delete(
                        f"{self.supabase_url}/rest/v1/pretap_scan_events",
                        headers=self._sb_headers(),
                        params={"id": f"eq.{event_id}", "user_id": f"eq.{user_id}"},
                    )
                    if resp.status_code < 300:
                        deleted = True
            except Exception:
                pass

        conn = sqlite3.connect(self.db_path)
        try:
            cur = conn.execute(
                "DELETE FROM pretap_scan_events WHERE id = ? AND user_id = ?",
                (event_id, user_id),
            )
            conn.commit()
            return deleted or cur.rowcount > 0
        finally:
            conn.close()

    async def get_user_stats(self, user_id: str) -> UserStatsResponse:
        events = await self.list_scan_events(user_id=user_id, limit=1000)
        total = len(events)
        if total == 0:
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

        safe_count = sum(1 for e in events if e.verdict in ("SAFE", "AUTHENTIC_RECEIPT"))
        caution_count = sum(1 for e in events if e.verdict == "CAUTION")
        threat_count = sum(1 for e in events if e.verdict in ("PHISHING", "FORGED_RECEIPT"))
        forged_receipt_count = sum(1 for e in events if e.verdict == "FORGED_RECEIPT")
        mean_latency = round(sum(e.latency_ms for e in events) / total, 2)

        return UserStatsResponse(
            user_id=user_id,
            total_scans=total,
            safe_count=safe_count,
            caution_count=caution_count,
            threat_count=threat_count,
            forged_receipt_count=forged_receipt_count,
            safe_percentage=round((safe_count / total) * 100.0, 1),
            threat_percentage=round((threat_count / total) * 100.0, 1),
            mean_latency_ms=mean_latency,
        )

    async def save_benchmark_run(self, run: BenchmarkRunResponse) -> None:
        if self.use_supabase:
            row = {
                "id": run.id,
                "user_id": run.user_id,
                "total_samples": run.total_samples,
                "dataset_breakdown": run.dataset_breakdown.model_dump(),
                "model_metrics": [m.model_dump() for m in run.model_metrics],
                "ablation_study": [a.model_dump() for a in run.ablation_study],
                "created_at": run.created_at,
            }
            try:
                async with httpx.AsyncClient(timeout=4.0) as client:
                    resp = await client.post(
                        f"{self.supabase_url}/rest/v1/pretap_benchmark_runs",
                        headers=self._sb_headers(),
                        json=row,
                    )
                    if resp.status_code < 300:
                        return
            except Exception:
                pass

        conn = sqlite3.connect(self.db_path)
        try:
            conn.execute(
                """
                INSERT OR REPLACE INTO pretap_benchmark_runs
                (id, user_id, payload_json, created_at)
                VALUES (?, ?, ?, ?)
                """,
                (run.id, run.user_id, run.model_dump_json(), run.created_at),
            )
            conn.commit()
        finally:
            conn.close()

    async def get_latest_benchmark_run(self, user_id: str) -> Optional[BenchmarkRunResponse]:
        conn = sqlite3.connect(self.db_path)
        try:
            cur = conn.execute(
                """
                SELECT payload_json FROM pretap_benchmark_runs
                WHERE user_id = ?
                ORDER BY created_at DESC
                LIMIT 1
                """,
                (user_id,),
            )
            row = cur.fetchone()
            return BenchmarkRunResponse.model_validate_json(row[0]) if row else None
        finally:
            conn.close()
