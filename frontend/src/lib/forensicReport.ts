import type { ScanEventResponse } from "@/lib/types";

export interface PlainEnglishSummary {
  whatWeFound: string;
  whyItMatters: string;
  whatToDoNext: string;
  tamilWarningTitle: string;
  tamilWarningBody: string;
  englishFamilyBody: string;
}

export function buildPlainEnglishSummary(event: ScanEventResponse): PlainEnglishSummary {
  const isUpi =
    event.scan_type === "UPI" ||
    Boolean(event.upi_details) ||
    event.target_input.toLowerCase().startsWith("upi://");

  if (event.verdict === "FORGED_RECEIPT") {
    const score = event.receipt_forensics?.ela_block_contrast_ratio;
    const utr = event.receipt_forensics?.utr_input;
    return {
      whatWeFound: `Our image check spotted digital editing inside this payment screenshot${
        typeof score === "number" ? ` (tampering contrast ${score}x)` : ""
      }${utr ? ` referencing UTR ${utr}` : ""}.`,
      whyItMatters:
        "Fraudsters alter amounts, dates, or transaction numbers on fake screenshots to trick people into handing over goods or sending 'refunds' before any money arrives.",
      whatToDoNext:
        "Do NOT deliver products or send money based on this picture. Open your own official bank or UPI app directly and check whether the money actually reached your balance.",
      tamilWarningTitle: "போலி ரசீது எச்சரிக்கை! (FAKE RECEIPT WARNING)",
      tamilWarningBody:
        "இந்தப் பணம் செலுத்திய ஸ்கிரீன்ஷாட் திருத்தப்பட்டதாகத் தெரிகிறது. உங்கள் சொந்த வங்கி / UPI செயலியில் பணம் வந்ததை உறுதிசெய்யாமல் பொருள் அல்லது பணத்தைக் கொடுக்காதீர்கள். உதவிக்கு 1930-ஐ அழைக்கவும்.",
      englishFamilyBody:
        "This payment receipt image appears edited or fake. Never hand over goods or money until you check your own bank or UPI app balance.",
    };
  }

  if (event.verdict === "PHISHING") {
    if (isUpi) {
      const amount = event.upi_details?.am ? `₹${event.upi_details.am}` : "your money";
      const payee = event.upi_details?.pa || "an unverified recipient";
      return {
        whatWeFound: `This UPI link tries to pull ${amount} OUT of your bank account to "${payee}", even if the message claims it is a refund or reward.`,
        whyItMatters:
          "You NEVER need to enter your UPI PIN to receive money. If you tap Pay and enter your PIN, funds leave your account immediately.",
        whatToDoNext:
          "Close this prompt right away, do NOT open your UPI app or enter your PIN, and block the sender.",
        tamilWarningTitle: "அபாயம்! UPI PIN உள்ளிடாதீர்கள் (DANGER — UPI TRAP)",
        tamilWarningBody:
          "பணம் பெறுவதற்கு UPI PIN ஒருபோதும் தேவையில்லை! இது உங்கள் வங்கிக் கணக்கிலிருந்து பணத்தை எடுக்கும் போலி இணைப்பு. உடனே நிறுத்தவும், குடும்பத்தினரிடம் கேட்கவும் அல்லது 1930-க்கு அழைக்கவும்.",
        englishFamilyBody:
          "STOP! You NEVER enter a UPI PIN to receive a refund or prize. Close this immediately or call 1930.",
      };
    }

    const domainNote = event.etld_plus_one
      ? `is actually hosted on "${event.etld_plus_one}"`
      : "uses an unverified web address";

    return {
      whatWeFound: `This link ${domainNote} and appears to impersonate a trusted bank, government portal, or service.`,
      whyItMatters:
        "Fake lookalike websites are built to steal your net-banking password, Aadhaar/PAN info, card details, or SMS OTPs the moment you type them in.",
      whatToDoNext:
        "Do NOT open this link. Always open your bank or government service by typing the official .bank.in / .gov.in address yourself or using the verified app.",
      tamilWarningTitle: "அபாயம்! இந்த இணைப்பைத் தொடாதீர்கள் (DANGER — DO NOT TAP)",
      tamilWarningBody:
        "இது போலி இணையதள இணைப்பாக இருக்கலாம். உங்கள் வங்கி PIN, OTP, ஆதார் அல்லது கடவுச்சொல்லை ஒருபோதும் பகிர வேண்டாம். உடனே குடும்ப உறுப்பினரிடம் கேளுங்கள் அல்லது 1930-க்கு அழைக்கவும்.",
      englishFamilyBody:
        "STOP! Do NOT tap this link or type any password, Aadhaar, or OTP. Show this alert to a trusted family member or call 1930.",
    };
  }

  if (event.verdict === "CAUTION") {
    return {
      whatWeFound:
        event.decision_reason ||
        "This target could not be matched to a known official .gov.in or .bank.in organization and has unusual technical signals.",
      whyItMatters:
        "Shortened links or unfamiliar web addresses can hide where a page really takes you or ask for sensitive details unexpectedly.",
      whatToDoNext:
        event.prevention_advice ||
        "Verify who sent this link through a phone call before opening it, and never share OTPs, passwords, or UPI PINs.",
      tamilWarningTitle: "கவனம் தேவை — உறுதிப்படுத்தவும் (VERIFY BEFORE TAPPING)",
      tamilWarningBody:
        "இந்த இணைப்பை யார் அனுப்பினார்கள் என்பதை உறுதிசெய்த பிறகே திறக்கவும். சந்தேகம் இருந்தால் பணம் அல்லது OTP பகிர வேண்டாம் (உதவி: 1930).",
      englishFamilyBody:
        "Verify who sent this link before tapping. Never enter an OTP or UPI PIN unless you are completely sure.",
    };
  }

  return {
    whatWeFound:
      event.decision_reason || "This link or receipt passed Ciphra's multi-signal safety checks.",
    whyItMatters: `${
      event.trust_badge ? `Verified under ${event.trust_badge}. ` : ""
    }No deceptive domain spoofing, hidden payment pulls, or image tampering signatures were detected.`,
    whatToDoNext:
      event.prevention_advice ||
      "Safe to continue, while always remembering never to share OTPs or UPI PINs with anyone.",
    tamilWarningTitle: "பாதுகாப்பானது (VERIFIED SAFE)",
    tamilWarningBody:
      "இந்த இணைப்பு அல்லது ரசீது பாதுகாப்பானதாக சரிபார்க்கப்பட்டது.",
    englishFamilyBody: "Verified safe by Ciphra AI's pre-tap protection shield.",
  };
}

export function build1930EvidenceDossierText(event: ScanEventResponse): string {
  const redirectChain =
    event.redirect_hops.length > 0
      ? event.redirect_hops
          .map(
            (h) =>
              `  ${h.step}. ${h.url} [${h.status_code ? `HTTP ${h.status_code}` : h.note || "Hop"}]`
          )
          .join("\n")
      : `  1. ${event.normalized_target || event.target_input} [Direct Target]`;

  const elaScore = event.receipt_forensics
    ? `${event.receipt_forensics.ela_block_contrast_ratio}x (Max Block Residual=${event.receipt_forensics.ela_max_block_residual}, Mean=${event.receipt_forensics.ela_mean_residual})`
    : "N/A (URL / QR / UPI Scan)";

  const upiBlock = event.upi_details
    ? [
        `UPI Payee VPA (pa) : ${event.upi_details.pa || "N/A"}`,
        `UPI Payee Name (pn): ${event.upi_details.pn || "N/A"}`,
        `UPI Amount (am)    : ${event.upi_details.am ? `INR ${event.upi_details.am}` : "N/A"}`,
        `UPI Mode / Note    : ${event.upi_details.tn || "N/A"}`,
      ].join("\n")
    : "UPI Parameters     : N/A";

  return [
    "======================================================================",
    "CIPHRA AI — 1930 NATIONAL CYBER-CRIME EVIDENCE DOSSIER",
    "======================================================================",
    `Report ID          : ${event.id}`,
    `Timestamp (ISO)    : ${event.created_at}`,
    `Verdict            : ${event.verdict} (${event.classification_pill})`,
    `Risk Score         : ${event.risk_score}/100`,
    `Threat Type        : ${event.threat_class}`,
    `Suspicious Target  : ${event.target_input}`,
    `Normalized Target  : ${event.normalized_target}`,
    `Right-Anchored Base: ${event.etld_plus_one || "N/A"}`,
    upiBlock,
    "",
    "--- HOSTING INFRASTRUCTURE & RISK TELEMETRY ---",
    `Hosting Server IP  : ${event.server_ip || "Unavailable"}`,
    `ASN / Provider     : ${event.asn_provider || "Unavailable"}`,
    `TLD Risk Level     : ${event.tld_risk}`,
    `Lexical Entropy H  : ${event.shannon_entropy}`,
    `ELA Tampering Score: ${elaScore}`,
    "",
    "--- UNROLLED REDIRECT CHAIN ---",
    redirectChain,
    "",
    "--- FORENSIC DECISION SUMMARY ---",
    `Reason             : ${event.decision_reason}`,
    `Recommended Action : ${event.prevention_advice}`,
    "",
    "--- HOW TO REPORT IN INDIA (1930 HELPLINE & CYBERCRIME PORTAL) ---",
    "1. Immediate Financial Freeze: Dial National Cyber Crime Helpline 1930",
    "   within the Golden Hour if any money or OTP was shared.",
    "2. Official Online Portal: Submit a complaint at https://cybercrime.gov.in",
    "   under 'Report Cyber Crime' -> 'Financial Fraud' / 'Online Fraud'.",
    "3. Attach Evidence: Upload this Ciphra Evidence Dossier alongside SMS,",
    "   WhatsApp chat, and UPI/bank transaction screenshots.",
    "======================================================================",
  ].join("\n");
}

export function downloadEvidenceReport(event: ScanEventResponse): void {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  const content = build1930EvidenceDossierText(event);
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  const safeStamp = (event.created_at || new Date().toISOString()).replace(/[:.]/g, "-");
  anchor.href = url;
  anchor.download = `Ciphra_1930_Evidence_${safeStamp}.txt`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
