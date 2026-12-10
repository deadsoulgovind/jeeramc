function corsHeaders(req) {
    const origin = req.headers.get("Origin") || "*";
    return {
        "Access-Control-Allow-Origin": origin,
        "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
        "Access-Control-Max-Age": "86400"
    };
}

function jsonResp(req, data, status = 200) {
    return new Response(JSON.stringify(data), {
        status,
        headers: { "Content-Type": "application/json", ...corsHeaders(req) }
    });
}

async function hmacSign(secret, msg) {
    const key = await crypto.subtle.importKey(
        "raw", new TextEncoder().encode(secret),
        { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
    );
    const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(msg));
    return Array.from(new Uint8Array(sig), b => b.toString(16).padStart(2, "0")).join("");
}

async function verifyAdminToken(req, env) {
    const auth = req.headers.get("Authorization") || "";
    const token = auth.replace(/^Bearer\s+/i, "").trim();
    if (!token || !token.includes(".")) return null;
    const [payloadB64, sig] = token.split(".");
    const expected = await hmacSign(env.SESSION_SECRET || "change-me", payloadB64);
    if (sig !== expected) return null;
    try {
        const payload = JSON.parse(atob(payloadB64));
        if (payload.exp && Date.now() > payload.exp) return null;
        return payload;
    } catch { return null; }
}

export default {
    async fetch(req, env) {
        if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders(req) });
        const url = new URL(req.url);
        const path = url.pathname;

        // Public site data (Packages, Theme, Wiki, Rules, Vote, Staff, News, Sub-Pages)
        if (req.method === "GET" && path === "/api/public-data") {
            const row = await env.DB.prepare("SELECT json_data FROM site_state WHERE id = 1").first();
            return jsonResp(req, { ok: true, siteState: row ? JSON.parse(row.json_data) : null });
        }

        // Serve uploaded images/videos from R2 (10 GB free)
        if (req.method === "GET" && path.startsWith("/media/")) {
            const key = path.slice("/media/".length);
            const obj = await env.MEDIA.get(key);
            if (!obj) return new Response("Not found", { status: 404, headers: corsHeaders(req) });
            const headers = new Headers(corsHeaders(req));
            obj.writeHttpMetadata(headers);
            headers.set("Cache-Control", "public, max-age=31536000");
            return new Response(obj.body, { headers });
        }

        // Unified Login (Admin from Wrangler Secret + Members from D1)
        if (req.method === "POST" && path === "/api/auth/login") {
            const { username, password } = await req.json();
            const low = String(username || "").trim().toLowerCase();
            const admUser = (env.ADMIN_USERNAME || "admin").toLowerCase();
            const admEmail = (env.ADMIN_EMAIL || "").toLowerCase();
            if ((low === admUser || (admEmail && low === admEmail)) && String(password || "") === (env.ADMIN_PASSWORD || "")) {
                const payloadB64 = btoa(JSON.stringify({ u: env.ADMIN_USERNAME || "admin", exp: Date.now() + 7200000 }));
                const sig = await hmacSign(env.SESSION_SECRET || "change-me", payloadB64);
                const apps = await env.DB.prepare("SELECT * FROM applications ORDER BY date DESC").all();
                const usrs = await env.DB.prepare("SELECT user_key, username, email, verified, created_at FROM users").all();
                const regMap = {};
                for (const u of (usrs.results || [])) regMap[u.user_key] = { username: u.username, email: u.email, verified: !!u.verified, createdAt: u.created_at };
                return jsonResp(req, { ok: true, isAdmin: true, username: env.ADMIN_USERNAME || "admin", token: `${payloadB64}.${sig}`, applications: apps.results || [], registeredUsers: regMap });
            }
            const uRow = await env.DB.prepare("SELECT * FROM users WHERE user_key = ? OR lower(email) = ?").bind(low, low).first();
            if (!uRow) return jsonResp(req, { ok: false, error: "Not found" }, 404);
            const enc = new TextEncoder().encode(`${uRow.salt}:${password}`);
            const dig = await crypto.subtle.digest("SHA-256", enc);
            const hex = Array.from(new Uint8Array(dig), b => b.toString(16).padStart(2, "0")).join("");
            if (hex !== uRow.password_hash) return jsonResp(req, { ok: false, error: "Invalid password" }, 401);
            return jsonResp(req, { ok: true, isAdmin: false, username: uRow.username });
        }

        if (req.method === "POST" && path === "/api/auth/register") {
            const b = await req.json();
            await env.DB.prepare("INSERT OR REPLACE INTO users (user_key, username, email, salt, password_hash, verified, created_at) VALUES (?, ?, ?, ?, ?, 1, ?)")
                .bind(b.key, b.username, b.email, b.salt, b.passwordHash, b.createdAt).run();
            return jsonResp(req, { ok: true });
        }

        if (req.method === "POST" && path === "/api/auth/reset") {
            const b = await req.json();
            await env.DB.prepare("UPDATE users SET salt = ?, password_hash = ?, verified = 1 WHERE user_key = ?")
                .bind(b.salt, b.passwordHash, b.key).run();
            return jsonResp(req, { ok: true });
        }

        if (req.method === "POST" && path === "/api/apply") {
            const a = await req.json();
            await env.DB.prepare("INSERT OR REPLACE INTO applications (id, date, status, email, q1_tenure, q2_age, q3_tag, q4_hours, q5_why, q6_conflict) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
                .bind(a.id, a.date, a.status || "Pending", a.email || "", a.q1_tenure || "", a.q2_age || "", a.q3_tag || "", a.q4_hours || "", a.q5_why || "", a.q6_conflict || "").run();
            return jsonResp(req, { ok: true });
        }

        // Protected Admin Routes
        if (path.startsWith("/api/admin/")) {
            const admin = await verifyAdminToken(req, env);
            if (!admin) return jsonResp(req, { ok: false, error: "Unauthorized" }, 401);

            if (req.method === "POST" && path === "/api/admin/sync") {
                const { siteState } = await req.json();
                await env.DB.prepare("INSERT OR REPLACE INTO site_state (id, json_data, updated_at) VALUES (1, ?, ?)")
                    .bind(JSON.stringify(siteState), new Date().toISOString()).run();
                return jsonResp(req, { ok: true });
            }

            if (req.method === "POST" && path === "/api/admin/upload") {
                const form = await req.formData();
                const file = form.get("file");
                if (!file) return jsonResp(req, { ok: false, error: "No file" }, 400);
                const ext = (file.name && file.name.includes(".")) ? file.name.split(".").pop() : "bin";
                const key = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
                await env.MEDIA.put(key, await file.arrayBuffer(), { httpMetadata: { contentType: file.type || "application/octet-stream" } });
                return jsonResp(req, { ok: true, url: `/media/${key}` });
            }
        }

        return jsonResp(req, { ok: false, error: "Route not found" }, 404);
    }
};
