// Contact form handler.
// Config (all optional, set as Wrangler vars/secrets):
//   ALLOWED_ORIGINS   comma-separated origins allowed to POST (default below)
//   TO_ADDRESSES      comma-separated recipients (default below)
//   TURNSTILE_SECRET  when set, a valid Turnstile token is required
//   FORM_LIMITER      rate limiting binding (see wrangler.toml)

const DEFAULT_ALLOWED_ORIGINS = [
  "https://offensive-zone.com",
  "https://www.offensive-zone.com",
  "https://miprimeraweb.offensive-zone.com",
  "https://miprimeraweb.com.co",
  "https://www.miprimeraweb.com.co",
];

const DEFAULT_TO = ["arreaza.cesara@gmail.com", "edgardo.krause@gmail.com"];

const MAX_BODY_BYTES = 10 * 1024;
const MAX_NAME = 100;
const MAX_EMAIL = 254;
const MAX_MESSAGE = 5000;
const EMAIL_RE = /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']{2,}$/;

const list = (value, fallback) =>
  value ? value.split(",").map((s) => s.trim()).filter(Boolean) : fallback;

// Removes control characters, so a value can't break out of an email header.
const oneLine = (s) => s.replace(/[\u0000-\u001f\u007f]+/g, " ").trim();

const corsHeaders = (origin) => ({
  "Access-Control-Allow-Origin": origin,
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Max-Age": "86400",
  "Vary": "Origin",
});

const json = (body, status, origin) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "no-store",
      ...(origin ? corsHeaders(origin) : {}),
    },
  });

async function verifyTurnstile(token, secret, ip) {
  const form = new FormData();
  form.append("secret", secret);
  form.append("response", token);
  if (ip) form.append("remoteip", ip);
  const resp = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body: form,
  });
  if (!resp.ok) return false;
  const data = await resp.json();
  return data.success === true;
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin");
    const allowed = list(env.ALLOWED_ORIGINS, DEFAULT_ALLOWED_ORIGINS);
    const originOk = origin !== null && allowed.includes(origin);

    if (request.method === "OPTIONS") {
      if (!originOk) return new Response(null, { status: 403 });
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }

    if (request.method !== "POST") {
      return json({ error: "Method not allowed" }, 405, originOk ? origin : null);
    }

    if (!originOk) {
      return json({ error: "Origin not allowed" }, 403, null);
    }

    const ip = request.headers.get("CF-Connecting-IP") || "";

    if (env.FORM_LIMITER) {
      const { success } = await env.FORM_LIMITER.limit({ key: ip || "unknown" });
      if (!success) return json({ error: "Too many requests" }, 429, origin);
    }

    const contentType = request.headers.get("Content-Type") || "";
    if (!contentType.toLowerCase().startsWith("application/json")) {
      return json({ error: "Unsupported content type" }, 415, origin);
    }

    try {
      const raw = await request.text();
      if (raw.length > MAX_BODY_BYTES) {
        return json({ error: "Payload too large" }, 413, origin);
      }

      let data;
      try {
        data = JSON.parse(raw);
      } catch {
        return json({ error: "Invalid JSON" }, 400, origin);
      }
      if (data === null || typeof data !== "object" || Array.isArray(data)) {
        return json({ error: "Invalid JSON" }, 400, origin);
      }

      // Honeypot: real users never fill this field. Answer as if it worked.
      if (typeof data.website === "string" && data.website.trim() !== "") {
        return json({ success: true }, 200, origin);
      }

      const str = (v) => (typeof v === "string" ? v : "");
      const name = oneLine(str(data.name));
      const email = oneLine(str(data.email));
      const message = str(data.message).trim();
      const source = str(data.source);

      if (!name || !email || !message) {
        return json({ error: "All fields are required" }, 400, origin);
      }
      if (name.length > MAX_NAME || email.length > MAX_EMAIL || message.length > MAX_MESSAGE) {
        return json({ error: "Field too long" }, 400, origin);
      }
      if (!EMAIL_RE.test(email)) {
        return json({ error: "Invalid email" }, 400, origin);
      }

      if (env.TURNSTILE_SECRET) {
        const token = str(data.turnstileToken);
        if (!token || !(await verifyTurnstile(token, env.TURNSTILE_SECRET, ip))) {
          return json({ error: "Verification failed" }, 403, origin);
        }
      }

      const fromConfig = source === "miprimeraweb"
        ? { address: "noreply@miprimeraweb.offensive-zone.com", name: "Mi Primera Web" }
        : { address: "sales@offensive-zone.com", name: "Offensive Zone" };

      const body = {
        from: fromConfig,
        to: list(env.TO_ADDRESSES, DEFAULT_TO),
        subject: `New contact form submission from ${name}`,
        text: `Name: ${name}\nEmail: ${email}\nOrigin: ${origin}\n\nMessage:\n${message}`,
        reply_to: email,
      };

      const resp = await fetch(
        `https://api.cloudflare.com/client/v4/accounts/${env.ACCOUNT_ID}/email/sending/send`,
        {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${env.CF_TOKEN}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(body),
        }
      );

      if (!resp.ok) {
        const err = await resp.text();
        console.error("Send error:", resp.status, err);
        return json({ error: "Failed to send message" }, 502, origin);
      }

      return json({ success: true }, 200, origin);
    } catch (err) {
      console.error("Worker error:", err);
      return json({ error: "Internal server error" }, 500, origin);
    }
  },
};
