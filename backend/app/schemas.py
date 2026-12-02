from __future__ import annotations

from typing import Any, Literal, Optional
from pydantic import BaseModel, Field


VerdictType = Literal[
    "SAFE",
    "CAUTION",
    "PHISHING",
    "AUTHENTIC_RECEIPT",
    "FORGED_RECEIPT",
]

ScanType = Literal["LINK", "UPI", "QR", "RECEIPT"]


class RedirectHop(BaseModel):
    step: int
    url: str
    status_code: Optional[int] = None
    note: str = ""


class LinkScanRequest(BaseModel):
    target: str = Field(..., min_length=1, max_length=4096)
    scan_type: Literal["LINK", "UPI", "QR"] = "LINK"
    persist: bool = True
    allow_network: bool = True


class UpiDetails(BaseModel):
    pa: str = ""
    pn: str = ""
    am: str = ""
    mc: str = ""
    tn: str = ""
    cu: str = "INR"
    tr: str = ""
    lure_keywords_found: list[str] = Field(default_factory=list)
    is_personal_vpa: bool = False


class ReceiptForensicsData(BaseModel):
    filename: str
    image_width: int
    image_height: int
    image_format: str
    utr_input: Optional[str] = None
    utr_valid: Optional[bool] = None
    utr_note: str = ""
    ela_mean_residual: float
    ela_max_block_residual: float
    ela_block_contrast_ratio: float
    ela_high_residual_pct: float
    exif_software_detected: Optional[str] = None
    exif_findings: list[str] = Field(default_factory=list)
    ela_heatmap_base64: str


class ScanEventResponse(BaseModel):
    id: str
    user_id: str
    scan_type: ScanType
    target_input: str
    normalized_target: str
    etld_plus_one: str
    verdict: VerdictType
    threat_class: str
    classification_pill: str
    risk_score: int
    latency_ms: float
    server_ip: str
    asn_provider: str
    tld_risk: str
    shannon_entropy: float
    redirect_hops: list[RedirectHop] = Field(default_factory=list)
    dom_findings: list[str] = Field(default_factory=list)
    warning_tags: list[str] = Field(default_factory=list)
    trust_badge: Optional[str] = None
    decision_reason: str
    prevention_advice: str
    upi_details: Optional[UpiDetails] = None
    receipt_forensics: Optional[ReceiptForensicsData] = None
    created_at: str


class UserStatsResponse(BaseModel):
    user_id: str
    total_scans: int
    safe_count: int
    caution_count: int
    threat_count: int
    forged_receipt_count: int
    safe_percentage: float
    threat_percentage: float
    mean_latency_ms: float


class ModelEvaluationMetric(BaseModel):
    model_name: str
    accuracy: float
    precision: float
    recall: float
    f1_score: float
    fpr: float
    mean_latency_ms: float
    tp: int
    fp: int
    tn: int
    fn: int


class AblationMetric(BaseModel):
    variant: str
    accuracy: float
    f1_score: float
    fpr: float
    mean_latency_ms: float
    delta_f1: float


class DatasetBreakdown(BaseModel):
    c0_official_gov_bank: int
    c1_benign_collab_edu: int
    c2_zeroday_gov_spoof: int
    c3_upi_intents: int
    c3_payment_receipts: int


class BenchmarkRunResponse(BaseModel):
    id: str
    user_id: str
    total_samples: int
    dataset_breakdown: DatasetBreakdown
    model_metrics: list[ModelEvaluationMetric]
    ablation_study: list[AblationMetric]
    created_at: str
    summary_highlights: dict[str, Any] = Field(default_factory=dict)
