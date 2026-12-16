// Vercel Serverless Function — SePay Auto-Payment Webhook
// Docs: https://docs.sepay.vn/tich-hop-webhooks.html
//
// Set these Environment Variables in Vercel Project Settings:
// - SEPAY_WEBHOOK_API_KEY (optional, matches Authorization: Apikey <key> in SePay)
// - VITE_FIREBASE_PROJECT_ID (already set for Firebase)
// - VITE_FIREBASE_API_KEY (already set for Firebase)

const THANK_YOU_MESSAGE = "Cảm ơn bạn rất nhiều, chúc bạn 1 ngày tốt lành";

function extractPaymentCode(payload) {
  const raw = [payload?.code, payload?.content, payload?.description]
    .filter(Boolean)
    .join(" ")
    .toUpperCase();
  const match = raw.match(/KHL[A-Z0-9]{4,12}/);
  return match ? match[0] : null;
}

function toFirestoreFields(obj) {
  const fields = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === null) continue;
    if (typeof v === "boolean") fields[k] = { booleanValue: v };
    else if (typeof v === "number") fields[k] = { doubleValue: v };
    else fields[k] = { stringValue: String(v) };
  }
  return fields;
}

function readStringField(docJson, key) {
  return docJson?.fields?.[key]?.stringValue || "";
}

async function firestoreGet(projectId, apiKey, docPath) {
  const keyParam = apiKey ? `?key=${encodeURIComponent(apiKey)}` : "";
  const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/${docPath}${keyParam}`;
  const res = await fetch(url);
  if (!res.ok) return null;
  return res.json();
}

async function firestorePatch(projectId, apiKey, docPath, data) {
  const params = new URLSearchParams();
  if (apiKey) params.set("key", apiKey);
  for (const field of Object.keys(data)) {
    params.append("updateMask.fieldPaths", field);
  }
  const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/${docPath}?${params.toString()}`;
  const res = await fetch(url, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ fields: toFirestoreFields(data) }),
  });
  return res;
}

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method === "GET") {
    return res.status(200).json({
      ok: true,
      service: "KH Learn SePay Webhook",
      message: "Endpoint ready to receive SePay POST webhooks.",
    });
  }

  if (req.method !== "POST") {
    return res.status(405).json({ success: false, error: "Method not allowed" });
  }

  try {
    // Optional API Key verification matching SePay's "API Key" auth mode
    const expectedKey = (process.env.SEPAY_WEBHOOK_API_KEY || "").trim();
    if (expectedKey) {
      const authHeader = String(req.headers.authorization || "").trim();
      const providedKey = authHeader.replace(/^Apikey\s+/i, "").trim();
      if (providedKey !== expectedKey) {
        return res.status(401).json({ success: false, error: "Invalid SePay API Key" });
      }
    }

    const payload = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    const transferType = String(payload.transferType || "in").toLowerCase();
    const amount = Number(payload.transferAmount || 0);

    // Ignore outgoing transfers
    if (transferType !== "in" || amount <= 0) {
      return res.status(200).json({ success: true, ignored: true, reason: "Not an incoming payment" });
    }

    const paymentCode = extractPaymentCode(payload);
    if (!paymentCode) {
      return res.status(200).json({
        success: true,
        ignored: true,
        reason: "No KH Learn payment code (KHL...) found in transfer content",
      });
    }

    const projectId = (
      process.env.VITE_FIREBASE_PROJECT_ID ||
      process.env.FIREBASE_PROJECT_ID ||
      ""
    ).trim();
    const apiKey = (
      process.env.VITE_FIREBASE_API_KEY ||
      process.env.FIREBASE_API_KEY ||
      ""
    ).trim();

    const paidAt = new Date().toISOString();

    if (projectId) {
      // 1. Check existing pending donation doc to get linked Firebase uid
      const existingDoc = await firestoreGet(projectId, apiKey, `donations/${paymentCode}`);
      const uid = readStringField(existingDoc, "uid");

      // 2. Mark donation as paid in Firestore (triggers client realtime onSnapshot!)
      const donationPatch = await firestorePatch(projectId, apiKey, `donations/${paymentCode}`, {
        code: paymentCode,
        status: "paid",
        amount,
        gateway: String(payload.gateway || "SePay"),
        accountNumber: String(payload.accountNumber || ""),
        referenceCode: String(payload.referenceCode || payload.id || ""),
        transactionDate: String(payload.transactionDate || paidAt),
        content: String(payload.content || paymentCode),
        thankYouMessage: THANK_YOU_MESSAGE,
        paidAt,
      });

      if (!donationPatch.ok) {
        const errText = await donationPatch.text();
        console.error("Firestore donations patch failed:", donationPatch.status, errText);
      }

      // 3. Upgrade linked user to Thành viên Ưu tú (isElite: true)
      if (uid) {
        const userPatch = await firestorePatch(projectId, apiKey, `users/${uid}`, {
          isElite: true,
          eliteSince: paidAt,
          lastDonatedAmount: amount,
        });
        if (!userPatch.ok) {
          const errText = await userPatch.text();
          console.error("Firestore users patch failed:", userPatch.status, errText);
        }
      }
    }

    return res.status(200).json({
      success: true,
      paymentCode,
      amount,
      message: THANK_YOU_MESSAGE,
    });
  } catch (err) {
    console.error("SePay webhook error:", err);
    return res.status(500).json({ success: false, error: err?.message || "Webhook error" });
  }
}
