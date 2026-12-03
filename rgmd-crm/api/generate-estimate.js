module.exports = async function handler(req, res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method === 'OPTIONS') return res.status(200).end();
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) return res.status(503).json({ error: 'NO_API_KEY' });

    const { docType, job = {}, description = '', estimatorName = 'Tony Vannoy' } = req.body || {};

    const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

    const SYSTEM = `You are an expert estimator for Restoration Group of Metro Detroit LLC, a licensed restoration and reconstruction contractor (License #262400688). You write professional, detailed estimates and post-remediation reports for water damage, fire damage, mold remediation, and reconstruction projects in Metro Detroit. All mold work follows IICRC S520 standard. Output ONLY valid JSON — no markdown code blocks, no explanation, just the raw JSON object starting with { and ending with }.

PRICING (Metro Detroit rates):
- Mold containment/setup: $400–800 | HEPA air scrubber/day: $150–250
- Mold removal per LF drywall: $15–25 | HEPA cleaning/SF: $3–6 | Antimicrobial/SF: $2–4
- Air testing (3rd party): $300–500 | Drywall install/SF: $4–8 | Paint/SF: $2–4
- Flooring demo/SF: $2–3 | New flooring/SF: $4–8 | Bathroom tile/SF: $15–25
- Mitigation/mold payment: 60% deposit, 40% on completion
- Reconstruction: pay at start of each phase + final payment on completion
Warranty: 5-year owner-transferable on mold remediation; 18-month workmanship on reconstruction`;

    let userMsg;

    if (docType === 'remediation_quote') {
        userMsg = `Job: Client=${job.clientName||'N/A'}, Address=${job.address||'N/A'}, Insurance=${job.insCarrier||'N/A'}, Date=${today}, Estimator=${estimatorName}

Scope notes from estimator:
${description}

Return JSON with this exact structure (fill in ALL fields with specific, realistic content):
{
  "docType": "remediation_quote",
  "intro": "2-3 sentence paragraph describing what was found and what this quote covers",
  "lineItems": [
    {
      "name": "Specific Area Name (e.g. Basement Crawlspace Mold Remediation)",
      "price": 2500,
      "timeline": "1–2 days",
      "sections": [
        {"heading": "Setup & Containment", "bullets": ["Specific work item","Specific work item"]},
        {"heading": "Removal", "bullets": ["Specific work item"]},
        {"heading": "HEPA Cleaning & Antimicrobial Treatment", "bullets": ["Specific work item","Specific work item"]}
      ]
    }
  ],
  "total": 7500,
  "optionalItems": [
    {"name": "Post-Remediation Air Quality Testing", "price": 450, "description": "Third-party air sampling after work is complete to verify clearance per IICRC S520 — required by some insurance carriers."}
  ],
  "recommendations": [
    {"title": "Recommendation Title (e.g. Address Moisture Source)", "bullets": ["Specific actionable recommendation"]}
  ],
  "depositPct": 60,
  "depositAmt": 4500,
  "balancePct": 40,
  "balanceAmt": 3000,
  "paymentNotes": ["Cash, check & Zelle accepted; 4% processing fee applies to card and online payments"],
  "warranty": ["5-year owner-transferable warranty on all mold remediation work performed","Complimentary 6-month and 1-year whole-home check-in inspections included"],
  "exclusions": ["Drywall finishing (taping, mudding, sanding, priming, painting) not included unless specifically noted above","Moisture intrusion source(s) must be fully corrected prior to or concurrent with remediation","Quote valid for 30 days from date of issue"],
  "faq": [
    {"q": "Can I stay in the home during the work?", "a": "Detailed, specific answer."},
    {"q": "Will all visible mold staining be removed?", "a": "Detailed answer."},
    {"q": "Will the mold come back?", "a": "Detailed answer."},
    {"q": "Are you licensed and insured?", "a": "Yes. Restoration Group of Metro Detroit LLC is fully licensed (License #262400688) and insured."}
  ]
}`;
    } else if (docType === 'reconstruction_quote') {
        userMsg = `Job: Client=${job.clientName||'N/A'}, Address=${job.address||'N/A'}, Insurance=${job.insCarrier||'N/A'}, Date=${today}, Estimator=${estimatorName}

Scope notes from estimator:
${description}

Return JSON with this exact structure:
{
  "docType": "reconstruction_quote",
  "subtitle": "Water Damage Reconstruction — [brief specific descriptor]",
  "phases": [
    {
      "name": "Phase 1 — Tear-Out & Rough Work",
      "timeline": "1–2 weeks",
      "description": "Brief 1-sentence description of this phase",
      "sections": [
        {"heading": "Room/Area Name", "bullets": ["Specific work item 1","Specific work item 2"]}
      ],
      "total": 15000
    }
  ],
  "finalPayment": 2500,
  "total": 32500,
  "paymentNotes": ["Each phase is due in full at the start of that phase","Final payment due upon project completion and walkthrough","Cash, check & Zelle accepted; 4% processing fee applies to card and online payments"],
  "warranty": ["18-month workmanship warranty on all reconstruction work performed by RGMD"],
  "notes": ["Note if applicable — e.g. permit may be required, structural assessment may be needed, etc."]
}`;
    } else if (docType === 'remediation_report') {
        userMsg = `Job: Client=${job.clientName||'N/A'}, Address=${job.address||'N/A'}, Insurance=${job.insCarrier||'N/A'}, Date=${today}, Technician=${estimatorName}

Work performed / notes:
${description}

Return JSON with this exact structure:
{
  "docType": "remediation_report",
  "service": "Brief service title (e.g. Attic Mold Remediation)",
  "summary": "2-3 sentence executive summary of work performed and outcome",
  "findings": ["Finding 1 — specific observation","Finding 2 — specific observation"],
  "workPerformed": [
    {"heading": "Area/Task Heading", "bullets": ["Specific work item 1","Specific work item 2"]}
  ],
  "airTesting": {
    "description": "1-sentence description of testing performed",
    "rows": [
      {"sporeType": "Penicillium/Aspergillus", "outdoor": "1,440", "preTreat": ">5,333", "postTreat": "ND"}
    ],
    "totals": {"outdoor": "1,653", "preTreat": ">5,920", "postTreat": "267"},
    "footnote": "ND = Not Detected. All results in spores/m³.",
    "interpretation": ["Pre-remediation levels confirmed elevated contamination well above outdoor baseline.","Post-remediation levels are at or below outdoor ambient baseline and below the 1,500 spores/m³ threshold, confirming successful clearance per IICRC S520."]
  },
  "moldTypes": [
    {"name": "Mold Type Name", "description": "Description of this mold type, common sources, and health implications."}
  ],
  "warranty": ["5-year owner-transferable warranty on all mold remediation work performed by Restoration Group of Metro Detroit LLC"]
}
If no air testing was performed, set "airTesting" to null.`;
    } else {
        return res.status(400).json({ error: 'Invalid docType. Use: remediation_quote, reconstruction_quote, or remediation_report' });
    }

    try {
        const response = await fetch('https://api.anthropic.com/v1/messages', {
            method: 'POST',
            headers: {
                'x-api-key': apiKey,
                'anthropic-version': '2023-06-01',
                'content-type': 'application/json',
            },
            body: JSON.stringify({
                model: 'claude-opus-4-8',
                max_tokens: 4000,
                system: SYSTEM,
                messages: [{ role: 'user', content: userMsg }],
            }),
        });

        if (!response.ok) {
            const err = await response.text();
            return res.status(502).json({ error: `API error: ${err}` });
        }

        const data = await response.json();
        const raw = (data.content?.[0]?.text || '').trim();
        const json = raw.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```\s*$/i, '').trim();

        let parsed;
        try {
            parsed = JSON.parse(json);
        } catch (e) {
            return res.status(502).json({ error: 'Invalid JSON from AI', raw });
        }

        return res.status(200).json({ estimate: parsed });
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};
