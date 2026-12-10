require("dotenv").config();
const crypto = require("crypto");
const path = require("path");
const express = require("express");

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString("hex");
const sessions = new Map();

function verifyScrypt(password, stored) {
    if (!stored || !stored.includes(":")) return false;
    const [salt, keyHex] = stored.split(":");
    const derived = crypto.scryptSync(password, salt, 64);
    const keyBuf = Buffer.from(keyHex, "hex");
    return keyBuf.length === derived.length && crypto.timingSafeEqual(derived, keyBuf);
}

app.post("/api/auth/login", (req, res) => {
    const { username, password } = req.body || {};
    const adminUser = (process.env.ADMIN_USERNAME || "admin").toLowerCase();
    const adminEmail = (process.env.ADMIN_EMAIL || "").toLowerCase();
    const input = String(username || "").trim().toLowerCase();

    if ((input === adminUser || (adminEmail && input === adminEmail)) && verifyScrypt(String(password || ""), process.env.ADMIN_PASSWORD_SCRYPT)) {
        const token = crypto.randomBytes(24).toString("hex");
        const sig = crypto.createHmac("sha256", SESSION_SECRET).update(token).digest("hex");
        sessions.set(token, { username: process.env.ADMIN_USERNAME || "admin", isAdmin: true, exp: Date.now() + 3600000 });
        res.cookie("jmc_session", `${token}.${sig}`, { httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production" });
        return res.json({ ok: true, isAdmin: true, username: process.env.ADMIN_USERNAME || "admin" });
    }
    return res.status(401).json({ ok: false, error: "Invalid credentials" });
});

app.post("/api/auth/logout", (req, res) => {
    res.clearCookie("jmc_session");
    res.json({ ok: true });
});

// Serve static website (excluding server/ directory)
app.use("/server", (_req, res) => res.status(403).send("Forbidden"));
app.use(express.static(path.join(__dirname, "..")));

app.listen(PORT, () => console.log(`JeeraMC secure server running at http://localhost:${PORT}`));
