(function () {
    "use strict";

    const CFG = window.SMC_CONFIG;
    const DATA = window.SMC_DATA;
    const STORAGE_KEY = "jeeramc_full_v7";

    const DEFAULT_SNAPSHOT = JSON.stringify({
        store: CFG.store,
        adminAuth: CFG.adminAuth,
        categories: DATA.categories,
        packages: DATA.packages,
        coupons: DATA.coupons,
        giftcards: DATA.giftcards,
        newsPosts: DATA.newsPosts,
        wikiGamemodes: DATA.wikiGamemodes,
        wikiCommands: DATA.wikiCommands,
        rulesList: DATA.rulesList,
        voteSites: DATA.voteSites,
        voteRewards: DATA.voteRewards,
        staffTeam: DATA.staffTeam,
        whyUsFeatures: DATA.whyUsFeatures,
        customPages: DATA.customPages
    });

    const state = {
        route: { view: "home" },
        storeTab: "home",
        ign: "",
        isAdminAuthenticated: false,
        adminToken: "", 
        currency: CFG.store.currency || "INR",
        cart: [],
        coupons: [],
        appliedGiftcard: null,
        orders: [],
        registeredUsers: {},
        applications: [
            {
                id: "APP-1001",
                date: "2026-12-07",
                status: "Pending",
                email: "skybuilder@example.com",
                q1_tenure: "8 months",
                q2_age: "Yes",
                q3_tag: "SkyBuilder#4210 / SkyBuilderMC",
                q4_hours: "12-15 hours/week",
                q5_why: "I love helping new Java & Bedrock players get started with claims and quests.",
                q6_conflict: "Stay calm, move the argument out of public chat, remind both players of Rule #1, and issue a brief timeout if needed."
            }
        ],
        votedSites: {},
        discordJoinedApply: false,
        discordApplySignedIn: false,
        wikiQuery: "",
        mapDimension: "Overworld (50,000 × 50,000)",
        lastOrder: null,
        adminTab: "overview",
        editingPkgId: null,
        pendingEmailVerify: null
    };

    function loadPersisted() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return;
            const p = JSON.parse(raw);
            if (p.store) Object.assign(CFG.store, p.store);
            if (p.adminAuth) Object.assign(CFG.adminAuth, p.adminAuth);
            if (Array.isArray(p.adminUsers) && p.adminUsers.length > 0) CFG.adminUsers = p.adminUsers;
            if (p.emailJs) {
                if (p.emailJs.serviceId) CFG.emailJs.serviceId = p.emailJs.serviceId;
                if (p.emailJs.templateId) CFG.emailJs.templateId = p.emailJs.templateId;
                if (p.emailJs.publicKey) CFG.emailJs.publicKey = p.emailJs.publicKey;
            }
            if (p.cloudApi && p.cloudApi.url) CFG.cloudApi.url = p.cloudApi.url;
            if (Array.isArray(p.categories)) DATA.categories = p.categories;
            if (Array.isArray(p.packages)) DATA.packages = p.packages;
            if (p.coupons) DATA.coupons = p.coupons;
            if (p.giftcards) DATA.giftcards = p.giftcards;
            if (Array.isArray(p.newsPosts)) DATA.newsPosts = p.newsPosts;
            if (Array.isArray(p.wikiGamemodes)) DATA.wikiGamemodes = p.wikiGamemodes;
            if (Array.isArray(p.wikiCommands)) DATA.wikiCommands = p.wikiCommands;
            if (Array.isArray(p.rulesList)) DATA.rulesList = p.rulesList;
            if (Array.isArray(p.voteSites)) DATA.voteSites = p.voteSites;
            if (Array.isArray(p.voteRewards)) DATA.voteRewards = p.voteRewards;
            if (Array.isArray(p.staffTeam)) DATA.staffTeam = p.staffTeam;
            if (Array.isArray(p.whyUsFeatures)) DATA.whyUsFeatures = p.whyUsFeatures;
            if (Array.isArray(p.applications)) state.applications = p.applications;
            if (Array.isArray(p.customPages)) DATA.customPages = p.customPages;
            if (Array.isArray(p.orders)) state.orders = p.orders;
            if (p.registeredUsers && typeof p.registeredUsers === "object") state.registeredUsers = p.registeredUsers;
            if (p.currency && CFG.store.currencies[p.currency]) state.currency = p.currency;
        } catch (e) {}
    }

    function cloudBase() {
        return ((CFG.cloudApi && CFG.cloudApi.url) || "").trim().replace(/\/+$/, "");
    }

    function publicSyncPayload() {
        return {
            store: CFG.store,
            categories: DATA.categories,
            packages: DATA.packages,
            coupons: DATA.coupons,
            giftcards: DATA.giftcards,
            newsPosts: DATA.newsPosts,
            wikiGamemodes: DATA.wikiGamemodes,
            wikiCommands: DATA.wikiCommands,
            rulesList: DATA.rulesList,
            voteSites: DATA.voteSites,
            voteRewards: DATA.voteRewards,
            staffTeam: DATA.staffTeam,
            whyUsFeatures: DATA.whyUsFeatures,
            customPages: DATA.customPages
        };
    }

    async function syncPublicFromCloud() {
        const base = cloudBase();
        if (!base) return;
        try {
            const res = await fetch(base + "/api/public-data", { cache: "no-store" });
            if (!res.ok) return;
            const d = await res.json();
            if (d && d.siteState) {
                const s = d.siteState;
                if (s.store) Object.assign(CFG.store, s.store);
                if (!CFG.store.customLogo) CFG.store.customLogo = "assets/logo.png";
                if (!CFG.store.customBanner) CFG.store.customBanner = "assets/spawn-castle.jpg";
                if (Array.isArray(s.categories)) DATA.categories = s.categories;
                if (Array.isArray(s.packages)) DATA.packages = s.packages;
                if (s.coupons) DATA.coupons = s.coupons;
                if (s.giftcards) DATA.giftcards = s.giftcards;
                if (Array.isArray(s.newsPosts)) DATA.newsPosts = s.newsPosts;
                if (Array.isArray(s.wikiGamemodes)) DATA.wikiGamemodes = s.wikiGamemodes;
                if (Array.isArray(s.wikiCommands)) DATA.wikiCommands = s.wikiCommands;
                if (Array.isArray(s.rulesList)) DATA.rulesList = s.rulesList;
                if (Array.isArray(s.voteSites)) DATA.voteSites = s.voteSites;
                if (Array.isArray(s.voteRewards)) DATA.voteRewards = s.voteRewards;
                if (Array.isArray(s.staffTeam)) DATA.staffTeam = s.staffTeam;
                if (Array.isArray(s.whyUsFeatures)) DATA.whyUsFeatures = s.whyUsFeatures;
                if (Array.isArray(s.customPages)) DATA.customPages = s.customPages;
                if (CFG.store) {
                    CFG.store.currency = "INR";
                    if (CFG.store.currencies && CFG.store.currencies.INR) CFG.store.currencies.INR.rate = 1.00;
                    state.currency = "INR";
                }
                applyTheme();
                try {
                    const prev = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
                    localStorage.setItem(STORAGE_KEY, JSON.stringify(Object.assign({}, prev, publicSyncPayload(), {
                        adminAuth: CFG.adminAuth, adminUsers: CFG.adminUsers, emailJs: CFG.emailJs, cloudApi: CFG.cloudApi,
                        applications: state.applications, orders: state.orders, registeredUsers: state.registeredUsers, currency: state.currency
                    })));
                } catch (e) {}
            }
        } catch (e) {}
    }

    async function uploadMediaToR2(file) {
        const base = cloudBase();
        if (!base || !state.adminToken || !file) return "";
        try {
            const fd = new FormData();
            fd.append("file", file);
            const res = await fetch(base + "/api/admin/upload", {
                method: "POST",
                headers: { "Authorization": "Bearer " + state.adminToken },
                body: fd
            });
            if (!res.ok) return "";
            const d = await res.json();
            return d && d.url ? (d.url.startsWith("http") ? d.url : (base + d.url)) : "";
        } catch (e) { return ""; }
    }

    function savePersisted() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify({
                store: CFG.store, adminAuth: CFG.adminAuth, adminUsers: CFG.adminUsers, emailJs: CFG.emailJs, cloudApi: CFG.cloudApi, categories: DATA.categories,
                packages: DATA.packages, coupons: DATA.coupons, giftcards: DATA.giftcards,
                newsPosts: DATA.newsPosts, wikiGamemodes: DATA.wikiGamemodes, wikiCommands: DATA.wikiCommands,
                rulesList: DATA.rulesList, voteSites: DATA.voteSites, voteRewards: DATA.voteRewards,
                staffTeam: DATA.staffTeam, whyUsFeatures: DATA.whyUsFeatures, applications: state.applications, customPages: DATA.customPages,
                orders: state.orders, registeredUsers: state.registeredUsers, currency: state.currency
            }));
        } catch (e) {}
        const base = cloudBase();
        if (base && state.isAdminAuthenticated && state.adminToken) {
            fetch(base + "/api/admin/sync", {
                method: "POST",
                headers: { "Content-Type": "application/json", "Authorization": "Bearer " + state.adminToken },
                body: JSON.stringify({ siteState: publicSyncPayload() })
            }).catch(() => {});
        }
    }

    function sha256Hex(ascii) {
        function rightRotate(v, amount) { return (v >>> amount) | (v << (32 - amount)); }
        const maxWord = Math.pow(2, 32);
        const words = [];
        const asciiBitLength = ascii.length * 8;
        let hash = sha256Hex._h || (sha256Hex._h = []);
        let k = sha256Hex._k || (sha256Hex._k = []);
        if (!hash.length) {
            let primeCounter = 0;
            const isComp = {};
            for (let cand = 2; primeCounter < 64; cand++) {
                if (!isComp[cand]) {
                    for (let i = 0; i < 313; i += cand) isComp[i] = cand;
                    hash[primeCounter] = (Math.pow(cand, 0.5) * maxWord) | 0;
                    k[primeCounter++] = (Math.pow(cand, 1 / 3) * maxWord) | 0;
                }
            }
            hash = hash.slice(0, 8);
        }
        const h = hash.slice(0, 8);
        ascii += "\x80";
        while (ascii.length % 64 - 56) ascii += "\x00";
        for (let i = 0; i < ascii.length; i++) {
            const j = ascii.charCodeAt(i);
            words[i >> 2] |= j << ((3 - i) % 4) * 8;
        }
        words[words.length] = (asciiBitLength / maxWord) | 0;
        words[words.length] = asciiBitLength;
        for (let j = 0; j < words.length;) {
            const w = words.slice(j, j += 16);
            const oldHash = h.slice(0);
            for (let i = 0; i < 64; i++) {
                const w15 = w[i - 15], w2 = w[i - 2];
                const a = h[0], e = h[4];
                const temp1 = h[7] + (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) + ((e & h[5]) ^ ((~e) & h[6])) + k[i] + (w[i] = (i < 16) ? w[i] : (w[i - 16] + (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) + w[i - 7] + (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) | 0);
                const temp2 = (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) + ((a & h[1]) ^ (a & h[2]) ^ (h[1] & h[2]));
                h.unshift((temp1 + temp2) | 0);
                h[4] = (h[4] + temp1) | 0;
                h.pop();
            }
            for (let i = 0; i < 8; i++) h[i] = (h[i] + oldHash[i]) | 0;
        }
        let res = "";
        for (let i = 0; i < 8; i++) {
            for (let j = 3; j + 1; j--) {
                const b = (h[i] >> (j * 8)) & 255;
                res += ((b < 16) ? "0" : "") + b.toString(16);
            }
        }
        return res;
    }

    function utf8BytesStr(str) {
        return unescape(encodeURIComponent(String(str || "")));
    }
    function makeSalt() {
        const arr = new Uint8Array(8);
        if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(arr);
        else for (let i = 0; i < 8; i++) arr[i] = Math.floor(Math.random() * 256);
        return "jmc_" + Array.from(arr, b => b.toString(16).padStart(2, "0")).join("");
    }
    function hashPassword(pw, salt) {
        return sha256Hex(utf8BytesStr(salt + ":" + pw));
    }
    function verifyPassword(pw, rec) {
        if (!rec) return false;
        if (rec.passwordHash && rec.salt) return hashPassword(pw, rec.salt) === rec.passwordHash;
        if (typeof rec.password === "string") return rec.password === pw;
        return false;
    }

    const authRate = { fails: 0, lockUntil: 0 };

    function esc(s) {
        return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
    }
    function fmtPrice(usd) {
        const c = CFG.store.currencies[state.currency] || CFG.store.currencies.INR;
        return `${c.symbol}${(Math.max(0, Number(usd || 0)) * c.rate).toFixed(2)}`;
    }
    function fmtNum(usd) {
        const c = CFG.store.currencies[state.currency] || CFG.store.currencies.INR;
        return (Math.max(0, Number(usd || 0)) * c.rate).toFixed(2);
    }
    function cartCount() { return state.cart.reduce((s, i) => s + i.quantity, 0); }
    function cartTotalUsd() {
        let t = state.cart.reduce((s, i) => s + i.price * i.quantity, 0);
        state.coupons.forEach(c => {
            if (c.type === "percent") t *= (1 - c.value / 100);
            else if (c.type === "fixed") t = Math.max(0, t - c.value);
        });
        if (state.appliedGiftcard && state.appliedGiftcard.remaining_balance > 0) {
            t = Math.max(0, t - Number(state.appliedGiftcard.remaining_balance || 0));
        }
        return Math.max(0, t);
    }
    function copyText(txt) {
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(() => fallbackCopy(txt));
        else fallbackCopy(txt);
        if (window.iziToast) iziToast.success({ title: "Copied!", message: txt, position: "bottomRight", timeout: 2200 });
    }
    function fallbackCopy(txt) {
        const el = document.getElementById("ipServer");
        if (!el) return; el.value = txt; el.select();
        try { document.execCommand("copy"); } catch (e) {}
    }

    // Real Minecraft Account Heads & 3D Isometric Body Renders
    function cleanIgn(ign) {
        const c = String(ign || "").trim().replace(/^Br_/i, "").replace(/^_+/, "").replace(/[^a-zA-Z0-9_]/g, "");
        return c.length >= 2 ? c : "MHF_Steve";
    }
    function voxelSvg(name, size) {
        let h = 0; const str = name || "Steve";
        for (let i = 0; i < str.length; i++) h = str.charCodeAt(i) + ((h << 5) - h);
        const pal = ["#00E5FF", "#3DA6EC", "#F59E0B", "#7C3AED", "#10B981"];
        const hair = pal[Math.abs(h) % pal.length];
        return "data:image/svg+xml;utf8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 8 8" shape-rendering="crispEdges"><rect width="8" height="8" fill="#e0b694"/><rect width="8" height="2" fill="${hair}"/><rect x="1" y="4" width="2" height="1" fill="#fff"/><rect x="5" y="4" width="2" height="1" fill="#fff"/><rect x="2" y="4" width="1" height="1" fill="#0B1B32"/><rect x="5" y="4" width="1" height="1" fill="#0B1B32"/><rect x="3" y="6" width="2" height="1" fill="#9c6c50"/></svg>`);
    }
    function skinUrl(ign, px) { return `https://mc-heads.net/avatar/${encodeURIComponent(cleanIgn(ign))}/${px || 32}`; }
    function skinBodyUrl(ign, px) { return `https://mc-heads.net/body/${encodeURIComponent(cleanIgn(ign))}/${px || 130}`; }
    window.__mcSkinFallback = function (img, ign, px) {
        if (!img) return;
        const step = parseInt(img.getAttribute("data-fb") || "0", 10);
        if (step === 0) { img.setAttribute("data-fb", "1"); img.src = `https://cravatar.eu/helmavatar/${encodeURIComponent(cleanIgn(ign))}/${px || 32}.png`; }
        else { img.onerror = null; img.src = voxelSvg(ign, px || 32); }
    };
    function skinImg(ign, px, cls) {
        const s = esc(ign || "MHF_Steve");
        return `<img src="${skinUrl(ign, px)}" alt="${s}" class="${cls || ""}" onerror="window.__mcSkinFallback(this, '${s}', ${px || 32})">`;
    }
    function skinBodyImg(ign, px, cls) {
        const s = esc(ign || "MHF_Steve");
        return `<img src="${skinBodyUrl(ign, px)}" alt="${s}" class="${cls || ""}" onerror="window.__mcSkinFallback(this, '${s}', ${px || 130})">`;
    }
    window.__renderSkinSheet = function (img, mode) {
        if (!img || img.getAttribute("data-skin-done") === "1") return;
        const w = img.naturalWidth || 0, h = img.naturalHeight || 0;
        const isSquare = Math.abs(w - h) <= Math.max(4, w * 0.04);
        const isTwoOne = Math.abs(w - h * 2) <= Math.max(4, w * 0.04);
        if (!w || !h || w > 4096 || (!isSquare && !isTwoOne)) return;
        try {
            const probe = document.createElement("canvas");
            probe.width = w; probe.height = h;
            const pctx = probe.getContext("2d");
            pctx.drawImage(img, 0, 0);
            const corner = pctx.getImageData(0, 0, 1, 1).data;
            const hasAlpha = (corner[3] < 200);
            const u = w / 64, v = h / (isSquare ? 64 : 32);
            const is64 = isSquare;
            const out = document.createElement("canvas");
            const ctx = out.getContext("2d");
            if (mode === "head") {
                out.width = 64; out.height = 64;
                ctx.imageSmoothingEnabled = false;
                ctx.drawImage(probe, 8 * u, 8 * v, 8 * u, 8 * v, 0, 0, 64, 64);
                if (hasAlpha) ctx.drawImage(probe, 40 * u, 8 * v, 8 * u, 8 * v, 0, 0, 64, 64);
            } else {
                const W = 220, H = 300;
                out.width = W; out.height = H;
                ctx.imageSmoothingEnabled = false;
                // Match GravityHere (mc-heads) angle: Front + Player's Left side on viewer's right
                const yaw = -0.48, pitch = 0.28, scale = 7.4;
                const cy = Math.cos(yaw), sy = Math.sin(yaw);
                const cp = Math.cos(pitch), sp = Math.sin(pitch);
                const ox = W * 0.5, oy = 32;
                const proj = (x, y, z) => {
                    const rx = x * cy + z * sy;
                    const rz = -x * sy + z * cy;
                    const ry = y * cp + rz * sp;
                    return { x: ox + rx * scale, y: oy + ry * scale };
                };
                const drawQuad = (p0, pU, pV, sx, sy0, sw, sh, mirror, shade) => {
                    const a = proj(p0[0], p0[1], p0[2]);
                    const b = proj(pU[0], pU[1], pU[2]);
                    const c = proj(pV[0], pV[1], pV[2]);
                    const ux = (b.x - a.x) / sw, uy = (b.y - a.y) / sw;
                    const vx = (c.x - a.x) / sh, vy = (c.y - a.y) / sh;
                    ctx.save();
                    ctx.setTransform(ux, uy, vx, vy, a.x, a.y);
                    ctx.imageSmoothingEnabled = false;
                    if (mirror) {
                        ctx.translate(sw, 0);
                        ctx.scale(-1, 1);
                    }
                    ctx.drawImage(probe, sx * u, sy0 * v, sw * u, sh * v, 0, 0, sw, sh);
                    if (shade) {
                        ctx.fillStyle = shade;
                        ctx.fillRect(0, 0, sw, sh);
                    }
                    ctx.restore();
                };
                const drawBox = (x0, y0, z0, bw, bh, bd, uv, inf) => {
                    const X0 = x0 - inf, X1 = x0 + bw + inf;
                    const Y0 = y0 - inf, Y1 = y0 + bh + inf;
                    const Z0 = z0 - inf, Z1 = z0 + bd + inf;
                    const sTop = inf === 0 ? "rgba(255,255,255,0.06)" : "";
                    const sSide = inf === 0 ? "rgba(0,0,0,0.14)" : "";
                    // Top face (y = Y0)
                    if (uv.top) drawQuad([X0, Y0, Z0], [X1, Y0, Z0], [X0, Y0, Z1], uv.top[0], uv.top[1], uv.top[2], uv.top[3], !!uv.mTop, sTop);
                    // Viewer-right side face (x = X1, looking from +z toward -z)
                    if (uv.side) drawQuad([X1, Y0, Z1], [X1, Y0, Z0], [X1, Y1, Z1], uv.side[0], uv.side[1], uv.side[2], uv.side[3], !!uv.mSide, sSide);
                    // Front face (z = Z1)
                    if (uv.front) drawQuad([X0, Y0, Z1], [X1, Y0, Z1], [X0, Y1, Z1], uv.front[0], uv.front[1], uv.front[2], uv.front[3], !!uv.mFront, "");
                };
                // Ground shadow
                ctx.fillStyle = "rgba(15, 23, 42, 0.14)";
                ctx.beginPath(); ctx.ellipse(W * 0.5, H - 18, 42, 9, 0, 0, Math.PI * 2); ctx.fill();
                // Painter order (back-to-front for yaw = -0.48)
                // 1. Right Leg (x: -4..0)
                drawBox(-4, 20, -2, 4, 12, 4, { top: [4, 16, 4, 4], side: [8, 20, 4, 12], front: [4, 20, 4, 12] }, 0);
                if (is64 && hasAlpha) drawBox(-4, 20, -2, 4, 12, 4, { top: [4, 32, 4, 4], side: [8, 36, 4, 12], front: [4, 36, 4, 12] }, 0.28);
                // 2. Left Leg (x: 0..4)
                if (is64) {
                    drawBox(0, 20, -2, 4, 12, 4, { top: [20, 48, 4, 4], side: [24, 52, 4, 12], front: [20, 52, 4, 12] }, 0);
                    if (hasAlpha) drawBox(0, 20, -2, 4, 12, 4, { top: [4, 48, 4, 4], side: [8, 52, 4, 12], front: [4, 52, 4, 12] }, 0.28);
                } else {
                    drawBox(0, 20, -2, 4, 12, 4, { top: [4, 16, 4, 4], side: [0, 20, 4, 12], front: [4, 20, 4, 12], mTop: true, mSide: true, mFront: true }, 0);
                }
                // 3. Right Arm (x: -8..-4)
                drawBox(-8, 8, -2, 4, 12, 4, { top: [44, 16, 4, 4], side: [48, 20, 4, 12], front: [44, 20, 4, 12] }, 0);
                if (is64 && hasAlpha) drawBox(-8, 8, -2, 4, 12, 4, { top: [44, 32, 4, 4], side: [48, 36, 4, 12], front: [44, 36, 4, 12] }, 0.28);
                // 4. Torso (x: -4..4)
                drawBox(-4, 8, -2, 8, 12, 4, { top: [20, 16, 8, 4], side: [28, 20, 4, 12], front: [20, 20, 8, 12] }, 0);
                if (is64 && hasAlpha) drawBox(-4, 8, -2, 8, 12, 4, { top: [20, 32, 8, 4], side: [28, 36, 4, 12], front: [20, 36, 8, 12] }, 0.28);
                // 5. Left Arm (x: 4..8)
                if (is64) {
                    drawBox(4, 8, -2, 4, 12, 4, { top: [36, 48, 4, 4], side: [40, 52, 4, 12], front: [36, 52, 4, 12] }, 0);
                    if (hasAlpha) drawBox(4, 8, -2, 4, 12, 4, { top: [52, 48, 4, 4], side: [56, 52, 4, 12], front: [52, 52, 4, 12] }, 0.28);
                } else {
                    drawBox(4, 8, -2, 4, 12, 4, { top: [44, 16, 4, 4], side: [40, 20, 4, 12], front: [44, 20, 4, 12], mTop: true, mSide: true, mFront: true }, 0);
                }
                // 6. Head (x: -4..4, y: 0..8, z: -4..4)
                drawBox(-4, 0, -4, 8, 8, 8, { top: [8, 0, 8, 8], side: [16, 8, 8, 8], front: [8, 8, 8, 8] }, 0);
                if (hasAlpha) drawBox(-4, 0, -4, 8, 8, 8, { top: [40, 0, 8, 8], side: [48, 8, 8, 8], front: [40, 8, 8, 8] }, 0.42);
            }
            img.setAttribute("data-skin-done", "1");
            img.src = out.toDataURL("image/png");
        } catch (e) {}
    };

    function applyTheme() {
        const tc = CFG.store.themeColors || {};
        const r = document.documentElement.style;
        if (tc.skyTop) r.setProperty("--sky-top", tc.skyTop);
        if (tc.cyan) r.setProperty("--cyan", tc.cyan);
        if (tc.pageBg) r.setProperty("--page-bg", tc.pageBg);
        if (tc.ink) r.setProperty("--ink", tc.ink);

        // Update navbar center logo & custom nav links
        const navLogo = document.querySelector(".smc-nav-center-logo");
        if (navLogo) {
            const logoSrc = CFG.store.customLogo || "assets/logo.png";
            navLogo.innerHTML = `<img src="${logoSrc}" alt="${esc(CFG.store.shortLogo)}" style="height:26px;width:auto;display:block;">`;
        }
        const customNavSlot = document.getElementById("custom-nav-links");
        if (customNavSlot) {
            const navPages = (DATA.customPages || []).filter(pg => pg.showInNav);
            customNavSlot.innerHTML = navPages.map(pg =>
                `<a href="#/page/${esc(pg.slug)}" class="smc-nav-link" data-nav-view="page:${esc(pg.slug)}">${esc(pg.title)}</a>`
            ).join("");
        }

        // Update footer branding & custom page links
        const fBrand = document.getElementById("footer-brand-name");
        const fTag = document.getElementById("footer-tagline");
        const fCopy = document.getElementById("footer-legal-copy");
        const fIp = document.getElementById("footer-server-ip");
        const fCtaLogo = document.getElementById("footer-cta-logo");
        if (fBrand) fBrand.textContent = (CFG.store.name || "JEERAMC").toUpperCase();
        if (fTag) fTag.textContent = CFG.store.footerTagline || "";
        if (fCopy) fCopy.textContent = CFG.store.copyrightText || "";
        if (fIp) {
            fIp.textContent = CFG.store.javaIp || "play.jeeramc.new.tg";
            const portEl = fIp.nextElementSibling;
            if (portEl) portEl.textContent = `Java & Bedrock Crossplay · Port ${CFG.store.bedrockPort || "19106"}`;
            const copyBtn = document.querySelector(".smc-footer-cta [data-copy]");
            if (copyBtn) copyBtn.setAttribute("data-copy", CFG.store.javaIp || "play.jeeramc.new.tg");
        }
        const fMail = document.querySelector('.smc-footer a[href^="mailto:"]');
        if (fMail && CFG.store.supportEmail) {
            fMail.href = "mailto:" + CFG.store.supportEmail;
            fMail.textContent = CFG.store.supportEmail;
        }
        if (fCtaLogo) {
            const logoSrc = CFG.store.customLogo || "assets/logo.png";
            fCtaLogo.innerHTML = `<img src="${logoSrc}" alt="${esc(CFG.store.name)}" style="height:44px;width:auto;display:block;">`;
        }
        const fCustom = document.getElementById("footer-custom-links");
        if (fCustom) {
            const fp = (DATA.customPages || []).filter(pg => pg.showInFooter);
            fCustom.innerHTML = fp.map(pg => `<li><a href="#/page/${esc(pg.slug)}">${esc(pg.title)}</a></li>`).join("");
        }
    }

    // -----------------------------------------------------------------------
    // Modals: Unified Password Login/Register, Basket, Package Details
    // -----------------------------------------------------------------------
    function setAuthTab(mode) {
        const lf = document.getElementById("smc-login-form");
        const rf = document.getElementById("smc-register-form");
        const rsf = document.getElementById("smc-reset-form");
        const vf = document.getElementById("smc-verify-form");
        document.getElementById("auth-error").style.display = "none";
        document.querySelectorAll("[data-auth-tab]").forEach(b => b.classList.toggle("active", b.getAttribute("data-auth-tab") === mode));
        lf.style.display = "none"; rf.style.display = "none";
        if (rsf) rsf.style.display = "none";
        if (vf) vf.style.display = "none";
        if (mode === "register") {
            rf.style.display = "block";
            document.getElementById("auth-modal-title").textContent = "Create Member Account";
            document.getElementById("auth-notice").textContent = "Enter your Minecraft username, email address, and password. We will send a verification code to your email.";
        } else if (mode === "reset") {
            if (rsf) rsf.style.display = "block";
            document.getElementById("auth-modal-title").textContent = "Forgot / Reset Password";
            document.getElementById("auth-notice").textContent = "Enter your registered Minecraft username and email address to receive a password reset code.";
        } else if (mode === "verify") {
            if (vf) vf.style.display = "block";
            const pv = state.pendingEmailVerify;
            const isReset = pv && pv.purpose === "reset";
            document.getElementById("auth-modal-title").textContent = isReset ? "Verify Email & Set New Password" : "Verify Your Email";
            document.getElementById("auth-notice").textContent = pv
                ? `We sent a 6-digit verification code to ${pv.email}. Enter it below to continue.`
                : "Enter the 6-digit verification code sent to your email.";
            const resetPwWrap = document.getElementById("verify-reset-pw-wrap");
            if (resetPwWrap) resetPwWrap.style.display = isReset ? "block" : "none";
            ["verify-new-p", "verify-new-c"].forEach(id => {
                const el = document.getElementById(id);
                if (el) el.required = !!isReset;
            });
        } else {
            lf.style.display = "block";
            document.getElementById("auth-modal-title").textContent = "Member Login";
            document.getElementById("auth-notice").textContent = "Enter your Minecraft username and password. Password is required on every login.";
        }
    }
    function openAuthModal(msg) {
        state.pendingEmailVerify = null;
        setAuthTab("login");
        document.getElementById("auth-loader").classList.remove("active");
        ["login-u", "login-p", "reg-u", "reg-e", "reg-p", "reg-c", "reset-u", "reset-e", "verify-code", "verify-new-p", "verify-new-c"].forEach(id => {
            const el = document.getElementById(id); if (el) el.value = "";
        });
        ["login-av", "reg-av", "reset-av"].forEach(id => {
            const av = document.getElementById(id); if (av) { av.removeAttribute("data-fb"); av.src = skinUrl("MHF_Steve", 32); }
        });
        const inboxBox = document.getElementById("verify-inbox-preview");
        if (inboxBox) inboxBox.style.display = "none";
        if (msg) document.getElementById("auth-notice").textContent = msg;
        document.getElementById("auth-modal").classList.add("open");
    }
    function closeAuthModal() { document.getElementById("auth-modal").classList.remove("open"); }
    function openCartModal() { renderCartBody(); document.getElementById("cart-modal").classList.add("open"); }
    function closeCartModal() { document.getElementById("cart-modal").classList.remove("open"); }

    function renderCartBody() {
        const body = document.getElementById("cart-modal-body");
        const foot = document.getElementById("cart-modal-foot");
        const currOpts = Object.keys(CFG.store.currencies).map(c => `<option value="${c}" ${state.currency === c ? "selected" : ""}>${c}</option>`).join("");
        body.innerHTML = `
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;padding-bottom:12px;border-bottom:2px dashed #CBE4F8;gap:10px;flex-wrap:wrap;">
                <div style="display:flex;align-items:center;gap:10px;">
                    ${skinImg(state.ign, 40, "smc-user-chip-img")}
                    <div><div style="font-weight:900;">${esc(state.ign)}'s Basket</div><div style="font-size:12px;color:var(--ink-muted);">${cartCount()} items</div></div>
                </div>
                <div style="display:flex;gap:8px;align-items:center;">
                    <select id="cart-curr-sel" class="smc-input" style="width:auto;padding:5px 10px;">${currOpts}</select>
                    <button type="button" class="smc-btn smc-btn--white smc-btn--sm" id="cart-logout-btn">Logout</button>
                </div>
            </div>
            ${state.cart.length === 0 ? `<p style="text-align:center;padding:24px 0;font-weight:700;color:var(--ink-muted);">Your basket is empty.</p>` :
            state.cart.map(i => `
                <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 12px;background:var(--page-bg);border:2px solid var(--ink);border-radius:12px;margin-bottom:10px;">
                    <div style="display:flex;align-items:center;gap:10px;">
                        <img src="${i.image}" style="width:42px;height:42px;object-fit:contain;">
                        <div><div style="font-weight:900;font-size:14px;">${esc(i.name)}</div><div style="font-size:12.5px;font-weight:800;color:var(--link-blue);">${fmtPrice(i.price * i.quantity)}</div></div>
                    </div>
                    <div style="display:flex;align-items:center;gap:6px;">
                        <button type="button" class="smc-btn smc-btn--white smc-btn--sm" data-qty-dec="${i.id}" style="padding:4px 9px;">-</button>
                        <strong style="min-width:18px;text-align:center;">${i.quantity}</strong>
                        <button type="button" class="smc-btn smc-btn--white smc-btn--sm" data-qty-inc="${i.id}" style="padding:4px 9px;">+</button>
                        <button type="button" class="smc-btn smc-btn--danger smc-btn--sm" data-rem-pkg="${i.id}" style="padding:4px 9px;">&times;</button>
                    </div>
                </div>
            `).join("")}
        `;
        foot.innerHTML = `
            <div style="font-size:17px;font-weight:900;">Total: <span style="color:var(--link-blue);">${fmtPrice(cartTotalUsd())}</span></div>
            <div style="display:flex;gap:8px;">
                ${state.isAdminAuthenticated ? `<button type="button" class="smc-btn smc-btn--white smc-btn--sm" id="cart-open-admin">Admin Panel</button>` : ""}
                ${cartCount() > 0 ? `<a href="#/checkout" class="smc-btn smc-btn--cyan smc-btn--sm" id="cart-go-checkout">Checkout &rarr;</a>` : `<button type="button" class="smc-btn smc-btn--white smc-btn--sm" data-close-cart="1">Close</button>`}
            </div>
        `;
    }

    function renderVideoEmbed(src) {
        if (!src) return "";
        const yt = src.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{6,})/);
        if (yt) {
            return `<div style="margin-top:14px;border:2px solid var(--ink);border-radius:12px;overflow:hidden;aspect-ratio:16/9;"><iframe src="https://www.youtube.com/embed/${esc(yt[1])}" style="width:100%;height:100%;border:0;" allowfullscreen></iframe></div>`;
        }
        return `<video src="${src}" controls playsinline style="width:100%;max-height:280px;margin-top:14px;border:2px solid var(--ink);border-radius:12px;background:#000;"></video>`;
    }

    function openPkgModal(id) {
        const pkg = DATA.packages.find(p => p.id === id);
        if (!pkg) return;
        const inCart = state.cart.some(i => i.id === pkg.id);
        const m = document.getElementById("pkg-modal");
        m.innerHTML = `
            <div class="smc-modal-box wide">
                <div class="smc-modal-head"><h3>${esc(pkg.name)}</h3><button type="button" class="smc-modal-close" data-close-pkg="1">&times;</button></div>
                <div class="smc-modal-body">
                    <div style="display:grid;grid-template-columns:150px 1fr;gap:20px;align-items:center;">
                        <img src="${pkg.image}" alt="${esc(pkg.name)}" style="width:140px;height:140px;object-fit:contain;margin:0 auto;">
                        <div>
                            <p style="font-weight:700;margin-bottom:10px;white-space:pre-line;">${esc(pkg.desc || "")}</p>
                            ${pkg.perks ? `<ul class="smc-perk-ul">${pkg.perks.map(pk => `<li><i class="mdi mdi-cloud-check"></i> ${esc(pk)}</li>`).join("")}</ul>` : ""}
                        </div>
                    </div>
                    ${pkg.descImage ? `<img src="${pkg.descImage}" alt="Package preview" style="width:100%;height:auto;object-fit:contain;display:block;margin-top:16px;border:2px solid var(--ink);border-radius:12px;">` : ""}
                    ${pkg.descVideo ? renderVideoEmbed(pkg.descVideo) : ""}
                </div>
                <div class="smc-modal-foot">
                    <div style="font-size:20px;font-weight:900;color:var(--link-blue);">${fmtPrice(pkg.price)}</div>
                    <div style="display:flex;gap:8px;">
                        <button type="button" class="smc-btn smc-btn--white smc-btn--sm" data-close-pkg="1">Close</button>
                        ${inCart ? `<button type="button" class="smc-btn smc-btn--danger smc-btn--sm" data-rem-pkg="${pkg.id}">Remove</button>` : `<button type="button" class="smc-btn smc-btn--cyan smc-btn--sm" data-add-pkg="${pkg.id}">Add to basket</button>`}
                    </div>
                </div>
            </div>
        `;
        m.classList.add("open");
    }

    function addToBasket(pkgId) {
        if (!state.ign) { openAuthModal("Please sign in with your Minecraft username and password before adding packages."); return; }
        const pkg = DATA.packages.find(p => p.id === pkgId);
        if (!pkg) return;
        const ex = state.cart.find(i => i.id === pkg.id);
        if (ex) ex.quantity += 1;
        else state.cart.push({ id: pkg.id, name: pkg.name, price: Number(pkg.price), quantity: 1, image: pkg.image });
        renderCurrentView();
        if (window.iziToast) iziToast.success({ title: "Added to Basket!", message: pkg.name, position: "bottomRight", timeout: 2200 });
    }

    // -----------------------------------------------------------------------
    // 1. HOME PAGE (#/home)
    // -----------------------------------------------------------------------
    function renderHomeView() {
        const previewPkgs = DATA.packages.slice(0, 3);
        const stripPkgs = (DATA.packages.filter(p => p.categoryId === "ranks").length ? DATA.packages.filter(p => p.categoryId === "ranks") : DATA.packages).slice(0, 4);

        return `
            <section class="smc-hero">
                <div class="smc-bg-cloud" style="width:160px;height:44px;top:70px;left:6%;"></div>
                <div class="smc-bg-cloud" style="width:210px;height:52px;top:110px;right:8%;animation-delay:3s;"></div>
                <div class="smc-wrap">
                    <div class="smc-hero-grid">
                        <div class="smc-cloud-widget smc-cloud-widget--left">
                            <span class="smc-widget-badge">Join</span>
                            <div class="smc-ip-row" data-copy="${esc(CFG.store.javaIp)}">
                                <div><div class="smc-ip-lbl">JAVA IP</div><div class="smc-ip-val">${esc(CFG.store.javaIp)}</div></div>
                                <i class="mdi mdi-content-copy" style="color:var(--link-blue);"></i>
                            </div>
                            <div class="smc-ip-row" data-copy="${esc(CFG.store.bedrockIp)}:${esc(CFG.store.bedrockPort)}">
                                <div><div class="smc-ip-lbl">BEDROCK IP, PORT ${esc(CFG.store.bedrockPort)}</div><div class="smc-ip-val">${esc(CFG.store.bedrockIp)}</div></div>
                                <i class="mdi mdi-content-copy" style="color:var(--link-blue);"></i>
                            </div>
                        </div>

                        <div class="smc-hero-center">
                            <div class="smc-logo-emblem">
                                <img src="${CFG.store.customLogo || "assets/logo.png"}" alt="${esc(CFG.store.name)}" style="max-height:110px;max-width:240px;width:auto;display:block;margin:0 auto;">
                            </div>
                            <div class="smc-hero-ctas" style="margin-top:0;">
                                <button type="button" class="smc-btn smc-btn--cyan" data-copy="${esc(CFG.store.javaIp)}"><i class="mdi mdi-play"></i> Play Now</button>
                                <a href="#/store" class="smc-btn smc-btn--white"><i class="mdi mdi-store"></i> Store</a>
                            </div>
                        </div>

                        <div class="smc-cloud-widget smc-cloud-widget--right">
                            <span class="smc-widget-badge">Community</span>
                            <div style="display:flex;align-items:center;gap:14px;cursor:pointer;" id="hero-discord-card">
                                <img src="assets/discord.png" alt="Discord" style="width:58px;height:58px;object-fit:contain;">
                                <div>
                                    <div style="font-size:11px;font-weight:900;color:var(--ink-muted);">CROSSPLAY</div>
                                    <div style="font-size:16px;font-weight:900;color:var(--ink);">Java + Bedrock</div>
                                    <div style="font-size:12px;font-weight:800;color:var(--link-blue);">Join Discord &rarr;</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="smc-cloud-wave"></div>
            </section>

            <section class="smc-section">
                <div class="smc-wrap">
                    <img src="assets/aboutus.png" alt="About Us" class="smc-section-art">
                    <div class="smc-card">
                        <div class="smc-two-col">
                            <div>
                                <div class="smc-wordmark">${esc(CFG.store.aboutTitleTop || (CFG.store.name || "JEERA").toUpperCase())}<br><span>${esc(CFG.store.aboutTitleAccent || "MC")}</span></div>
                                <p style="color:var(--ink-muted);font-weight:700;margin-bottom:18px;">
                                    ${esc(CFG.store.aboutDesc || `Welcome to ${CFG.store.name}—a cozy, feature-packed Java & Bedrock crossplay survival network built around community events, custom RPG progression, player-run towns, and zero pay-to-win nonsense.`)}
                                </p>
                                <div style="display:flex;gap:12px;flex-wrap:wrap;">
                                    <button type="button" class="smc-btn smc-btn--cyan" data-copy="${esc(CFG.store.javaIp)}"><i class="mdi mdi-play"></i> Play Now</button>
                                    <a href="#/news" class="smc-btn smc-btn--white">Check the updates</a>
                                </div>
                            </div>
                            <div class="smc-chamfer-frame"><img src="${CFG.store.customBanner || "assets/spawn-castle.jpg"}" alt="Server Spawn"></div>
                        </div>
                    </div>
                </div>
            </section>

            <section class="smc-section" style="padding-top:10px;">
                <div class="smc-wrap">
                    <img src="assets/whyus.png" alt="Why Us" class="smc-section-art">
                    <div class="smc-why-grid">
                        ${DATA.whyUsFeatures.map(f => `
                            <div class="smc-why-card">
                                <div class="smc-why-banner" style="background:${f.bg};">
                                    <span class="smc-why-num">${esc(f.num)}</span>
                                    <i class="mdi mdi-sparkles" style="font-size:26px;color:var(--ink);opacity:0.35;"></i>
                                </div>
                                <div class="smc-why-body">
                                    <div class="smc-why-title">${esc(f.title)}</div>
                                    <code class="smc-cmd-pill">${esc(f.cmd)}</code>
                                    <p class="smc-why-desc">${esc(f.desc)}</p>
                                    <a href="${f.num === "12" ? "#/news" : "#/wiki"}" class="smc-inline-link">${f.num === "12" ? "See events on Discord →" : "Read the wiki page →"}</a>
                                </div>
                            </div>
                        `).join("")}
                    </div>
                    <div style="text-align:center;margin-top:26px;">
                        <a href="#/wiki" class="smc-btn smc-btn--white">Open the full wiki</a>
                    </div>
                </div>
            </section>

            <section class="smc-section" id="home-store-section" style="padding-top:10px;">
                <div class="smc-wrap">
                    <div class="smc-card" style="background:linear-gradient(180deg,#FFFFFF 0%,#F2FAFF 100%);">
                        <div style="text-align:center;margin-bottom:22px;">
                            <span class="smc-widget-badge" style="margin-bottom:10px;">Official Server Store</span>
                            <h2 style="font-size:34px;font-weight:900;margin-bottom:6px;">${esc(CFG.store.name)} Store</h2>
                            <p style="color:var(--ink-muted);font-weight:700;max-width:620px;margin:0 auto 16px;">Support the network and unlock lifetime ranks, Stars, crate keys, and custom bundles delivered directly in-game.</p>
                            <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">
                                <button type="button" class="smc-btn smc-btn--cyan smc-btn--sm" data-go-store-tab="home"><i class="mdi mdi-store"></i> Store Home</button>
                                ${DATA.categories.map(c => `<button type="button" class="smc-btn smc-btn--white smc-btn--sm" data-go-store-tab="${esc(c.id)}">${esc(c.name)}</button>`).join("")}
                            </div>
                        </div>
                        <div class="smc-pkg-grid smc-pkg-grid--3">
                            ${previewPkgs.map(pkg => `
                                <div class="smc-pkg-card">
                                    <div class="smc-pkg-art-zone">${pkg.badge ? `<span class="smc-tag-pill smc-tag-pill--cyan" style="position:absolute;top:10px;right:8px;">${esc(pkg.badge)}</span>` : ""}<img src="${pkg.image}" alt="${esc(pkg.name)}" data-open-pkg="${pkg.id}"></div>
                                    <div class="smc-pkg-body">
                                        <div class="smc-pkg-name">${esc(pkg.name)}</div>
                                        <div class="smc-pkg-price">${fmtPrice(pkg.price)}</div>
                                        <button type="button" class="smc-btn smc-btn--cyan smc-btn--sm" data-go-store-tab="${esc(pkg.categoryId)}">View in Store</button>
                                    </div>
                                </div>
                            `).join("")}
                        </div>
                        ${stripPkgs.length ? `<div class="smc-rank-strip">
                            ${stripPkgs.map((rp, ri) => `<div class="smc-rank-step ${ri === stripPkgs.length - 1 ? "ultimate" : ""}" style="cursor:pointer;" data-open-pkg="${esc(rp.id)}">${esc(rp.name)}</div>`).join("")}
                        </div>` : ""}
                        <div style="text-align:center;"><button type="button" class="smc-btn smc-btn--cyan" data-go-store-tab="home" style="padding:13px 30px;font-size:15px;"><i class="mdi mdi-shopping"></i> Open ${esc(CFG.store.name)} Store &rarr;</button></div>
                    </div>
                </div>
            </section>

            <section class="smc-section" style="padding-top:10px;">
                <div class="smc-wrap">
                    <img src="assets/community.png" alt="Community" class="smc-section-art">
                    <div class="smc-card">
                        <div class="smc-two-col">
                            <div>
                                <h2 style="font-size:28px;font-weight:900;margin-bottom:10px;">Join our Discord</h2>
                                <p style="color:var(--ink-muted);font-weight:700;margin-bottom:14px;">Chat with players, enter giveaways, report bugs, or open a payment support ticket. You can also reach us at <strong style="color:var(--link-blue);">${esc(CFG.store.supportEmail)}</strong>.</p>
                                <button type="button" class="smc-btn smc-btn--cyan" id="join-discord-btn"><i class="fab fa-discord"></i> Join Discord</button>
                            </div>
                            <div style="text-align:center;"><img src="assets/discord.png" alt="Discord Community" style="max-width:250px;width:100%;height:auto;animation:floatCloud 3.4s ease-in-out infinite alternate;"></div>
                        </div>
                    </div>
                </div>
            </section>
        `;
    }

    // -----------------------------------------------------------------------
    // 2. WIKI PAGE (#/wiki)
    // -----------------------------------------------------------------------
    function renderWikiView() {
        const q = (state.wikiQuery || "").toLowerCase();
        const filteredCmds = DATA.wikiCommands.filter(c => !q || c.cmd.toLowerCase().includes(q) || c.desc.toLowerCase().includes(q) || c.cat.toLowerCase().includes(q));
        return `
            <section class="smc-hero smc-hero--sub">
                <div class="smc-wrap" style="z-index:2;position:relative;">
                    <h1 class="smc-sub-title">JeeraMC Wiki</h1>
                    <p class="smc-sub-desc">The official JeeraMC Wiki is a resource dedicated to the JeeraMC Minecraft server network and its custom features, gameplay systems, and content.</p>
                    <div style="max-width:460px;margin:18px auto 0;">
                        <div class="smc-input-group" style="background:#FFFFFF;margin-bottom:0;">
                            <i class="mdi mdi-magnify" style="color:var(--link-blue);font-size:18px;"></i>
                            <input type="text" id="wiki-search-input" placeholder="Search commands or topics..." value="${esc(state.wikiQuery)}">
                        </div>
                    </div>
                </div>
                <div class="smc-cloud-wave"></div>
            </section>

            <div class="smc-wrap">
                <div class="smc-doc-layout">
                    <aside class="smc-doc-sidebar">
                        <div class="smc-card" style="padding:18px;">
                            <div style="font-size:12px;font-weight:900;color:var(--link-blue);text-transform:uppercase;">CONTENTS</div>
                            <ul class="smc-toc-list">
                                <li class="smc-toc-item"><a href="#wiki-server" class="active">Server info</a></li>
                                <li class="smc-toc-item"><a href="#wiki-commands">Commands (${DATA.wikiCommands.length})</a></li>
                                <li style="font-size:11px;font-weight:900;color:var(--ink-muted);padding:10px 10px 4px;">GAMEMODES</li>
                                ${DATA.wikiGamemodes.map(g => `<li class="smc-toc-item"><a href="#wiki-gm-${g.num}"><span class="smc-toc-num">${g.num}</span> ${esc(g.title)}</a></li>`).join("")}
                            </ul>
                        </div>
                    </aside>
                    <main>
                        <div class="smc-card" id="wiki-server" style="margin-bottom:20px;">
                            <h2 style="font-size:24px;font-weight:900;margin-bottom:12px;">How to Join</h2>
                            <div class="admin-grid">
                                <div class="smc-ip-row" data-copy="${esc(CFG.store.javaIp)}"><div><div class="smc-ip-lbl">JAVA IP</div><div class="smc-ip-val">${esc(CFG.store.javaIp)}</div></div><i class="mdi mdi-content-copy"></i></div>
                                <div class="smc-ip-row" data-copy="${esc(CFG.store.bedrockIp)}:${esc(CFG.store.bedrockPort)}"><div><div class="smc-ip-lbl">BEDROCK IP (PORT: ${esc(CFG.store.bedrockPort)})</div><div class="smc-ip-val">${esc(CFG.store.bedrockIp)}</div></div><i class="mdi mdi-content-copy"></i></div>
                            </div>
                            <div class="admin-grid" style="margin-top:14px;">
                                <div style="background:var(--page-bg);border:2px solid #CBE4F8;border-radius:12px;padding:12px;"><strong>Supported Versions</strong><p style="font-size:13px;color:var(--ink-muted);">Java &amp; Bedrock: Latest version</p></div>
                                <div style="background:var(--page-bg);border:2px solid #CBE4F8;border-radius:12px;padding:12px;"><strong>Official Links</strong><p style="font-size:13px;color:var(--link-blue);font-weight:800;"><a href="#/store">Store</a> &middot; <a href="#/vote">Vote</a> &middot; <a href="#/rules">Rules</a></p></div>
                            </div>
                        </div>

                        <div class="smc-card" id="wiki-commands" style="margin-bottom:20px;">
                            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:8px;">
                                <div><h2 style="font-size:22px;font-weight:900;">Commands</h2><p style="font-size:13px;color:var(--ink-muted);font-weight:700;">SMC Survival commands, sorted by category.</p></div>
                                <span class="smc-widget-badge">${filteredCmds.length} COMMANDS</span>
                            </div>
                            <table class="admin-table">
                                <thead><tr><th>Category</th><th>Command</th><th>Description</th></tr></thead>
                                <tbody>${filteredCmds.map(c => `<tr><td>${esc(c.cat)}</td><td><code class="smc-cmd-pill" style="margin:0;">${esc(c.cmd)}</code></td><td>${esc(c.desc)}</td></tr>`).join("")}</tbody>
                            </table>
                        </div>

                        <div class="smc-card">
                            <h2 style="font-size:22px;font-weight:900;margin-bottom:14px;">Gamemode Systems (01–14)</h2>
                            ${DATA.wikiGamemodes.map(g => `
                                <div id="wiki-gm-${g.num}" style="padding:12px 0;border-bottom:1.5px dashed #CBE4F8;">
                                    <div style="display:flex;align-items:center;gap:10px;margin-bottom:4px;"><span class="smc-toc-num">${g.num}</span><strong>${esc(g.title)}</strong></div>
                                    <p style="font-size:13.5px;color:var(--ink-muted);font-weight:700;">${esc(g.desc)}</p>
                                </div>
                            `).join("")}
                        </div>
                    </main>
                </div>
            </div>
        `;
    }

    // -----------------------------------------------------------------------
    // 3. RULES PAGE (#/rules)
    // -----------------------------------------------------------------------
    function renderRulesView() {
        return `
            <section class="smc-hero smc-hero--sub">
                <div class="smc-wrap" style="z-index:2;position:relative;">
                    <h1 class="smc-sub-title">JeeraMC Rules</h1>
                    <p class="smc-sub-desc">The SMC Survival rules apply to everyone on the server. Read them before you play, and if you see someone breaking one, report it instead of engaging.</p>
                    <div class="smc-hero-ctas">
                        <a href="#rule-01" class="smc-btn smc-btn--cyan">Read the rules</a>
                        <button type="button" class="smc-btn smc-btn--white" id="join-discord-btn"><i class="fab fa-discord"></i> Report a player</button>
                    </div>
                </div>
                <div class="smc-cloud-wave"></div>
            </section>
            <div class="smc-wrap">
                <div class="smc-doc-layout">
                    <aside class="smc-doc-sidebar">
                        <div class="smc-card" style="padding:18px;">
                            <div style="display:flex;justify-content:space-between;align-items:center;"><strong style="font-size:13px;">SMC Survival Rules</strong><span class="smc-widget-badge" style="margin:0;">15 RULES</span></div>
                            <ul class="smc-toc-list">
                                ${DATA.rulesList.map(r => `<li class="smc-toc-item"><a href="#rule-${r.num}"><span class="smc-toc-num">${r.num}</span> ${esc(r.title)}</a></li>`).join("")}
                            </ul>
                        </div>
                    </aside>
                    <main>
                        ${DATA.rulesList.map(r => `
                            <div class="smc-rule-card" id="rule-${r.num}">
                                <div class="smc-rule-head">
                                    <span class="smc-rule-num">${r.num}</span>
                                    <h3 style="font-size:18px;font-weight:900;">${esc(r.title)}</h3>
                                </div>
                                <ul class="smc-rule-bullets">
                                    ${r.bullets.map(b => `<li><i class="mdi mdi-cloud-check"></i> <span>${esc(b)}</span></li>`).join("")}
                                </ul>
                            </div>
                        `).join("")}
                    </main>
                </div>
            </div>
        `;
    }

    // -----------------------------------------------------------------------
    // 4. VOTE PAGE (#/vote)
    // -----------------------------------------------------------------------
    function renderVoteView() {
        const votedCount = Object.values(state.votedSites).filter(Boolean).length;
        return `
            <section class="smc-hero smc-hero--sub">
                <div class="smc-wrap" style="z-index:2;position:relative;">
                    <h1 class="smc-sub-title">JeeraMC Vote</h1>
                    <p class="smc-sub-desc">Voting is the easiest way to support the server and earn awesome in-game rewards!</p>
                    <div class="smc-hero-ctas">
                        <a href="#vote-sites-grid" class="smc-btn smc-btn--cyan">Start voting</a>
                        <a href="#vote-shop-sec" class="smc-btn smc-btn--white">See the rewards</a>
                    </div>
                </div>
                <div class="smc-cloud-wave"></div>
            </section>
            <div class="smc-wrap smc-section" id="vote-sites-grid">
                <div style="text-align:center;margin-bottom:22px;">
                    <h2 style="font-size:28px;font-weight:900;">Vote on all 6 sites</h2>
                    <p style="color:var(--ink-muted);font-weight:700;margin-bottom:14px;">Earn free ranks, get rewards, open vote crates, and participate in vote parties by voting!</p>
                    <div class="smc-vote-progress">
                        <strong>${votedCount} of 6 voted today</strong>
                        ${DATA.voteSites.map(v => `<span class="smc-vote-cloud-dot ${state.votedSites[v.num] ? "done" : ""}"><i class="mdi mdi-cloud-check"></i></span>`).join("")}
                    </div>
                </div>
                <div class="smc-vote-grid">
                    ${DATA.voteSites.map(v => {
                        const done = !!state.votedSites[v.num];
                        return `
                            <div class="smc-vote-card">
                                <div style="display:flex;justify-content:space-between;align-items:center;">
                                    <span class="smc-why-num">${v.num}</span>
                                    ${done ? `<span class="smc-widget-badge" style="margin:0;">Voted &check;</span>` : ""}
                                </div>
                                <h3 style="font-size:18px;font-weight:900;">${esc(v.name)}</h3>
                                <p style="font-size:13px;color:var(--ink-muted);font-weight:700;">${esc(v.domain)}</p>
                                <button type="button" class="smc-btn ${done ? "smc-btn--white" : "smc-btn--cyan"} smc-btn--sm" data-vote-site="${v.num}">
                                    ${done ? "Voted Today" : "Vote now ↗"}
                                </button>
                            </div>
                        `;
                    }).join("")}
                </div>
                <div class="admin-grid" style="margin-bottom:32px;">
                    <div class="smc-card" style="padding:16px;"><strong>Username Accuracy</strong><p style="font-size:13px;color:var(--ink-muted);font-weight:700;">Double-check your exact Minecraft username before submitting votes.</p></div>
                    <div class="smc-card" style="padding:16px;"><strong>Bedrock Users</strong><p style="font-size:13px;color:var(--ink-muted);font-weight:700;">Put <code class="smc-cmd-pill" style="display:inline;padding:1px 6px;">Br_</code> in front of your Bedrock gamertag.</p></div>
                    <div class="smc-card" style="padding:16px;"><strong>In-Game GUI</strong><p style="font-size:13px;color:var(--ink-muted);font-weight:700;">Use <code class="smc-cmd-pill" style="display:inline;padding:1px 6px;">/vote</code> in-game anytime to track streaks.</p></div>
                </div>
                <div class="smc-card" id="vote-shop-sec">
                    <div class="smc-two-col">
                        <div>
                            <h2 style="font-size:26px;font-weight:900;margin-bottom:8px;">Vote Shop</h2>
                            <p style="color:var(--ink-muted);font-weight:700;">Spend Vote Points in <code>/voteshop</code> or open Vote Crates at <code>/warp crates</code>!</p>
                        </div>
                        <div>
                            <h3 style="font-size:17px;font-weight:900;margin-bottom:6px;">What your points buy</h3>
                            <ul class="smc-vote-list">${DATA.voteRewards.map(r => `<li><span>${esc(r.name)}</span><span class="smc-vote-pts">${esc(r.pts)}</span></li>`).join("")}</ul>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    // -----------------------------------------------------------------------
    // 5. WORLD MAP PAGE (#/map)
    // -----------------------------------------------------------------------
    function renderMapView() {
        return `
            <section class="smc-hero smc-hero--sub">
                <div class="smc-wrap" style="z-index:2;position:relative;">
                    <h1 class="smc-sub-title">JeeraMC World Map</h1>
                    <p class="smc-sub-desc">Explore live Overworld, Nether, End, and Resource world borders and spawn landmarks.</p>
                </div>
                <div class="smc-cloud-wave"></div>
            </section>
            <div class="smc-wrap smc-section">
                <div class="smc-card">
                    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:18px;">
                        <div><span class="smc-widget-badge">Active Dimension</span><h2 style="font-size:22px;font-weight:900;">${esc(state.mapDimension)}</h2></div>
                        <div style="display:flex;gap:8px;flex-wrap:wrap;">
                            <button type="button" class="smc-btn smc-btn--sm ${state.mapDimension.startsWith("Overworld") ? "smc-btn--cyan" : "smc-btn--white"}" data-map-dim="Overworld (50,000 × 50,000)">Overworld</button>
                            <button type="button" class="smc-btn smc-btn--sm ${state.mapDimension.startsWith("Nether") ? "smc-btn--cyan" : "smc-btn--white"}" data-map-dim="Nether & End (25,000 × 25,000)">Nether &amp; End</button>
                            <button type="button" class="smc-btn smc-btn--sm ${state.mapDimension.startsWith("Resource") ? "smc-btn--cyan" : "smc-btn--white"}" data-map-dim="Resource Worlds (7,500 × 7,500)">Resource</button>
                        </div>
                    </div>
                    <div class="smc-chamfer-frame" style="position:relative;">
                        <img src="${CFG.store.customBanner || "assets/spawn-castle.jpg"}" alt="World Map Preview">
                        <div style="position:absolute;bottom:14px;left:14px;background:rgba(255,255,255,0.95);border:2px solid var(--ink);border-radius:10px;padding:8px 14px;font-weight:900;font-size:13px;">
                            Spawn Hub (X: 0, Z: 0) &middot; Join at ${esc(CFG.store.javaIp)}
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    // -----------------------------------------------------------------------
    // 6. APPLY PAGE (#/apply)
    // -----------------------------------------------------------------------
    function renderApplyView() {
        const joinedDc = state.discordJoinedApply;
        const signed = joinedDc && state.discordApplySignedIn;
        return `
            <section class="smc-hero smc-hero--sub">
                <div class="smc-wrap" style="z-index:2;position:relative;">
                    <h1 class="smc-sub-title">JeeraMC Apply</h1>
                    <p class="smc-sub-desc">Become a Discord Helper, a voluntary role for players who want to support the ${esc(CFG.store.name)} community. Sign in with Discord and answer a few questions.</p>
                    <div class="smc-hero-ctas"><a href="#apply-form-sec" class="smc-btn smc-btn--cyan">Start your application</a></div>
                </div>
                <div class="smc-cloud-wave"></div>
            </section>
            <div class="smc-wrap smc-section">
                <div class="smc-cat-showcase" style="margin-bottom:28px;">
                    <div class="smc-card">
                        <h3 style="font-size:18px;font-weight:900;margin-bottom:10px;">What does a Discord Helper do?</h3>
                        <ul class="smc-rule-bullets">
                            <li><i class="mdi mdi-cloud-check"></i><span>Moderate Discord text &amp; voice channels</span></li>
                            <li><i class="mdi mdi-cloud-check"></i><span>Issue time-outs for minor rule breaks</span></li>
                            <li><i class="mdi mdi-cloud-check"></i><span>Remove inappropriate messages</span></li>
                            <li><i class="mdi mdi-cloud-check"></i><span>Answer community questions &amp; lead by example</span></li>
                        </ul>
                    </div>
                    <div class="smc-card">
                        <h3 style="font-size:18px;font-weight:900;margin-bottom:10px;">Who are we looking for?</h3>
                        <ul class="smc-rule-bullets">
                            <li><i class="mdi mdi-cloud-check"></i><span>16 years of age or older</span></li>
                            <li><i class="mdi mdi-cloud-check"></i><span>Clean punishment history &amp; calm attitude</span></li>
                            <li><i class="mdi mdi-cloud-check"></i><span>Passionate about the ${esc(CFG.store.name)} community</span></li>
                        </ul>
                    </div>
                    <div class="smc-card">
                        <h3 style="font-size:18px;font-weight:900;margin-bottom:10px;">Discord Helper Benefits</h3>
                        <ul class="smc-rule-bullets">
                            <li><i class="mdi mdi-cloud-check"></i><span>Official Helper role &amp; staff badge</span></li>
                            <li><i class="mdi mdi-cloud-check"></i><span>Access to private staff channels</span></li>
                            <li><i class="mdi mdi-cloud-check"></i><span>Flexible commitment schedule</span></li>
                            <li><i class="mdi mdi-cloud-check"></i><span>Advancement path to Moderator</span></li>
                        </ul>
                    </div>
                </div>

                <div class="smc-card" id="apply-form-sec">
                    <h2 style="font-size:24px;font-weight:900;">Discord Helper application</h2>
                    <div class="smc-step-bar">
                        <div class="smc-step-pill"><span class="smc-why-num">1</span> Join Discord Server (Required)</div>
                        <div class="smc-step-pill"><span class="smc-why-num">2</span> Sign in with Discord</div>
                        <div class="smc-step-pill"><span class="smc-why-num">3</span> Answer 6 questions &amp; get Email reply</div>
                    </div>

                    <div style="background:${joinedDc ? "#DCFCE7" : "#FEF3C7"};border:2px solid var(--ink);border-radius:14px;padding:14px 18px;margin-bottom:12px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;">
                        <div>
                            <div style="font-weight:900;font-size:14px;">Step 1 (Required): Join the ${esc(CFG.store.name)} Discord Server</div>
                            <label style="display:flex;align-items:center;gap:8px;font-weight:800;font-size:13px;margin-top:6px;cursor:pointer;">
                                <input type="checkbox" id="apply-dc-joined-chk" ${joinedDc ? "checked" : ""} style="width:16px;height:16px;">
                                <span>I have joined the Discord server (${esc(CFG.store.discordUrl)})</span>
                            </label>
                        </div>
                        <a href="${esc(CFG.store.discordUrl)}" target="_blank" rel="noopener" class="smc-btn smc-btn--cyan smc-btn--sm" id="apply-join-dc-btn">
                            <i class="fab fa-discord"></i> ${joinedDc ? "Discord Joined ✓" : "Join Discord Server"}
                        </a>
                    </div>

                    <div style="background:var(--cyan-soft);border:2px solid var(--ink);border-radius:14px;padding:14px 18px;margin-bottom:18px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;opacity:${joinedDc ? "1" : "0.65"};">
                        <span style="font-weight:800;font-size:13.5px;">${signed ? "Signed in with Discord! Complete the application below." : (joinedDc ? "Step 2: Sign in with Discord to unlock the application form." : "Complete Step 1 (join our Discord server) first to unlock Discord Sign-In.")}</span>
                        <button type="button" class="smc-btn ${signed ? "smc-btn--white" : "smc-btn--cyan"} smc-btn--sm" id="toggle-discord-apply" ${joinedDc ? "" : "disabled"}>
                            <i class="fab fa-discord"></i> ${signed ? "Discord Connected ✓" : "Sign in with Discord"}
                        </button>
                    </div>

                    <form id="helper-apply-form">
                        <div class="admin-grid">
                            <div class="form-group"><label>Email Address (for acceptance notification)</label><input type="email" name="email" class="smc-input" required ${signed ? "" : "disabled"} placeholder="you@example.com"></div>
                            <div class="form-group"><label>1. How long have you been on ${esc(CFG.store.name)}?</label><input type="text" name="q1" class="smc-input" required ${signed ? "" : "disabled"} placeholder="e.g. 6 months"></div>
                            <div class="form-group"><label>2. Are you 16 years or older?</label><select name="q2" class="smc-input" ${signed ? "" : "disabled"}><option>Yes</option><option>No</option></select></div>
                            <div class="form-group"><label>3. Discord Tag &amp; Minecraft IGN</label><input type="text" name="q3" class="smc-input" required ${signed ? "" : "disabled"} placeholder="user#0000 / Steve"></div>
                            <div class="form-group"><label>4. Weekly hours available</label><input type="text" name="q4" class="smc-input" required ${signed ? "" : "disabled"} placeholder="e.g. 10-15 hours"></div>
                        </div>
                        <div class="form-group"><label>5. Why do you want to become a Discord Helper?</label><textarea name="q5" class="smc-input" rows="2" required ${signed ? "" : "disabled"} placeholder="Tell us about yourself..."></textarea></div>
                        <div class="form-group"><label>6. How would you handle a heated argument in general chat?</label><textarea name="q6" class="smc-input" rows="2" required ${signed ? "" : "disabled"} placeholder="Explain your approach..."></textarea></div>
                        <button type="submit" class="smc-btn smc-btn--cyan" ${signed ? "" : "disabled"}>Submit Application</button>
                    </form>
                </div>
            </div>
        `;
    }

    // -----------------------------------------------------------------------
    // 7. STAFF PAGE (#/staff)
    // -----------------------------------------------------------------------
    function renderStaffView() {
        const grouped = {};
        DATA.staffTeam.forEach(m => {
            const r = (m.role || "STAFF").toUpperCase();
            if (!grouped[r]) grouped[r] = [];
            grouped[r].push(m);
        });
        const sectionsHtml = Object.entries(grouped).map(([roleName, members]) => `
            <div style="margin-bottom:28px;">
                <h2 style="font-size:22px;font-weight:900;margin-bottom:14px;">${esc(roleName)} (${members.length})</h2>
                <div class="smc-staff-grid">
                    ${members.map(m => `
                        <div class="smc-staff-card">
                            ${m.customSkin
                                ? `<img src="${m.customSkin}" alt="${esc(m.ign)}" class="smc-staff-body-img" data-skin-mode="body" onload="window.__renderSkinSheet(this, 'body')">`
                                : skinBodyImg(m.ign, 130, "smc-staff-body-img")}
                            <div style="font-size:17px;font-weight:900;">${esc(m.ign)}</div>
                            <span class="smc-role-badge" style="background:${esc(m.color || "#00E5FF")};">${esc(m.role)}</span>
                        </div>
                    `).join("")}
                </div>
            </div>
        `).join("");

        return `
            <section class="smc-hero smc-hero--sub">
                <div class="smc-wrap" style="z-index:2;position:relative;">
                    <h1 class="smc-sub-title">JeeraMC Staff</h1>
                    <p class="smc-sub-desc">Meet the JeeraMC team, the people who run the server and help players in game and on Discord.</p>
                    <div class="smc-hero-ctas">
                        <a href="#staff-roster" class="smc-btn smc-btn--cyan">Meet the team</a>
                        <a href="#/apply" class="smc-btn smc-btn--white">Join the team</a>
                    </div>
                </div>
                <div class="smc-cloud-wave"></div>
            </section>
            <div class="smc-wrap smc-section" id="staff-roster">
                ${sectionsHtml}
                <div class="smc-card" style="text-align:center;">
                    <h2 style="font-size:24px;font-weight:900;margin-bottom:6px;">Want to join the team?</h2>
                    <p style="color:var(--ink-muted);font-weight:700;margin-bottom:14px;">Start as a Discord Helper and advance toward Moderator as you help the community.</p>
                    <a href="#/apply" class="smc-btn smc-btn--cyan">Apply now</a>
                </div>
            </div>
        `;
    }

    // -----------------------------------------------------------------------
    // 8. NEWS PAGE (#/news)
    // -----------------------------------------------------------------------
    function renderNewsView() {
        return `
            <section class="smc-hero smc-hero--sub">
                <div class="smc-wrap" style="z-index:2;position:relative;">
                    <h1 class="smc-sub-title">JeeraMC News</h1>
                    <p class="smc-sub-desc">Announcements, updates and events from the JeeraMC Discord. New posts show up here a few minutes after they go live.</p>
                    <div class="smc-hero-ctas">
                        <a href="#news-feed" class="smc-btn smc-btn--cyan">Read the latest</a>
                        <button type="button" class="smc-btn smc-btn--white" id="join-discord-btn"><i class="fab fa-discord"></i> Open our Discord</button>
                    </div>
                </div>
                <div class="smc-cloud-wave"></div>
            </section>
            <div class="smc-wrap smc-section" id="news-feed">
                <div class="smc-news-feed">
                    ${DATA.newsPosts.map(p => `
                        <article class="smc-news-card">
                            <div class="smc-news-meta">
                                <div style="display:flex;align-items:center;gap:10px;">
                                    ${skinImg(p.author, 36, "smc-user-chip-img")}
                                    <div>
                                        <div style="font-weight:900;font-size:15px;">${esc(p.author)}</div>
                                        <div style="font-size:12px;color:var(--ink-muted);font-weight:700;">${esc(p.time)}</div>
                                    </div>
                                </div>
                                <span class="smc-widget-badge" style="margin:0;">${esc(p.tag)}</span>
                            </div>
                            <h3 style="font-size:20px;font-weight:900;margin-bottom:8px;">${esc(p.title)}</h3>
                            <p style="color:var(--ink-muted);font-weight:700;">${esc(p.body)}</p>
                        </article>
                    `).join("")}
                </div>
            </div>
        `;
    }

    // -----------------------------------------------------------------------
    // 9. STORE PAGE (#/store)
    // -----------------------------------------------------------------------
    function renderStoreView() {
        const tab = state.storeTab || "home";
        const feat = DATA.packages.find(p => p.id === "key-hallo-10") || DATA.packages[0];
        const count = cartCount();
        let content = "";

        if (tab === "home") {
            content = `
                <div class="smc-card" style="margin-bottom:24px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:14px;">
                    <div>
                        <span class="smc-widget-badge">Welcome!</span>
                        <h2 style="font-size:24px;font-weight:900;margin-bottom:4px;">Welcome to the official ${esc(CFG.store.name)} store!</h2>
                        <p style="color:var(--ink-muted);font-weight:700;">Checkout is handled securely, and your items are delivered to your account in-game.</p>
                    </div>
                    <form id="store-gc-form" style="display:flex;gap:8px;flex-wrap:wrap;">
                        <input type="text" class="smc-input" id="store-gc-inp" placeholder="Gift card # (12345678)" style="width:200px;">
                        <button type="submit" class="smc-btn smc-btn--cyan smc-btn--sm">Check Balance</button>
                    </form>
                </div>

                <div class="smc-cat-showcase">
                    ${DATA.categories.map((c, idx) => {
                        const cls = c.id === "stars" ? "smc-show-card--stars" : (c.id === "ranks" ? "smc-show-card--ranks" : (idx % 2 === 0 ? "smc-show-card--keys" : "smc-show-card--stars"));
                        const firstPkg = DATA.packages.find(p => p.categoryId === c.id);
                        const imgSrc = firstPkg ? firstPkg.image : (c.id === "ranks" ? "assets/rank4.png" : "assets/keys-multi.png");
                        return `<div class="smc-show-card ${cls}">
                            <img src="${imgSrc}" alt="${esc(c.name)}">
                            <div><h3 style="font-size:24px;font-weight:900;text-shadow:0 2px 0 var(--ink);">${esc(c.name)}</h3><p style="font-size:13.5px;font-weight:700;max-width:70%;">${esc(c.desc || "Explore packages in " + c.name + ".")}</p></div>
                            <button type="button" class="smc-btn smc-btn--white smc-btn--sm" data-store-tab="${esc(c.id)}" style="align-self:flex-start;">Browse ${esc(c.name)} &rarr;</button>
                        </div>`;
                    }).join("")}
                </div>
            `;
        } else {
            const cat = DATA.categories.find(c => c.id === tab) || DATA.categories[0];
            const pkgs = DATA.packages.filter(p => p.categoryId === cat.id);
            const gridCls = (tab === "ranks") ? "smc-pkg-grid" : "smc-pkg-grid smc-pkg-grid--3";
            content = `
                <div class="smc-card" style="margin-bottom:22px;"><h2 style="font-size:24px;font-weight:900;">${esc(cat.name)}</h2><p style="color:var(--ink-muted);font-weight:700;">${esc(cat.desc || "")}</p></div>
                ${pkgs.length === 0 ? `<div class="smc-card" style="text-align:center;padding:32px;"><p style="font-weight:800;color:var(--ink-muted);">No packages in <strong>${esc(cat.name)}</strong> yet. Add packages to this section from the Admin Panel.</p></div>` : `<div class="${gridCls}">
                    ${pkgs.map(pkg => {
                        const inCart = state.cart.some(i => i.id === pkg.id);
                        return `
                            <div class="smc-pkg-card">
                                <div class="smc-pkg-art-zone">${pkg.badge ? `<span class="smc-tag-pill smc-tag-pill--cyan" style="position:absolute;top:10px;right:8px;">${esc(pkg.badge)}</span>` : ""}<img src="${pkg.image}" alt="${esc(pkg.name)}" data-open-pkg="${pkg.id}"></div>
                                <div class="smc-pkg-body">
                                    <div class="smc-pkg-name">${esc(pkg.name)}</div>
                                    <div class="smc-pkg-price">${pkg.originalPrice ? `<span style="font-size:13px;color:var(--ink-muted);text-decoration:line-through;margin-right:6px;">${fmtPrice(pkg.originalPrice)}</span>` : ""}${fmtPrice(pkg.price)}</div>
                                    <a href="javascript:void(0);" class="smc-inline-link" data-open-pkg="${pkg.id}" style="margin-bottom:12px;text-decoration:underline;">See details</a>
                                    ${inCart ? `<button type="button" class="smc-btn smc-btn--danger smc-btn--sm" data-rem-pkg="${pkg.id}" style="width:100%;margin-top:auto;">Remove</button>` : `<button type="button" class="smc-btn smc-btn--cyan smc-btn--sm" data-add-pkg="${pkg.id}" style="width:100%;margin-top:auto;">Add to basket</button>`}
                                </div>
                            </div>
                        `;
                    }).join("")}
                </div>`}
                ${tab === "ranks" ? `
                    <h3 style="font-size:24px;font-weight:900;text-align:center;margin-bottom:18px;">Compare the ranks</h3>
                    <div class="smc-compare-grid">
                        ${pkgs.map((pkg, idx) => `
                            <div class="smc-compare-col ${idx === pkgs.length - 1 ? "ultimate" : ""}">
                                <div style="display:flex;align-items:center;justify-content:space-between;"><strong style="font-size:18px;">${esc(pkg.name)}</strong><strong style="color:var(--link-blue);">${fmtPrice(pkg.price)}</strong></div>
                                <ul class="smc-perk-ul">${(pkg.perks || []).map(pk => `<li><i class="mdi mdi-cloud-check"></i> ${esc(pk)}</li>`).join("")}</ul>
                            </div>
                        `).join("")}
                    </div>
                ` : ""}
            `;
        }

        return `
            <section class="smc-hero smc-hero--sub">
                <div class="smc-wrap" style="z-index:2;position:relative;">
                    <h1 class="smc-sub-title">${esc(CFG.store.name)} Store</h1>
                    <p class="smc-sub-desc">Ranks, Stars, crate keys, and custom bundles for ${esc(CFG.store.name)}. Your items are delivered to your account in game.</p>
                </div>
                <div class="smc-cloud-wave"></div>
            </section>
            <div class="smc-wrap" style="padding-bottom:54px;">
                <div class="smc-store-subnav">
                    <div class="smc-store-tabs">
                        <button type="button" class="smc-store-tab" id="store-login-btn">
                            ${state.ign ? `${skinImg(state.ign, 24, "smc-user-chip-img")} <span>${esc(state.ign)}${state.isAdminAuthenticated ? " (Admin)" : ""}</span>` : `<i class="mdi mdi-account-circle"></i> <span>Set username</span>`}
                        </button>
                        <button type="button" class="smc-store-tab ${tab === "home" ? "active" : ""}" data-store-tab="home">Home</button>
                        ${DATA.categories.map(c => `<button type="button" class="smc-store-tab ${tab === c.id ? "active" : ""}" data-store-tab="${esc(c.id)}">${esc(c.name)}</button>`).join("")}
                    </div>
                    <button type="button" class="smc-btn smc-btn--cyan smc-btn--sm" id="store-open-cart"><i class="mdi mdi-basket"></i> Basket (${count}) &middot; ${fmtPrice(cartTotalUsd())}</button>
                </div>
                ${content}
            </div>
        `;
    }

    function renderCheckoutView() {
        if (!state.ign) setTimeout(() => openAuthModal("Please log in with your username and password to checkout."), 30);
        const total = cartTotalUsd();
        return `
            <section class="smc-hero smc-hero--sub"><div class="smc-wrap"><h1 class="smc-sub-title">Checkout</h1></div><div class="smc-cloud-wave"></div></section>
            <div class="smc-wrap" style="max-width:780px;padding:24px 20px 54px;">
                ${state.cart.length === 0 ? `<div class="smc-card" style="text-align:center;"><p style="font-weight:800;margin-bottom:14px;">Your basket is empty.</p><a href="#/store" class="smc-btn smc-btn--cyan">Back to Store</a></div>` : `
                <div class="smc-card" style="margin-bottom:20px;">
                    <h3 style="font-weight:900;margin-bottom:12px;">Order Summary (${esc(state.ign || "Guest")})</h3>
                    ${state.cart.map(i => `<div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1.5px dashed #CBE4F8;font-weight:800;"><span>${i.quantity}x ${esc(i.name)}</span><span>${fmtPrice(i.price * i.quantity)}</span></div>`).join("")}
                    <form id="checkout-cpn-form" style="display:flex;gap:8px;margin-top:14px;">
                        <input type="text" class="smc-input" id="checkout-cpn-inp" placeholder="Coupon code (try JEERA10, JMC20, SAVE50)">
                        <button type="submit" class="smc-btn smc-btn--cyan smc-btn--sm">Apply Coupon</button>
                    </form>
                    <form id="checkout-gc-form" style="display:flex;gap:8px;margin-top:10px;">
                        <input type="text" class="smc-input" id="checkout-gc-inp" placeholder="Gift card number (one-time use per player)">
                        <button type="submit" class="smc-btn smc-btn--white smc-btn--sm">Redeem Card</button>
                    </form>
                    ${state.coupons.length || state.appliedGiftcard ? `<div style="margin-top:10px;font-size:12.5px;font-weight:800;color:var(--emerald);">
                        ${state.coupons.map(c => `Coupon applied: ${esc(c.code)} (${esc(c.description)})`).join(" · ")}
                        ${state.appliedGiftcard ? ` · Gift Card #${esc(state.appliedGiftcard.card_number)} (${fmtPrice(state.appliedGiftcard.remaining_balance)})` : ""}
                    </div>` : ""}
                    <div style="margin-top:16px;display:flex;justify-content:space-between;font-size:20px;font-weight:900;"><span>Total</span><span style="color:var(--link-blue);">${fmtPrice(total)}</span></div>
                </div>
                <div class="smc-card">
                    <h3 style="font-weight:900;margin-bottom:12px;">Billing Details</h3>
                    <form id="checkout-fin-form">
                        <div class="admin-grid">
                            <div class="form-group"><label>Full Name</label><input type="text" class="smc-input" name="name" required placeholder="Alex Mercer"></div>
                            <div class="form-group"><label>Email</label><input type="email" class="smc-input" name="email" required placeholder="player@example.com"></div>
                        </div>
                        <button type="submit" class="smc-btn smc-btn--cyan" style="width:100%;margin-top:8px;">Complete Purchase (${fmtPrice(total)}) &rarr;</button>
                    </form>
                </div>`}
            </div>
        `;
    }

    function renderCompleteView() {
        const o = state.lastOrder;
        return `
            <section class="smc-hero smc-hero--sub"><div class="smc-wrap"><h1 class="smc-sub-title">Thank You!</h1></div><div class="smc-cloud-wave"></div></section>
            <div class="smc-wrap" style="max-width:620px;padding:24px 20px 60px;">
                <div class="smc-card" style="text-align:center;">
                    <i class="mdi mdi-check-decagram" style="font-size:64px;color:var(--emerald);"></i>
                    <h2 style="font-weight:900;margin:8px 0;">Order Complete!</h2>
                    <p style="font-weight:700;color:var(--ink-muted);margin-bottom:18px;">${o ? `Transaction <strong>${esc(o.txn)}</strong> (${esc(o.currency)} ${Number(o.price).toFixed(2)}) for <strong>${esc(o.ign)}</strong>.` : "Your items will arrive in-game within 1–5 minutes."}</p>
                    <a href="#/store" class="smc-btn smc-btn--cyan">Return to Store</a>
                </div>
            </div>
        `;
    }


    function renderCustomPageView(slug) {
        const pg = (DATA.customPages || []).find(p => p.slug === slug);
        if (!pg) {
            return `
                <section class="smc-hero smc-hero--sub"><div class="smc-wrap"><h1 class="smc-sub-title">Page Not Found</h1></div><div class="smc-cloud-wave"></div></section>
                <div class="smc-wrap smc-section" style="text-align:center;"><a href="#/home" class="smc-btn smc-btn--cyan">Return Home</a></div>
            `;
        }
        const paragraphs = String(pg.content || "").split(/\n\n+/).map(para =>
            `<p style="font-weight:700;color:var(--ink-muted);margin-bottom:14px;white-space:pre-line;">${esc(para.trim())}</p>`
        ).join("");
        return `
            <section class="smc-hero smc-hero--sub">
                <div class="smc-wrap" style="z-index:2;position:relative;">
                    <h1 class="smc-sub-title">${esc(pg.title)}</h1>
                    ${pg.subtitle ? `<p class="smc-sub-desc">${esc(pg.subtitle)}</p>` : ""}
                </div>
                <div class="smc-cloud-wave"></div>
            </section>
            <div class="smc-wrap smc-section" style="max-width:860px;">
                <div class="smc-card">
                    ${paragraphs || "<p>No content added yet.</p>"}
                    <div style="margin-top:20px;"><a href="#/home" class="smc-btn smc-btn--white smc-btn--sm">&larr; Back to Home</a></div>
                </div>
            </div>
        `;
    }

    // -----------------------------------------------------------------------
    // 10. PROTECTED ADMIN PANEL (#/admin)
    // -----------------------------------------------------------------------
    function renderAdminView() {
        if (!state.isAdminAuthenticated) {
            setTimeout(() => openAuthModal("Admin login required. Enter the exact admin username and password."), 30);
            return `
                <section class="smc-hero smc-hero--sub"><div class="smc-wrap"><h1 class="smc-sub-title">Admin Access Locked</h1></div><div class="smc-cloud-wave"></div></section>
                <div class="smc-wrap" style="max-width:480px;padding:24px 20px 60px;">
                    <div class="smc-card" style="text-align:center;">
                        <p style="font-weight:800;margin-bottom:16px;">Sign in through the login modal with the exact admin username and password.</p>
                        <button type="button" class="smc-btn smc-btn--cyan" id="reopen-admin-auth">Open Login</button>
                    </div>
                </div>
            `;
        }

        const tab = state.adminTab || "overview";
        const totalRev = state.orders.filter(o => o.payment_status !== "Refunded").reduce((s, o) => s + Number(o.price || 0), 0);
        const tc = CFG.store.themeColors || { skyTop: "#3DA6EC", cyan: "#00E5FF", pageBg: "#EDF7FF", ink: "#0B1B32" };
        let body = "";

        if (tab === "overview") {
            body = `
                <div class="admin-kpi-grid">
                    <div class="admin-kpi"><div class="admin-kpi-lbl">Total Revenue</div><div class="admin-kpi-val" style="color:var(--link-blue);">₹${totalRev.toFixed(2)}</div></div>
                    <div class="admin-kpi"><div class="admin-kpi-lbl">Orders</div><div class="admin-kpi-val">${state.orders.length}</div></div>
                    <div class="admin-kpi"><div class="admin-kpi-lbl">Packages</div><div class="admin-kpi-val">${DATA.packages.length}</div></div>
                    <div class="admin-kpi"><div class="admin-kpi-lbl">Registered Members</div><div class="admin-kpi-val">${Object.keys(state.registeredUsers).length}</div></div>
                </div>
                <div class="admin-box">
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px;">
                        <h3 style="margin:0;">Recent Orders</h3>
                        ${state.orders.length ? `<button type="button" class="smc-btn smc-btn--danger smc-btn--sm" id="adm-clear-orders">Clear Overview Data</button>` : ""}
                    </div>
                    ${state.orders.length === 0
                        ? `<p style="font-size:13px;font-weight:700;color:var(--ink-muted);margin:0;">No orders yet.</p>`
                        : `<table class="admin-table">
                            <thead><tr><th>TXN</th><th>Player</th><th>Date</th><th>Amount</th><th>Status</th></tr></thead>
                            <tbody>${state.orders.slice(0, 6).map(o => `<tr><td><code>${esc(o.txn)}</code></td><td>${esc(o.ign)}</td><td>${esc(o.order_date)}</td><td>₹${Number(o.price).toFixed(2)}</td><td>${esc(o.payment_status)}</td></tr>`).join("")}</tbody>
                        </table>`}
                </div>
            `;
        } else if (tab === "theme") {
            body = `
                <div class="admin-box">
                    <h3>Upload Custom Logos &amp; Artwork</h3>
                    <div class="admin-grid">
                        <div class="form-group">
                            <label>Site / Hero Logo (PNG/SVG/JPG)</label>
                            <input type="file" id="adm-logo-upload" accept="image/*" class="smc-input" style="padding:6px;margin-bottom:6px;">
                            ${CFG.store.customLogo ? `<div style="display:flex;align-items:center;gap:10px;"><img src="${CFG.store.customLogo}" style="height:36px;border-radius:6px;border:1.5px solid var(--ink);"><button type="button" class="smc-btn smc-btn--danger smc-btn--sm" id="adm-clear-logo" style="padding:4px 10px;">Reset Logo</button></div>` : `<span style="font-size:12px;color:var(--ink-muted);font-weight:700;">Using default badge (${esc(CFG.store.shortLogo)})</span>`}
                        </div>
                        <div class="form-group">
                            <label>Spawn / Map Showcase Banner</label>
                            <input type="file" id="adm-banner-upload" accept="image/*" class="smc-input" style="padding:6px;margin-bottom:6px;">
                            ${CFG.store.customBanner ? `<button type="button" class="smc-btn smc-btn--danger smc-btn--sm" id="adm-clear-banner" style="padding:4px 10px;">Reset Banner</button>` : `<span style="font-size:12px;color:var(--ink-muted);font-weight:700;">Using default spawn castle artwork</span>`}
                        </div>
                    </div>
                </div>
                <form id="adm-theme-form" class="admin-box">
                    <h3>Theme Colors &amp; Server Branding</h3>
                    <div class="admin-grid">
                        <div class="form-group"><label>Hero Sky Blue</label><input type="color" name="skyTop" value="${esc(tc.skyTop)}" style="width:100%;height:38px;"></div>
                        <div class="form-group"><label>Primary Cyan CTA</label><input type="color" name="cyan" value="${esc(tc.cyan)}" style="width:100%;height:38px;"></div>
                        <div class="form-group"><label>Page Background</label><input type="color" name="pageBg" value="${esc(tc.pageBg)}" style="width:100%;height:38px;"></div>
                        <div class="form-group"><label>Ink Outline</label><input type="color" name="ink" value="${esc(tc.ink)}" style="width:100%;height:38px;"></div>
                        <div class="form-group"><label>Server / Brand Name</label><input type="text" class="smc-input" name="name" value="${esc(CFG.store.name)}"></div>
                        <div class="form-group"><label>Short Emblem Text</label><input type="text" class="smc-input" name="shortLogo" value="${esc(CFG.store.shortLogo)}"></div>
                        <div class="form-group"><label>Java IP</label><input type="text" class="smc-input" name="javaIp" value="${esc(CFG.store.javaIp)}"></div>
                        <div class="form-group"><label>Bedrock Port</label><input type="text" class="smc-input" name="bedrockPort" value="${esc(CFG.store.bedrockPort)}"></div>
                        <div class="form-group"><label>Discord Invite URL</label><input type="text" class="smc-input" name="discordUrl" value="${esc(CFG.store.discordUrl)}"></div>
                        <div class="form-group"><label>Support Email</label><input type="text" class="smc-input" name="email" value="${esc(CFG.store.supportEmail)}"></div>
                    </div>
                    <div class="admin-grid">
                        <div class="form-group"><label>About Us Heading (Line 1)</label><input type="text" class="smc-input" name="aboutTitleTop" value="${esc(CFG.store.aboutTitleTop || "JEERA")}"></div>
                        <div class="form-group"><label>About Us Accent (Line 2)</label><input type="text" class="smc-input" name="aboutTitleAccent" value="${esc(CFG.store.aboutTitleAccent || "MC")}"></div>
                    </div>
                    <div class="form-group"><label>About Us Description</label><textarea class="smc-textarea" name="aboutDesc" rows="2">${esc(CFG.store.aboutDesc || `Welcome to ${CFG.store.name}—a cozy, feature-packed Java & Bedrock crossplay survival network built around community events, custom RPG progression, player-run towns, and zero pay-to-win nonsense.`)}</textarea></div>
                    <div class="form-group"><label>Footer Tagline</label><input type="text" class="smc-input" name="footerTagline" value="${esc(CFG.store.footerTagline || "")}"></div>
                    <div class="form-group"><label>Copyright Notice</label><input type="text" class="smc-input" name="copyrightText" value="${esc(CFG.store.copyrightText || "")}"></div>
                    <h4 style="font-size:14px;font-weight:900;margin:14px 0 8px;">Front Page Redirect Card (Above Community Discord)</h4>
                    <div class="admin-grid">
                        <div class="form-group"><label>Redirect Badge</label><input type="text" class="smc-input" name="redirBadge" value="${esc((CFG.store.heroRedirect && CFG.store.heroRedirect.badge) || "Quick Redirect")}"></div>
                        <div class="form-group"><label>Redirect Title</label><input type="text" class="smc-input" name="redirTitle" value="${esc((CFG.store.heroRedirect && CFG.store.heroRedirect.title) || (CFG.store.name + " Store"))}"></div>
                        <div class="form-group"><label>Redirect Subtitle</label><input type="text" class="smc-input" name="redirSub" value="${esc((CFG.store.heroRedirect && CFG.store.heroRedirect.subtitle) || "Ranks, Stars & Crates →")}"></div>
                        <div class="form-group"><label>Redirect Target URL or Page</label><input type="text" class="smc-input" name="redirUrl" value="${esc((CFG.store.heroRedirect && CFG.store.heroRedirect.url) || "#/store")}" placeholder="#/store or https://..."></div>
                    </div>
                    <button type="submit" class="smc-btn smc-btn--cyan smc-btn--sm" style="margin-top:8px;">Save &amp; Apply Live</button>
                </form>
                <div class="admin-grid" style="margin-top:16px;">
                    <form id="adm-why-form" class="admin-box">
                        <h3>Add "Why Us" Card</h3>
                        <div class="form-group"><label>Title</label><input type="text" class="smc-input" name="title" required placeholder="Custom Enchants"></div>
                        <div class="form-group"><label>Command Pill</label><input type="text" class="smc-input" name="cmd" required placeholder="/enchants"></div>
                        <div class="form-group"><label>Description</label><textarea class="smc-textarea" name="desc" required rows="2" placeholder="Short description..."></textarea></div>
                        <button type="submit" class="smc-btn smc-btn--cyan smc-btn--sm">Add Card</button>
                    </form>
                    <div class="admin-box">
                        <h3>Why Us Cards (${DATA.whyUsFeatures.length})</h3>
                        <table class="admin-table"><tbody>${DATA.whyUsFeatures.map((f, i) => `<tr><td><strong>${esc(f.title)}</strong><div style="font-size:11px;color:var(--ink-muted);">${esc(f.cmd)}</div></td><td><button type="button" class="smc-btn smc-btn--danger smc-btn--sm" data-adm-del-why="${i}">Del</button></td></tr>`).join("")}</tbody></table>
                    </div>
                </div>
            `;
        } else if (tab === "pages") {
            body = `
                <form id="adm-page-form" class="admin-box">
                    <h3>Create New Sub-Page</h3>
                    <div class="admin-grid">
                        <div class="form-group"><label>Page Title</label><input type="text" class="smc-input" name="title" required placeholder="e.g. Tournaments"></div>
                        <div class="form-group"><label>URL Slug (optional)</label><input type="text" class="smc-input" name="slug" placeholder="e.g. tournaments"></div>
                        <div class="form-group"><label>Hero Subtitle</label><input type="text" class="smc-input" name="subtitle" placeholder="Short tagline shown in the sky banner"></div>
                    </div>
                    <div class="form-group"><label>Page Content (blank lines create new paragraphs)</label><textarea class="smc-input" name="content" rows="4" required placeholder="Write the full content of your new sub-page..."></textarea></div>
                    <div style="display:flex;gap:18px;margin-bottom:12px;flex-wrap:wrap;font-size:13px;font-weight:800;">
                        <label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;"><input type="checkbox" name="showInNav" checked> Add link to Top Navbar</label>
                        <label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;"><input type="checkbox" name="showInFooter" checked> Add link to Footer Explore</label>
                    </div>
                    <button type="submit" class="smc-btn smc-btn--cyan smc-btn--sm">Create Sub-Page</button>
                </form>
                <div class="admin-box">
                    <h3>Custom Sub-Pages (${(DATA.customPages || []).length})</h3>
                    <table class="admin-table">
                        <thead><tr><th>Title</th><th>Route</th><th>Navbar</th><th>Actions</th></tr></thead>
                        <tbody>${(DATA.customPages || []).map((pg, i) => `
                            <tr>
                                <td><strong>${esc(pg.title)}</strong></td>
                                <td><code>#/page/${esc(pg.slug)}</code></td>
                                <td>${pg.showInNav ? "Visible" : "Hidden"}</td>
                                <td style="display:flex;gap:6px;">
                                    <a href="#/page/${esc(pg.slug)}" class="smc-btn smc-btn--white smc-btn--sm" style="padding:4px 10px;">Open</a>
                                    <button type="button" class="smc-btn smc-btn--danger smc-btn--sm" data-adm-del-page="${i}" style="padding:4px 10px;">Delete</button>
                                </td>
                            </tr>
                        `).join("")}</tbody>
                    </table>
                </div>
            `;
        } else if (tab === "packages") {
            const ep = state.editingPkgId ? DATA.packages.find(p => p.id === state.editingPkgId) : null;
            body = `
                <div class="admin-box">
                    <h3>Store Sections / Categories (${DATA.categories.length})</h3>
                    <p style="font-size:12.5px;color:var(--ink-muted);font-weight:700;margin-bottom:12px;">Create your own store sections (e.g. Crates, Pets, Cosmetics, Boosters). New sections appear automatically in the Store tabs and in the Package section dropdown below.</p>
                    <form id="adm-cat-form" style="margin-bottom:14px;">
                        <div class="admin-grid">
                            <div class="form-group"><label>New Section Name</label><input type="text" class="smc-input" name="name" required placeholder="e.g. Crates, Pets, Cosmetics"></div>
                            <div class="form-group"><label>Section Description (Optional)</label><input type="text" class="smc-input" name="desc" placeholder="Short subtitle shown on this store section..."></div>
                        </div>
                        <button type="submit" class="smc-btn smc-btn--cyan smc-btn--sm"><i class="mdi mdi-folder-plus"></i> Add Store Section</button>
                    </form>
                    <table class="admin-table">
                        <thead><tr><th>Section Name</th><th>ID</th><th>Packages</th><th>Action</th></tr></thead>
                        <tbody>${DATA.categories.map((c, idx) => {
                            const cnt = DATA.packages.filter(p => p.categoryId === c.id).length;
                            return `<tr>
                                <td><strong>${esc(c.name)}</strong></td>
                                <td><code>${esc(c.id)}</code></td>
                                <td>${cnt}</td>
                                <td>${DATA.categories.length > 1 ? `<button type="button" class="smc-btn smc-btn--danger smc-btn--sm" data-adm-del-cat="${esc(c.id)}">Delete</button>` : `<span style="font-size:11px;color:var(--ink-muted);font-weight:800;">Default</span>`}</td>
                            </tr>`;
                        }).join("")}</tbody>
                    </table>
                </div>
                <form id="adm-pkg-form" class="admin-box">
                    <h3><span>${ep ? "Edit Package: " + esc(ep.name) : "Create Package"}</span> ${ep ? `<button type="button" class="smc-btn smc-btn--white smc-btn--sm" id="adm-cancel-edit">Cancel</button>` : ""}</h3>
                    <input type="hidden" name="id" value="${ep ? esc(ep.id) : ""}">
                    <div class="admin-grid">
                        <div class="form-group"><label>Package Name</label><input type="text" class="smc-input" name="name" required value="${ep ? esc(ep.name) : ""}" placeholder="e.g. Mythic Crate Bundle"></div>
                        <div class="form-group"><label>Category</label><select class="smc-input" name="categoryId">${DATA.categories.map(c => `<option value="${esc(c.id)}" ${ep && ep.categoryId === c.id ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select></div>
                        <div class="form-group"><label>Price (₹)</label><input type="number" step="0.01" class="smc-input" name="price" required value="${ep ? ep.price : "9.99"}"></div>
                        <div class="form-group"><label>Default Preset Icon</label><select class="smc-input" name="image">
                            <option value="assets/rank1.png">Rank 1 (Elite)</option>
                            <option value="assets/rank2.png">Rank 2 (Titanium)</option>
                            <option value="assets/rank3.png">Rank 3 (Legend)</option>
                            <option value="assets/rank4.png">Rank 4 (Ultimate)</option>
                            <option value="assets/key.png">Single Key</option>
                            <option value="assets/keys-double.png">Double Keys</option>
                            <option value="assets/keys-multi.png">Multi Keys</option>
                        </select></div>
                    </div>
                    <div class="admin-grid">
                        <div class="form-group">
                            <label>Upload Package Card Image (PNG/JPG)</label>
                            <input type="file" id="adm-pkg-img-file" accept="image/*" class="smc-input" style="padding:6px;">
                        </div>
                        <div class="form-group">
                            <label>Description Image Upload (Shown in Details)</label>
                            <input type="file" id="adm-pkg-desc-img-file" accept="image/*" class="smc-input" style="padding:6px;">
                        </div>
                        <div class="form-group">
                            <label>Description Video Upload (MP4/WebM)</label>
                            <input type="file" id="adm-pkg-desc-vid-file" accept="video/*" class="smc-input" style="padding:6px;">
                        </div>
                        <div class="form-group">
                            <label>Or Video URL (YouTube / Direct MP4)</label>
                            <input type="text" class="smc-input" name="descVideoUrl" value="${ep && ep.descVideo && !ep.descVideo.startsWith("data:") ? esc(ep.descVideo) : ""}" placeholder="https://youtube.com/watch?v=... or .mp4">
                        </div>
                    </div>
                    <div class="form-group"><label>Description Text</label><textarea class="smc-input" name="desc" rows="3" placeholder="Write package perks and details...">${ep ? esc(ep.desc || "") : ""}</textarea></div>
                    <button type="submit" class="smc-btn smc-btn--cyan smc-btn--sm">${ep ? "Update Package" : "Create Package"}</button>
                </form>
                <div class="admin-box">
                    <h3>All Packages (${DATA.packages.length})</h3>
                    <table class="admin-table">
                        <thead><tr><th>Package</th><th>Category</th><th>Price</th><th>Media</th><th>Actions</th></tr></thead>
                        <tbody>${DATA.packages.map(p => `
                            <tr>
                                <td style="display:flex;align-items:center;gap:8px;"><img src="${p.image}" style="width:28px;height:28px;object-fit:contain;"> ${esc(p.name)}</td>
                                <td><code>${esc(p.categoryId)}</code></td>
                                <td>₹${Number(p.price).toFixed(2)}</td>
                                <td style="font-size:11px;">${p.descImage ? "🖼️ Img " : ""}${p.descVideo ? "🎬 Video" : (!p.descImage ? "—" : "")}</td>
                                <td><button type="button" class="smc-btn smc-btn--white smc-btn--sm" data-adm-edit="${esc(p.id)}">Edit</button> <button type="button" class="smc-btn smc-btn--danger smc-btn--sm" data-adm-del-pkg="${esc(p.id)}">Del</button></td>
                            </tr>
                        `).join("")}</tbody>
                    </table>
                </div>
            `;
        } else if (tab === "coupons") {
            body = `
                <div class="admin-grid">
                    <div class="admin-box">
                        <h3>Coupons</h3>
                        <form id="adm-cpn-form" style="margin-bottom:12px;">
                            <div class="form-group"><label>Code</label><input type="text" class="smc-input" name="code" required placeholder="SUMMER25"></div>
                            <div class="form-group"><label>Percent Off (%)</label><input type="number" class="smc-input" name="val" required value="15"></div>
                            <button type="submit" class="smc-btn smc-btn--cyan smc-btn--sm">Add Coupon</button>
                        </form>
                        <table class="admin-table"><tbody>${Object.values(DATA.coupons).map(c => `<tr><td><code>${esc(c.code)}</code></td><td>${esc(c.description)}</td><td><button type="button" class="smc-btn smc-btn--danger smc-btn--sm" data-adm-del-cpn="${esc(c.code)}">Del</button></td></tr>`).join("")}</tbody></table>
                    </div>
                    <div class="admin-box">
                        <h3>Gift Cards</h3>
                        <form id="adm-gc-form" style="margin-bottom:12px;">
                            <div class="form-group"><label>Card #</label><input type="text" class="smc-input" name="num" required placeholder="55551234"></div>
                            <div class="form-group"><label>Balance (₹)</label><input type="number" step="0.01" class="smc-input" name="bal" required value="25"></div>
                            <button type="submit" class="smc-btn smc-btn--cyan smc-btn--sm">Issue Card</button>
                        </form>
                        <table class="admin-table"><tbody>${Object.values(DATA.giftcards).map(g => `<tr><td><code>${esc(g.card_number)}</code></td><td>₹${Number(g.remaining_balance).toFixed(2)}</td><td><button type="button" class="smc-btn smc-btn--danger smc-btn--sm" data-adm-del-gc="${esc(g.card_number)}">Del</button></td></tr>`).join("")}</tbody></table>
                    </div>
                </div>
            `;
        } else if (tab === "wiki") {
            body = `
                <div class="admin-grid">
                    <form id="adm-wiki-cmd-form" class="admin-box">
                        <h3>Add Wiki Command</h3>
                        <div class="form-group"><label>Category</label><input type="text" class="smc-input" name="cat" required placeholder="General / Claims / Economy"></div>
                        <div class="form-group"><label>Command</label><input type="text" class="smc-input" name="cmd" required placeholder="/warp hub"></div>
                        <div class="form-group"><label>Description</label><input type="text" class="smc-input" name="desc" required placeholder="What does this command do?"></div>
                        <button type="submit" class="smc-btn smc-btn--cyan smc-btn--sm">Add Command</button>
                    </form>
                    <form id="adm-wiki-gm-form" class="admin-box">
                        <h3>Add Wiki Gamemode Topic</h3>
                        <div class="form-group"><label>Topic Title</label><input type="text" class="smc-input" name="title" required placeholder="e.g. Cosmetics"></div>
                        <div class="form-group"><label>Description</label><textarea class="smc-input" name="desc" rows="3" required placeholder="Explain this system..."></textarea></div>
                        <button type="submit" class="smc-btn smc-btn--cyan smc-btn--sm">Add Topic</button>
                    </form>
                </div>
                <div class="admin-box">
                    <h3>Wiki Commands (${DATA.wikiCommands.length})</h3>
                    <table class="admin-table">
                        <thead><tr><th>Category</th><th>Command</th><th>Description</th><th></th></tr></thead>
                        <tbody>${DATA.wikiCommands.map((c, i) => `<tr><td>${esc(c.cat)}</td><td><code>${esc(c.cmd)}</code></td><td>${esc(c.desc)}</td><td><button type="button" class="smc-btn smc-btn--danger smc-btn--sm" data-adm-del-wcmd="${i}">Del</button></td></tr>`).join("")}</tbody>
                    </table>
                </div>
                <div class="admin-box">
                    <h3>Wiki Gamemodes (${DATA.wikiGamemodes.length})</h3>
                    <table class="admin-table">
                        <thead><tr><th>#</th><th>Title</th><th>Description</th><th></th></tr></thead>
                        <tbody>${DATA.wikiGamemodes.map((g, i) => `<tr><td>${esc(g.num)}</td><td>${esc(g.title)}</td><td>${esc(g.desc)}</td><td><button type="button" class="smc-btn smc-btn--danger smc-btn--sm" data-adm-del-wgm="${i}">Del</button></td></tr>`).join("")}</tbody>
                    </table>
                </div>
            `;
        } else if (tab === "rules") {
            body = `
                <form id="adm-rule-form" class="admin-box">
                    <h3>Add New Server Rule</h3>
                    <div class="admin-grid">
                        <div class="form-group"><label>Rule Title</label><input type="text" class="smc-input" name="title" required placeholder="e.g. Keep builds family-friendly"></div>
                        <div class="form-group"><label>Rule Details (separate bullets with |)</label><input type="text" class="smc-input" name="bullets" required placeholder="Detail 1 | Detail 2"></div>
                    </div>
                    <button type="submit" class="smc-btn smc-btn--cyan smc-btn--sm">Add Rule</button>
                </form>
                <div class="admin-box">
                    <h3>All Server Rules (${DATA.rulesList.length})</h3>
                    <table class="admin-table">
                        <thead><tr><th>#</th><th>Title</th><th>Bullets</th><th></th></tr></thead>
                        <tbody>${DATA.rulesList.map((r, i) => `<tr><td>${esc(r.num)}</td><td>${esc(r.title)}</td><td>${esc(r.bullets.join(" • "))}</td><td><button type="button" class="smc-btn smc-btn--danger smc-btn--sm" data-adm-del-rule="${i}">Del</button></td></tr>`).join("")}</tbody>
                    </table>
                </div>
            `;
        } else if (tab === "vote") {
            body = `
                <div class="admin-grid">
                    <form id="adm-vsite-form" class="admin-box">
                        <h3>Add Vote Site</h3>
                        <div class="form-group"><label>Site Name</label><input type="text" class="smc-input" name="name" required placeholder="e.g. Planet Minecraft"></div>
                        <div class="form-group"><label>Domain</label><input type="text" class="smc-input" name="domain" required placeholder="planetminecraft.com"></div>
                        <button type="submit" class="smc-btn smc-btn--cyan smc-btn--sm">Add Vote Site</button>
                    </form>
                    <form id="adm-vrew-form" class="admin-box">
                        <h3>Add Vote Shop Reward</h3>
                        <div class="form-group"><label>Reward Name</label><input type="text" class="smc-input" name="name" required placeholder="e.g. 5x Claim Blocks"></div>
                        <div class="form-group"><label>Point Cost</label><input type="text" class="smc-input" name="pts" required placeholder="e.g. 3 pts"></div>
                        <button type="submit" class="smc-btn smc-btn--cyan smc-btn--sm">Add Reward</button>
                    </form>
                </div>
                <div class="admin-grid">
                    <div class="admin-box">
                        <h3>Vote Sites (${DATA.voteSites.length})</h3>
                        <table class="admin-table"><tbody>${DATA.voteSites.map((v, i) => `<tr><td>${esc(v.num)}</td><td>${esc(v.name)}</td><td>${esc(v.domain)}</td><td><button type="button" class="smc-btn smc-btn--danger smc-btn--sm" data-adm-del-vsite="${i}">Del</button></td></tr>`).join("")}</tbody></table>
                    </div>
                    <div class="admin-box">
                        <h3>Vote Shop Rewards (${DATA.voteRewards.length})</h3>
                        <table class="admin-table"><tbody>${DATA.voteRewards.map((r, i) => `<tr><td>${esc(r.name)}</td><td>${esc(r.pts)}</td><td><button type="button" class="smc-btn smc-btn--danger smc-btn--sm" data-adm-del-vrew="${i}">Del</button></td></tr>`).join("")}</tbody></table>
                    </div>
                </div>
            `;
        } else if (tab === "staff") {
            body = `
                <form id="adm-staff-form" class="admin-box">
                    <h3>Add Staff Member (Type Any Role + Optional Custom Skin Upload)</h3>
                    <div class="admin-grid">
                        <div class="form-group"><label>Minecraft Username</label><input type="text" class="smc-input" name="ign" required placeholder="e.g. AlexMC"></div>
                        <div class="form-group"><label>Custom Role Name (Type Anything)</label><input type="text" class="smc-input" name="role" required placeholder="e.g. Owner, Developer, Builder, Helper"></div>
                        <div class="form-group"><label>Role Badge Color</label><input type="color" name="color" value="#00E5FF" style="width:100%;height:40px;border:2px solid var(--ink);border-radius:10px;background:#fff;"></div>
                        <div class="form-group"><label>Upload Custom Skin / Render (Optional)</label><input type="file" id="adm-staff-skin-file" accept="image/*" class="smc-input" style="padding:6px;"></div>
                    </div>
                    <p style="font-size:12px;color:var(--ink-muted);font-weight:700;margin-bottom:10px;">Leave skin upload empty to auto-fetch their live 3D Minecraft skin, or upload any PNG/JPG image. Typing a new role automatically creates its own separate section on the Staff page.</p>
                    <button type="submit" class="smc-btn smc-btn--cyan smc-btn--sm">Add Staff Member</button>
                </form>
                <div class="admin-box">
                    <h3>Current Staff Roster (${DATA.staffTeam.length})</h3>
                    <table class="admin-table">
                        <thead><tr><th>Player</th><th>Role</th><th>Skin Source</th><th></th></tr></thead>
                        <tbody>${DATA.staffTeam.map((m, i) => `
                            <tr>
                                <td style="display:flex;align-items:center;gap:8px;">
                                    ${m.customSkin ? `<img src="${m.customSkin}" alt="${esc(m.ign)}" class="smc-user-chip-img" style="object-fit:cover;" data-skin-mode="head" onload="window.__renderSkinSheet(this, 'head')">` : skinImg(m.ign, 26, "smc-user-chip-img")}
                                    <strong>${esc(m.ign)}</strong>
                                </td>
                                <td><span class="smc-role-badge" style="margin:0;background:${esc(m.color || "#00E5FF")};">${esc(m.role)}</span></td>
                                <td>
                                    <label class="smc-btn smc-btn--white smc-btn--sm" style="cursor:pointer;padding:4px 10px;font-size:11px;">
                                        ${m.customSkin ? "Replace Skin" : "Upload Skin"}
                                        <input type="file" accept="image/*" data-adm-upload-skin="${i}" style="display:none;">
                                    </label>
                                </td>
                                <td><button type="button" class="smc-btn smc-btn--danger smc-btn--sm" data-adm-del-staff="${i}">Remove</button></td>
                            </tr>
                        `).join("")}</tbody>
                    </table>
                </div>
            `;
        } else if (tab === "news") {
            body = `
                <form id="adm-news-form" class="admin-box">
                    <h3>Publish News / Changelog Post</h3>
                    <div class="admin-grid">
                        <div class="form-group"><label>Post Title</label><input type="text" class="smc-input" name="title" required placeholder="e.g. New Spring Update Live!"></div>
                        <div class="form-group"><label>Author IGN</label><input type="text" class="smc-input" name="author" required value="${esc(DATA.staffTeam[0] ? DATA.staffTeam[0].ign : "Hark")}"></div>
                        <div class="form-group"><label>Tag</label><select class="smc-input" name="tag"><option>CHANGELOG</option><option>EVENT</option><option>ANNOUNCEMENT</option></select></div>
                    </div>
                    <div class="form-group"><label>Post Body</label><textarea class="smc-input" name="body" rows="3" required placeholder="Write your announcement..."></textarea></div>
                    <button type="submit" class="smc-btn smc-btn--cyan smc-btn--sm">Publish Post</button>
                </form>
                <div class="admin-box">
                    <h3>Published News (${DATA.newsPosts.length})</h3>
                    <table class="admin-table">
                        <thead><tr><th>Title</th><th>Author</th><th>Tag</th><th>Time</th><th></th></tr></thead>
                        <tbody>${DATA.newsPosts.map((n, i) => `<tr><td>${esc(n.title)}</td><td>${esc(n.author)}</td><td>${esc(n.tag)}</td><td>${esc(n.time)}</td><td><button type="button" class="smc-btn smc-btn--danger smc-btn--sm" data-adm-del-news="${i}">Delete</button></td></tr>`).join("")}</tbody>
                    </table>
                </div>
            `;
        } else if (tab === "applications") {
            body = `
                <div class="admin-box">
                    <h3>Submitted Helper Applications (${state.applications.length})</h3>
                    ${state.applications.length === 0 ? `<p style="font-size:13px;color:var(--ink-muted);font-weight:700;">No applications submitted yet. Applications sent from the Apply page appear here automatically.</p>` :
                    state.applications.map((a, idx) => `
                        <div class="smc-card" style="margin-bottom:14px;padding:18px;box-shadow:0 3px 0 var(--ink);">
                            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;padding-bottom:10px;border-bottom:2px dashed #CBE4F8;margin-bottom:10px;">
                                <div>
                                    <span class="smc-why-num">${esc(a.id)}</span>
                                    <strong style="margin-left:8px;font-size:15px;">${esc(a.q3_tag)}</strong>
                                    <span style="font-size:12px;color:var(--ink-muted);margin-left:8px;">Submitted ${esc(a.date)}</span>
                                </div>
                                <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
                                    <select class="smc-input" data-adm-app-status="${idx}" style="width:auto;padding:5px 10px;font-size:12px;">
                                        <option value="Pending" ${a.status === "Pending" ? "selected" : ""}>Pending</option>
                                        <option value="Accepted" ${a.status === "Accepted" ? "selected" : ""}>Accepted</option>
                                        <option value="Rejected" ${a.status === "Rejected" ? "selected" : ""}>Rejected</option>
                                    </select>
                                    <button type="button" class="smc-btn ${a.status === "Accepted" ? "smc-btn--cyan" : "smc-btn--white"} smc-btn--sm" data-adm-email-app="${idx}"><i class="mdi mdi-email-outline"></i> Email Selected</button>
                                    <button type="button" class="smc-btn smc-btn--danger smc-btn--sm" data-adm-del-app="${idx}">Delete</button>
                                </div>
                            </div>
                            <div class="admin-grid" style="font-size:13px;">
                                <div><strong>Email:</strong> ${a.email ? `<a href="mailto:${esc(a.email)}" style="color:var(--link-blue);text-decoration:underline;">${esc(a.email)}</a>` : "Not provided"}</div>
                                <div><strong>Tenure:</strong> ${esc(a.q1_tenure)}</div>
                                <div><strong>16+ Years Old:</strong> ${esc(a.q2_age)}</div>
                                <div><strong>Weekly Hours:</strong> ${esc(a.q4_hours)}</div>
                            </div>
                            <div style="margin-top:10px;font-size:13px;"><strong>Why Helper:</strong> ${esc(a.q5_why)}</div>
                            <div style="margin-top:6px;font-size:13px;"><strong>Conflict Handling:</strong> ${esc(a.q6_conflict)}</div>
                        </div>
                    `).join("")}
                </div>
            `;
        } else if (tab === "security") {
            const admins = Array.isArray(CFG.adminUsers) && CFG.adminUsers.length ? CFG.adminUsers : [{ username: CFG.adminAuth.username, email: CFG.store.supportEmail, salt: CFG.adminAuth.salt, passwordHash: CFG.adminAuth.passwordHash, createdAt: "2026-12-10" }];
            body = `
                <div class="admin-box" style="background:linear-gradient(135deg,#ECFDF5 0%,#E0FAFF 100%);">
                    <h3><i class="mdi mdi-shield-check"></i> Credential Protection Status</h3>
                    <p style="font-size:13px;font-weight:700;color:var(--ink);margin-bottom:6px;">
                        All admin &amp; member passwords are stored as <strong>salted SHA-256 hashes</strong> (no plaintext passwords in config or browser storage), and login has <strong>5-attempt brute-force lockout</strong>.
                    </p>
                    <p style="font-size:12px;font-weight:700;color:var(--ink-muted);">
                        Note: For public production hosting where even hashes shouldn't exist in client JS, deploy using the included <code>server/</code> Node.js backend inside your downloadable ZIP so all auth happens on the server with <code>.env</code> secrets &amp; <code>httpOnly</code> cookies.
                    </p>
                </div>
                <form id="adm-creds-form" class="admin-box">
                    <h3>Update Primary Admin Credentials</h3>
                    <div class="admin-grid">
                        <div class="form-group"><label>Admin Username</label><input type="text" class="smc-input" name="u" required value="${esc(CFG.adminAuth.username)}"></div>
                        <div class="form-group"><label>New Admin Password (leave blank to keep current)</label><input type="password" class="smc-input" name="p" placeholder="Enter new password..." autocomplete="new-password"></div>
                    </div>
                    <button type="submit" class="smc-btn smc-btn--cyan smc-btn--sm">Update Primary Credentials</button>
                </form>
                <form id="adm-add-user-form" class="admin-box">
                    <h3>Add New User as Admin (or Member)</h3>
                    <p style="font-size:12.5px;color:var(--ink-muted);font-weight:700;margin-bottom:12px;">Create a new user with Email &amp; Password. They can log in using either their <strong>Username or Email</strong> + <strong>Password</strong> in the Login popup.</p>
                    <div class="admin-grid">
                        <div class="form-group"><label>Username</label><input type="text" class="smc-input" name="username" required placeholder="e.g. CoOwnerAlex"></div>
                        <div class="form-group"><label>Email Address</label><input type="email" class="smc-input" name="email" required placeholder="alex@jeeramc.com"></div>
                        <div class="form-group"><label>Password (min 4 chars)</label><input type="password" class="smc-input" name="password" required placeholder="Enter password..." autocomplete="new-password"></div>
                        <div class="form-group"><label>Account Role</label><select class="smc-input" name="role">
                            <option value="admin">Admin (Full Admin Panel Access)</option>
                            <option value="member">Member (Store User)</option>
                        </select></div>
                    </div>
                    <button type="submit" class="smc-btn smc-btn--cyan smc-btn--sm"><i class="mdi mdi-account-plus"></i> Create User</button>
                </form>
                <div class="admin-box">
                    <h3>Admin Accounts (${admins.length})</h3>
                    <table class="admin-table">
                        <thead><tr><th>Username</th><th>Email</th><th>Protection</th><th>Added</th><th></th></tr></thead>
                        <tbody>${admins.map((a, idx) => `<tr>
                            <td style="display:flex;align-items:center;gap:8px;">${skinImg(a.username, 24, "smc-user-chip-img")} <strong>${esc(a.username)}</strong></td>
                            <td>${esc(a.email || "—")}</td>
                            <td><span class="smc-tag-pill smc-tag-pill--cyan" style="margin:0;font-size:10px;">SHA-256 Protected</span></td>
                            <td>${esc(a.createdAt || "—")}</td>
                            <td>${admins.length > 1 ? `<button type="button" class="smc-btn smc-btn--danger smc-btn--sm" data-adm-del-admin="${idx}">Remove</button>` : `<span style="font-size:11px;color:var(--ink-muted);font-weight:800;">Primary</span>`}</td>
                        </tr>`).join("")}</tbody>
                    </table>
                </div>
                <div class="admin-box">
                    <h3>Registered Members (${Object.keys(state.registeredUsers).length})</h3>
                    ${Object.keys(state.registeredUsers).length === 0 ? `<p style="font-size:13px;color:var(--ink-muted);font-weight:700;">No registered members yet.</p>` :
                    `<table class="admin-table"><thead><tr><th>Player</th><th>Email</th><th>Status</th><th>Date</th><th></th></tr></thead><tbody>${Object.entries(state.registeredUsers).map(([k, u]) => `<tr><td style="display:flex;align-items:center;gap:8px;">${skinImg(u.username, 24, "smc-user-chip-img")} ${esc(u.username)}</td><td>${esc(u.email || "—")}</td><td><span class="smc-tag-pill smc-tag-pill--cyan" style="margin:0;font-size:10px;">${u.verified ? "Verified ✓" : "Legacy"}</span></td><td>${esc(u.createdAt)}</td><td><button type="button" class="smc-btn smc-btn--danger smc-btn--sm" data-adm-del-user="${esc(k)}">Remove</button></td></tr>`).join("")}</tbody></table>`}
                </div>
                <form id="adm-cloud-form" class="admin-box" style="background:linear-gradient(135deg,#FFF7ED 0%,#FEF3C7 100%);">
                    <h3><i class="mdi mdi-cloud-sync"></i> Cloudflare D1 + R2 Live Database Sync</h3>
                    <p style="font-size:12.5px;color:var(--ink-muted);font-weight:700;margin-bottom:10px;">Enter your deployed Cloudflare Worker URL (from <code>cloudflare/README.md</code>) so every Admin Panel edit, package image/video, member account, and staff application syncs automatically for all visitors on GitHub Pages.</p>
                    <div class="form-group"><label>Cloudflare Worker API URL</label><input type="url" class="smc-input" name="cloudUrl" value="${esc((CFG.cloudApi && CFG.cloudApi.url) || "")}" placeholder="https://jeeramc-api.yourname.workers.dev"></div>
                    <button type="submit" class="smc-btn smc-btn--cyan smc-btn--sm">Save &amp; Sync to Cloudflare D1</button>
                </form>
                <form id="adm-emailjs-form" class="admin-box">
                    <h3>Email Verification Delivery (Optional EmailJS)</h3>
                    <p style="font-size:12.5px;color:var(--ink-muted);font-weight:700;margin-bottom:12px;">Leave blank to use the built-in instant Inbox Preview for static/local testing, or enter your EmailJS credentials to send real verification emails to players' inboxes.</p>
                    <div class="admin-grid">
                        <div class="form-group"><label>Service ID</label><input type="text" class="smc-input" name="serviceId" value="${esc((CFG.emailJs && CFG.emailJs.serviceId) || "")}" placeholder="service_xxxxxxx"></div>
                        <div class="form-group"><label>Template ID</label><input type="text" class="smc-input" name="templateId" value="${esc((CFG.emailJs && CFG.emailJs.templateId) || "")}" placeholder="template_xxxxxxx"></div>
                        <div class="form-group"><label>Public Key</label><input type="text" class="smc-input" name="publicKey" value="${esc((CFG.emailJs && CFG.emailJs.publicKey) || "")}" placeholder="Public Key"></div>
                    </div>
                    <button type="submit" class="smc-btn smc-btn--cyan smc-btn--sm">Save Email Settings</button>
                </form>
                <div class="admin-box">
                    <h3>Export &amp; Reset</h3>
                    <div style="display:flex;gap:10px;flex-wrap:wrap;">
                        <button type="button" class="smc-btn smc-btn--cyan smc-btn--sm" id="adm-export">Export JSON</button>
                        <button type="button" class="smc-btn smc-btn--danger smc-btn--sm" id="adm-reset">Reset Defaults</button>
                    </div>
                </div>
            `;
        }

        return `
            <section class="smc-hero smc-hero--sub"><div class="smc-wrap"><h1 class="smc-sub-title">${esc(CFG.store.name)} Admin Panel</h1></div><div class="smc-cloud-wave"></div></section>
            <div class="smc-wrap">
                <div class="admin-shell">
                    <div class="admin-head">
                        <strong style="font-size:18px;"><i class="mdi mdi-shield-lock"></i> Admin Dashboard</strong>
                        <div style="display:flex;gap:8px;">
                            <a href="#/store" class="smc-btn smc-btn--white smc-btn--sm">Storefront</a>
                            <button type="button" class="smc-btn smc-btn--danger smc-btn--sm" id="adm-logout">Lock &amp; Logout</button>
                        </div>
                    </div>
                    <div class="admin-tabs">
                        <button type="button" class="admin-tab ${tab === "overview" ? "active" : ""}" data-adm-tab="overview">Overview</button>
                        <button type="button" class="admin-tab ${tab === "theme" ? "active" : ""}" data-adm-tab="theme">Logos &amp; Theme</button>
                        <button type="button" class="admin-tab ${tab === "pages" ? "active" : ""}" data-adm-tab="pages">Sub-Pages (${(DATA.customPages || []).length})</button>
                        <button type="button" class="admin-tab ${tab === "packages" ? "active" : ""}" data-adm-tab="packages">Packages</button>
                        <button type="button" class="admin-tab ${tab === "coupons" ? "active" : ""}" data-adm-tab="coupons">Coupons</button>
                        <button type="button" class="admin-tab ${tab === "wiki" ? "active" : ""}" data-adm-tab="wiki">Wiki</button>
                        <button type="button" class="admin-tab ${tab === "rules" ? "active" : ""}" data-adm-tab="rules">Rules</button>
                        <button type="button" class="admin-tab ${tab === "vote" ? "active" : ""}" data-adm-tab="vote">Vote</button>
                        <button type="button" class="admin-tab ${tab === "staff" ? "active" : ""}" data-adm-tab="staff">Staff</button>
                        <button type="button" class="admin-tab ${tab === "news" ? "active" : ""}" data-adm-tab="news">News</button>
                        <button type="button" class="admin-tab ${tab === "applications" ? "active" : ""}" data-adm-tab="applications">Applications (${state.applications.length})</button>
                        <button type="button" class="admin-tab ${tab === "security" ? "active" : ""}" data-adm-tab="security">Security</button>
                    </div>
                    <div class="admin-body">${body}</div>
                </div>
            </div>
        `;
    }

    // -----------------------------------------------------------------------
    // Router & Event Binding
    // -----------------------------------------------------------------------
    const PAGE_FILE_MAP = {
        home: "./", wiki: "wiki", rules: "rules", vote: "vote",
        apply: "apply", staff: "staff", news: "news", store: "store",
        checkout: "checkout", complete: "complete", admin: "admin"
    };

    function isMultiPageMode() {
        return document.body.getAttribute("data-multipage") === "1";
    }

    function navigate(hash) {
        const clean = String(hash || "#/home").replace(/^#\/?/, "");
        const parts = clean.split("/").filter(Boolean);
        const view = parts[0] || "home";
        const param = parts[1] || null;
        if (isMultiPageMode() && view !== "admin" && view !== "page" && PAGE_FILE_MAP[view]) {
            const currentView = document.body.getAttribute("data-initial-view") || "home";
            if (currentView !== view) {
                window.location.href = PAGE_FILE_MAP[view];
                return;
            }
        }
        if (isMultiPageMode() && view === "page" && param) {
            window.location.href = "page?slug=" + encodeURIComponent(param);
            return;
        }
        if (window.location.hash === hash) renderCurrentView();
        else window.location.hash = hash;
    }

    function renderCurrentView() {
        let view = document.body.getAttribute("data-initial-view") || "home";
        const qs = new URLSearchParams(window.location.search);
        let param = qs.get("slug") || null;
        if (view === "store" && qs.get("tab") && !state._qsTabApplied) {
            state.storeTab = qs.get("tab");
            state._qsTabApplied = true;
        }
        if (window.location.hash && window.location.hash.startsWith("#/")) {
            const clean = window.location.hash.replace(/^#\/?/, "");
            const parts = clean.split("/").filter(Boolean);
            view = parts[0] || view;
            param = parts[1] || param;
        }
        state.route = { view, param };
        applyTheme();

        document.querySelectorAll(".smc-nav-link").forEach(a => {
            const nv = a.getAttribute("data-nav-view");
            a.classList.toggle("active", nv === view || (view === "page" && nv === `page:${param}`));
        });

        const root = document.getElementById("app-root");
        if (view === "wiki") root.innerHTML = renderWikiView();
        else if (view === "rules") root.innerHTML = renderRulesView();
        else if (view === "vote") root.innerHTML = renderVoteView();
        else if (view === "apply") root.innerHTML = renderApplyView();
        else if (view === "staff") root.innerHTML = renderStaffView();
        else if (view === "news") root.innerHTML = renderNewsView();
        else if (view === "store") root.innerHTML = renderStoreView();
        else if (view === "checkout") root.innerHTML = renderCheckoutView();
        else if (view === "complete") root.innerHTML = renderCompleteView();
        else if (view === "page") root.innerHTML = renderCustomPageView(param);
        else if (view === "admin") root.innerHTML = renderAdminView();
        else root.innerHTML = renderHomeView();

        window.scrollTo(0, 0);
        document.querySelectorAll("img[data-skin-mode]").forEach(im => {
            if (im.complete && im.naturalWidth > 0) window.__renderSkinSheet(im, im.getAttribute("data-skin-mode"));
        });
        bindViewForms();
    }

    function bindViewForms() {
        const ws = document.getElementById("wiki-search-input");
        if (ws) ws.addEventListener("input", () => { state.wikiQuery = ws.value; renderCurrentView(); });

        const hap = document.getElementById("helper-apply-form");
        if (hap) hap.addEventListener("submit", async e => {
            e.preventDefault();
            const fd = new FormData(hap);
            const appObj = {
                id: "APP-" + Math.floor(1000 + Math.random() * 9000),
                date: new Date().toISOString().slice(0, 10),
                status: "Pending",
                email: (fd.get("email") || "").trim(),
                q1_tenure: (fd.get("q1") || "").trim(),
                q2_age: fd.get("q2") || "Yes",
                q3_tag: (fd.get("q3") || "").trim(),
                q4_hours: (fd.get("q4") || "").trim(),
                q5_why: (fd.get("q5") || "").trim(),
                q6_conflict: (fd.get("q6") || "").trim()
            };
            state.applications.unshift(appObj);
            savePersisted();
            const base = cloudBase();
            if (base) {
                fetch(base + "/api/apply", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(appObj)
                }).catch(() => {});
            }
            if (window.iziToast) iziToast.success({ title: "Application Submitted!", message: "Saved for staff review in the Admin Panel.", position: "bottomRight" });
            hap.reset();
        });

        const gc = document.getElementById("store-gc-form");
        if (gc) gc.addEventListener("submit", e => {
            e.preventDefault();
            const code = (document.getElementById("store-gc-inp").value || "").replace(/\D/g, "");
            const card = DATA.giftcards[code];
            if (window.iziToast) {
                if (!card) iziToast.error({ title: "Not Found", message: "No gift card matches that number.", position: "bottomRight" });
                else if (card.void) iziToast.warning({ title: "Void Card", message: "This gift card is void.", position: "bottomRight" });
                else iziToast.success({ title: "Card Balance", message: fmtPrice(card.remaining_balance), position: "bottomRight" });
            }
        });

        const buyerIds = (emailOpt) => {
            const ids = [];
            if (state.ign) ids.push(state.ign.trim().toLowerCase());
            if (emailOpt) ids.push(String(emailOpt).trim().toLowerCase());
            return ids.filter(Boolean);
        };

        const cpn = document.getElementById("checkout-cpn-form");
        if (cpn) cpn.addEventListener("submit", e => {
            e.preventDefault();
            if (!state.ign) { openAuthModal("Please log in first to use a coupon."); return; }
            const code = (document.getElementById("checkout-cpn-inp").value || "").trim().toUpperCase();
            const f = DATA.coupons[code];
            if (!f) { if (window.iziToast) iziToast.error({ title: "Invalid Coupon", message: "Try JEERA10, JMC20, or SAVE50.", position: "bottomRight" }); return; }
            const used = Array.isArray(f.usedBy) ? f.usedBy : [];
            if (buyerIds().some(id => used.includes(id))) {
                if (window.iziToast) iziToast.error({ title: "Already Used", message: "You can only use each coupon once.", position: "bottomRight" });
                return;
            }
            if (!state.coupons.some(c => c.code === f.code)) { state.coupons.push(f); renderCurrentView(); }
        });

        const cgc = document.getElementById("checkout-gc-form");
        if (cgc) cgc.addEventListener("submit", e => {
            e.preventDefault();
            if (!state.ign) { openAuthModal("Please log in first to redeem a gift card."); return; }
            const num = (document.getElementById("checkout-gc-inp").value || "").replace(/\D/g, "");
            const card = DATA.giftcards[num];
            if (!card) { if (window.iziToast) iziToast.error({ title: "Invalid Gift Card", message: "No gift card matches that number.", position: "bottomRight" }); return; }
            if (card.void || Number(card.remaining_balance || 0) <= 0) { if (window.iziToast) iziToast.warning({ title: "Empty / Void Card", message: "This gift card has no remaining balance.", position: "bottomRight" }); return; }
            const used = Array.isArray(card.usedBy) ? card.usedBy : [];
            if (buyerIds().some(id => used.includes(id))) {
                if (window.iziToast) iziToast.error({ title: "Already Used", message: "You can only use each gift card once.", position: "bottomRight" });
                return;
            }
            state.appliedGiftcard = card;
            renderCurrentView();
            if (window.iziToast) iziToast.success({ title: "Gift Card Applied!", message: fmtPrice(card.remaining_balance) + " discount added.", position: "bottomRight" });
        });

        const fin = document.getElementById("checkout-fin-form");
        if (fin) fin.addEventListener("submit", e => {
            e.preventDefault();
            const fd = new FormData(fin);
            const emailVal = (fd.get("email") || "player@example.com").trim();
            const ids = buyerIds(emailVal);
            for (const c of state.coupons) {
                const live = DATA.coupons[c.code];
                const used = (live && Array.isArray(live.usedBy)) ? live.usedBy : [];
                if (ids.some(id => used.includes(id))) {
                    if (window.iziToast) iziToast.error({ title: "Coupon Already Used", message: `Coupon ${c.code} can only be used once per person.`, position: "bottomRight" });
                    state.coupons = state.coupons.filter(x => x.code !== c.code);
                    renderCurrentView();
                    return;
                }
            }
            if (state.appliedGiftcard) {
                const liveG = DATA.giftcards[state.appliedGiftcard.card_number];
                const usedG = (liveG && Array.isArray(liveG.usedBy)) ? liveG.usedBy : [];
                if (!liveG || liveG.void || Number(liveG.remaining_balance || 0) <= 0 || ids.some(id => usedG.includes(id))) {
                    if (window.iziToast) iziToast.error({ title: "Gift Card Unavailable", message: "You have already used this gift card or it has no balance.", position: "bottomRight" });
                    state.appliedGiftcard = null;
                    renderCurrentView();
                    return;
                }
            }
            // Mark coupons and gift card as used by this person
            state.coupons.forEach(c => {
                if (DATA.coupons[c.code]) {
                    DATA.coupons[c.code].usedBy = Array.from(new Set([...(DATA.coupons[c.code].usedBy || []), ...ids]));
                }
            });
            if (state.appliedGiftcard && DATA.giftcards[state.appliedGiftcard.card_number]) {
                const g = DATA.giftcards[state.appliedGiftcard.card_number];
                let preGift = state.cart.reduce((s, i) => s + i.price * i.quantity, 0);
                state.coupons.forEach(c => {
                    if (c.type === "percent") preGift *= (1 - c.value / 100);
                    else if (c.type === "fixed") preGift = Math.max(0, preGift - c.value);
                });
                const deducted = Math.min(Number(g.remaining_balance || 0), Math.max(0, preGift));
                g.remaining_balance = Math.max(0, Number((Number(g.remaining_balance || 0) - deducted).toFixed(2)));
                if (g.remaining_balance <= 0) g.void = 1;
                g.usedBy = Array.from(new Set([...(g.usedBy || []), ...ids]));
            }
            const ord = {
                txn: "JMC-" + Math.floor(100000 + Math.random() * 900000),
                ign: state.ign || "Guest",
                email: emailVal,
                order_date: new Date().toISOString().slice(0, 10),
                payment_status: "Complete",
                currency: state.currency,
                price: Number(fmtNum(cartTotalUsd())),
                items: state.cart.map(i => `${i.quantity}x ${i.name}`).join(", ")
            };
            state.orders.unshift(ord); state.lastOrder = ord; state.cart = []; state.coupons = []; state.appliedGiftcard = null;
            savePersisted(); navigate("#/complete");
        });

        const lu = document.getElementById("adm-logo-upload");
        if (lu) lu.addEventListener("change", () => {
            const f = lu.files && lu.files[0]; if (!f) return;
            const r = new FileReader(); r.onload = () => { CFG.store.customLogo = r.result; savePersisted(); applyTheme(); renderCurrentView(); if (window.iziToast) iziToast.success({ title: "Logo Updated!", message: "New logo applied across the site.", position: "bottomRight" }); };
            r.readAsDataURL(f);
        });
        const bu = document.getElementById("adm-banner-upload");
        if (bu) bu.addEventListener("change", () => {
            const f = bu.files && bu.files[0]; if (!f) return;
            const r = new FileReader(); r.onload = () => { CFG.store.customBanner = r.result; savePersisted(); renderCurrentView(); if (window.iziToast) iziToast.success({ title: "Banner Updated!", message: "New spawn banner applied.", position: "bottomRight" }); };
            r.readAsDataURL(f);
        });
        const tf = document.getElementById("adm-theme-form");
        if (tf) tf.addEventListener("submit", e => {
            e.preventDefault();
            const fd = new FormData(tf);
            CFG.store.themeColors = { skyTop: fd.get("skyTop"), cyan: fd.get("cyan"), pageBg: fd.get("pageBg"), ink: fd.get("ink") };
            CFG.store.name = (fd.get("name") || "JeeraMC").trim();
            CFG.store.shortLogo = (fd.get("shortLogo") || "JMC").trim();
            CFG.store.javaIp = (fd.get("javaIp") || "play.jeeramc.new.tg").trim();
            CFG.store.bedrockIp = CFG.store.javaIp;
            CFG.store.bedrockPort = (fd.get("bedrockPort") || "19106").trim();
            CFG.store.discordUrl = (fd.get("discordUrl") || "https://discord.gg/EBJGECCgW9").trim();
            CFG.store.supportEmail = (fd.get("email") || "Support@JeeraMC.com").trim();
            CFG.store.aboutTitleTop = (fd.get("aboutTitleTop") || "JEERA").trim();
            CFG.store.aboutTitleAccent = (fd.get("aboutTitleAccent") || "MC").trim();
            CFG.store.aboutDesc = (fd.get("aboutDesc") || "").trim();
            CFG.store.footerTagline = (fd.get("footerTagline") || "").trim();
            CFG.store.copyrightText = (fd.get("copyrightText") || "").trim();
            CFG.store.heroRedirect = {
                badge: (fd.get("redirBadge") || "Quick Redirect").trim(),
                title: (fd.get("redirTitle") || (CFG.store.name + " Store")).trim(),
                subtitle: (fd.get("redirSub") || "Open Page →").trim(),
                url: (fd.get("redirUrl") || "#/store").trim()
            };
            savePersisted(); applyTheme();
            if (window.iziToast) iziToast.success({ title: "Saved!", message: "Branding & theme updated live.", position: "bottomRight" });
        });
        const wf = document.getElementById("adm-why-form");
        if (wf) wf.addEventListener("submit", e => {
            e.preventDefault(); const fd = new FormData(wf);
            const colors = ["#E0FAFF", "#FEF3C7", "#DCFCE7", "#EDE9FE", "#FFE4E6", "#DBEAFE"];
            const num = String(DATA.whyUsFeatures.length + 1).padStart(2, "0");
            DATA.whyUsFeatures.push({
                num,
                title: (fd.get("title") || "").trim(),
                cmd: (fd.get("cmd") || "").trim(),
                desc: (fd.get("desc") || "").trim(),
                bg: colors[DATA.whyUsFeatures.length % colors.length]
            });
            savePersisted(); renderCurrentView();
            if (window.iziToast) iziToast.success({ title: "Why Us Card Added", message: fd.get("title"), position: "bottomRight" });
        });
        const cpf = document.getElementById("adm-page-form");
        if (cpf) cpf.addEventListener("submit", e => {
            e.preventDefault();
            const fd = new FormData(cpf);
            const title = (fd.get("title") || "").trim();
            if (!title) return;
            const rawSlug = (fd.get("slug") || title).trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || ("page-" + Date.now());
            DATA.customPages = DATA.customPages || [];
            DATA.customPages.push({
                slug: rawSlug,
                title,
                subtitle: (fd.get("subtitle") || "").trim(),
                content: (fd.get("content") || "").trim(),
                showInNav: cpf.querySelector('[name="showInNav"]').checked,
                showInFooter: cpf.querySelector('[name="showInFooter"]').checked
            });
            savePersisted(); applyTheme(); renderCurrentView();
            if (window.iziToast) iziToast.success({ title: "Sub-Page Created!", message: `Live at #/page/${rawSlug}`, position: "bottomRight" });
        });

        const readFileAsDataUrl = async (inputId) => {
            const inp = document.getElementById(inputId);
            const f = inp && inp.files && inp.files[0];
            if (!f) return "";
            const r2Url = await uploadMediaToR2(f);
            if (r2Url) return r2Url;
            return await new Promise(resolve => {
                const r = new FileReader();
                r.onload = () => resolve(r.result || "");
                r.onerror = () => resolve("");
                r.readAsDataURL(f);
            });
        };

        const catForm = document.getElementById("adm-cat-form");
        if (catForm) catForm.addEventListener("submit", e => {
            e.preventDefault();
            const fd = new FormData(catForm);
            const name = (fd.get("name") || "").trim();
            const desc = (fd.get("desc") || "").trim();
            if (!name) return;
            let baseId = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || ("sec-" + Date.now());
            let id = baseId;
            let n = 2;
            while (DATA.categories.some(c => c.id === id) || id === "home") { id = baseId + "-" + (n++); }
            DATA.categories.push({ id, name, desc: desc || `Browse all ${name} packages.` });
            savePersisted();
            renderCurrentView();
            if (window.iziToast) iziToast.success({ title: "Section Added", message: `${name} is now live in the Store!`, position: "bottomRight" });
        });

        const pf = document.getElementById("adm-pkg-form");
        if (pf) pf.addEventListener("submit", async e => {
            e.preventDefault();
            const fd = new FormData(pf);
            const id = (fd.get("id") || "").trim();
            const existing = id ? DATA.packages.find(p => p.id === id) : null;
            const [cardImg, descImg, descVid] = await Promise.all([
                readFileAsDataUrl("adm-pkg-img-file"),
                readFileAsDataUrl("adm-pkg-desc-img-file"),
                readFileAsDataUrl("adm-pkg-desc-vid-file")
            ]);
            const urlVid = (fd.get("descVideoUrl") || "").trim();
            const obj = {
                id: id || ("pkg-" + Date.now()),
                categoryId: fd.get("categoryId"),
                name: (fd.get("name") || "").trim(),
                price: parseFloat(fd.get("price")) || 0,
                originalPrice: existing ? existing.originalPrice : null,
                image: cardImg || (existing ? existing.image : fd.get("image")),
                desc: (fd.get("desc") || "").trim(),
                descImage: descImg || (existing ? existing.descImage || "" : ""),
                descVideo: descVid || urlVid || (existing ? existing.descVideo || "" : "")
            };
            if (id) {
                const idx = DATA.packages.findIndex(p => p.id === id);
                if (idx !== -1) DATA.packages[idx] = Object.assign({}, DATA.packages[idx], obj);
                state.editingPkgId = null;
            } else {
                DATA.packages.push(obj);
            }
            savePersisted();
            renderCurrentView();
            if (window.iziToast) iziToast.success({ title: id ? "Package Updated" : "Package Created", message: obj.name, position: "bottomRight" });
        });

        const acf = document.getElementById("adm-cpn-form");
        if (acf) acf.addEventListener("submit", e => {
            e.preventDefault();
            const fd = new FormData(acf);
            const code = (fd.get("code") || "").trim().toUpperCase();
            const v = parseFloat(fd.get("val")) || 10;
            if (code) DATA.coupons[code] = { code, type: "percent", value: v, description: `${v}% Off` };
            savePersisted(); renderCurrentView();
        });

        const agf = document.getElementById("adm-gc-form");
        if (agf) agf.addEventListener("submit", e => {
            e.preventDefault();
            const fd = new FormData(agf);
            const num = (fd.get("num") || "").replace(/\D/g, "");
            if (num) DATA.giftcards[num] = { card_number: num, remaining_balance: parseFloat(fd.get("bal")) || 0, void: 0 };
            savePersisted(); renderCurrentView();
        });

        const clf = document.getElementById("adm-cloud-form");
        if (clf) clf.addEventListener("submit", async e => {
            e.preventDefault();
            const fd = new FormData(clf);
            CFG.cloudApi = { url: (fd.get("cloudUrl") || "").trim().replace(/\/+$/, "") };
            savePersisted();
            if (CFG.cloudApi.url && state.adminToken) {
                await fetch(CFG.cloudApi.url + "/api/admin/sync", {
                    method: "POST",
                    headers: { "Content-Type": "application/json", "Authorization": "Bearer " + state.adminToken },
                    body: JSON.stringify({ siteState: publicSyncPayload() })
                }).catch(() => {});
            }
            if (window.iziToast) iziToast.success({ title: "Cloudflare Sync Saved", message: CFG.cloudApi.url ? "Connected to Cloudflare D1 + R2!" : "Switched to local mode.", position: "bottomRight" });
        });

        const ejf = document.getElementById("adm-emailjs-form");
        if (ejf) ejf.addEventListener("submit", e => {
            e.preventDefault();
            const fd = new FormData(ejf);
            CFG.emailJs = {
                serviceId: (fd.get("serviceId") || "").trim(),
                templateId: (fd.get("templateId") || "").trim(),
                publicKey: (fd.get("publicKey") || "").trim()
            };
            savePersisted();
            if (window.iziToast) iziToast.success({ title: "Email Settings Saved", message: CFG.emailJs.serviceId ? "Live EmailJS delivery enabled." : "Using built-in Inbox Preview.", position: "bottomRight" });
        });

        const crf = document.getElementById("adm-creds-form");
        if (crf) crf.addEventListener("submit", e => {
            e.preventDefault();
            const fd = new FormData(crf);
            const newU = (fd.get("u") || "admin").trim();
            const newP = (fd.get("p") || "").trim();
            CFG.adminAuth.username = newU;
            if (newP) {
                const s = makeSalt();
                CFG.adminAuth.salt = s;
                CFG.adminAuth.passwordHash = hashPassword(newP, s);
                delete CFG.adminAuth.password;
            }
            CFG.adminUsers = CFG.adminUsers || [];
            if (CFG.adminUsers.length > 0) {
                CFG.adminUsers[0].username = CFG.adminAuth.username;
                if (newP) {
                    CFG.adminUsers[0].salt = CFG.adminAuth.salt;
                    CFG.adminUsers[0].passwordHash = CFG.adminAuth.passwordHash;
                    delete CFG.adminUsers[0].password;
                }
            } else {
                CFG.adminUsers.push({ username: CFG.adminAuth.username, email: CFG.store.supportEmail, salt: CFG.adminAuth.salt, passwordHash: CFG.adminAuth.passwordHash, createdAt: new Date().toISOString().slice(0, 10) });
            }
            savePersisted();
            renderCurrentView();
            if (window.iziToast) iziToast.success({ title: "Updated", message: "Primary admin credentials hashed & saved.", position: "bottomRight" });
        });

        const auf = document.getElementById("adm-add-user-form");
        if (auf) auf.addEventListener("submit", e => {
            e.preventDefault();
            const fd = new FormData(auf);
            const username = (fd.get("username") || "").trim();
            const email = (fd.get("email") || "").trim();
            const password = (fd.get("password") || "").trim();
            const role = fd.get("role") || "admin";
            if (username.length < 3 || /\s/.test(username)) {
                if (window.iziToast) iziToast.error({ title: "Invalid Username", message: "Username must be at least 3 characters without spaces.", position: "bottomRight" });
                return;
            }
            if (password.length < 4) {
                if (window.iziToast) iziToast.error({ title: "Weak Password", message: "Password must be at least 4 characters.", position: "bottomRight" });
                return;
            }
            const today = new Date().toISOString().slice(0, 10);
            if (role === "admin") {
                CFG.adminUsers = CFG.adminUsers || [];
                const dup = CFG.adminUsers.some(a => a.username.toLowerCase() === username.toLowerCase() || (email && (a.email || "").toLowerCase() === email.toLowerCase()));
                if (dup) {
                    if (window.iziToast) iziToast.error({ title: "Already Exists", message: "An admin with that username or email already exists.", position: "bottomRight" });
                    return;
                }
                const s = makeSalt();
                CFG.adminUsers.push({ username, email, salt: s, passwordHash: hashPassword(password, s), createdAt: today });
                savePersisted();
                renderCurrentView();
                if (window.iziToast) iziToast.success({ title: "Admin Created!", message: `${username} (${email}) protected with SHA-256.`, position: "bottomRight" });
            } else {
                const k = username.toLowerCase();
                if (state.registeredUsers[k]) {
                    if (window.iziToast) iziToast.error({ title: "Already Exists", message: "Member username already exists.", position: "bottomRight" });
                    return;
                }
                const s = makeSalt();
                state.registeredUsers[k] = { username, email, salt: s, passwordHash: hashPassword(password, s), verified: true, createdAt: today };
                savePersisted();
                renderCurrentView();
                if (window.iziToast) iziToast.success({ title: "Member Created!", message: `${username} (${email}) added.`, position: "bottomRight" });
            }
        });

        const wcf = document.getElementById("adm-wiki-cmd-form");
        if (wcf) wcf.addEventListener("submit", e => {
            e.preventDefault(); const fd = new FormData(wcf);
            DATA.wikiCommands.push({ cat: (fd.get("cat") || "General").trim(), cmd: (fd.get("cmd") || "").trim(), desc: (fd.get("desc") || "").trim() });
            savePersisted(); renderCurrentView();
        });
        const wgf = document.getElementById("adm-wiki-gm-form");
        if (wgf) wgf.addEventListener("submit", e => {
            e.preventDefault(); const fd = new FormData(wgf);
            const num = String(DATA.wikiGamemodes.length + 1).padStart(2, "0");
            DATA.wikiGamemodes.push({ num, title: (fd.get("title") || "").trim(), desc: (fd.get("desc") || "").trim() });
            savePersisted(); renderCurrentView();
        });
        const rf = document.getElementById("adm-rule-form");
        if (rf) rf.addEventListener("submit", e => {
            e.preventDefault(); const fd = new FormData(rf);
            const num = String(DATA.rulesList.length + 1).padStart(2, "0");
            const bullets = (fd.get("bullets") || "").split("|").map(x => x.trim()).filter(Boolean);
            DATA.rulesList.push({ num, title: (fd.get("title") || "").trim(), bullets: bullets.length ? bullets : ["Follow staff instructions."] });
            savePersisted(); renderCurrentView();
        });
        const vsf = document.getElementById("adm-vsite-form");
        if (vsf) vsf.addEventListener("submit", e => {
            e.preventDefault(); const fd = new FormData(vsf);
            const num = String(DATA.voteSites.length + 1).padStart(2, "0");
            DATA.voteSites.push({ num, name: (fd.get("name") || "").trim(), domain: (fd.get("domain") || "").trim() });
            savePersisted(); renderCurrentView();
        });
        const vrf = document.getElementById("adm-vrew-form");
        if (vrf) vrf.addEventListener("submit", e => {
            e.preventDefault(); const fd = new FormData(vrf);
            DATA.voteRewards.push({ name: (fd.get("name") || "").trim(), pts: (fd.get("pts") || "1 pt").trim() });
            savePersisted(); renderCurrentView();
        });
        const stf = document.getElementById("adm-staff-form");
        if (stf) stf.addEventListener("submit", e => {
            e.preventDefault(); const fd = new FormData(stf);
            const ign = (fd.get("ign") || "").trim();
            const role = (fd.get("role") || "STAFF").trim().toUpperCase();
            const color = fd.get("color") || "#00E5FF";
            const fileInput = document.getElementById("adm-staff-skin-file");
            const file = fileInput && fileInput.files && fileInput.files[0];
            const finish = (skinData) => {
                DATA.staffTeam.push({ ign, role, color, customSkin: skinData || "" });
                savePersisted(); renderCurrentView();
                if (window.iziToast) iziToast.success({ title: "Staff Added", message: `${ign} (${role})`, position: "bottomRight" });
            };
            if (file) {
                const reader = new FileReader();
                reader.onload = () => finish(reader.result);
                reader.readAsDataURL(file);
            } else {
                finish("");
            }
        });
        document.querySelectorAll("[data-adm-upload-skin]").forEach(inp => {
            inp.addEventListener("change", () => {
                const idx = parseInt(inp.getAttribute("data-adm-upload-skin"), 10);
                const file = inp.files && inp.files[0];
                if (!file || !DATA.staffTeam[idx]) return;
                const reader = new FileReader();
                reader.onload = () => {
                    DATA.staffTeam[idx].customSkin = reader.result;
                    savePersisted(); renderCurrentView();
                    if (window.iziToast) iziToast.success({ title: "Skin Uploaded!", message: `Updated skin for ${DATA.staffTeam[idx].ign}`, position: "bottomRight" });
                };
                reader.readAsDataURL(file);
            });
        });
        const nwf = document.getElementById("adm-news-form");
        if (nwf) nwf.addEventListener("submit", e => {
            e.preventDefault(); const fd = new FormData(nwf);
            DATA.newsPosts.unshift({ author: (fd.get("author") || "Hark").trim(), time: "Just now", tag: fd.get("tag") || "CHANGELOG", title: (fd.get("title") || "").trim(), body: (fd.get("body") || "").trim() });
            savePersisted(); renderCurrentView();
        });
        document.querySelectorAll("[data-adm-app-status]").forEach(sel => {
            sel.addEventListener("change", () => {
                const idx = parseInt(sel.getAttribute("data-adm-app-status"), 10);
                const app = state.applications[idx];
                if (!app) return;
                app.status = sel.value;
                savePersisted();
                renderCurrentView();
                if (sel.value === "Accepted" && window.__openAcceptMailModal) {
                    window.__openAcceptMailModal(app);
                    if (window.iziToast) iziToast.success({ title: "Application Accepted!", message: `Acceptance email prepared for ${app.email || app.q3_tag}.`, position: "bottomRight" });
                }
            });
        });
    }

    function completeAuth(username, isAdmin, msg) {
        const loader = document.getElementById("auth-loader");
        const spin = document.getElementById("auth-spin");
        const chk = document.getElementById("auth-chk");
        const lbl = document.getElementById("auth-loader-lbl");
        loader.classList.add("active"); spin.style.display = "block"; chk.style.display = "none"; lbl.textContent = "Verifying...";
        setTimeout(() => {
            spin.style.display = "none"; chk.style.display = "block"; lbl.textContent = msg;
            state.ign = username; state.isAdminAuthenticated = isAdmin;
            setTimeout(() => {
                closeAuthModal();
                if (isAdmin) navigate("#/admin");
                else renderCurrentView();
            }, 720);
        }, 360);
    }

    function bindGlobal() {
        [["login-u", "login-av"], ["reg-u", "reg-av"], ["reset-u", "reset-av"]].forEach(([inpId, avId]) => {
            let tm = null;
            document.getElementById(inpId).addEventListener("input", function () {
                const v = this.value.trim(); clearTimeout(tm);
                tm = setTimeout(() => {
                    const av = document.getElementById(avId);
                    av.removeAttribute("data-fb"); av.onerror = () => window.__mcSkinFallback(av, v, 32); av.src = skinUrl(v, 32);
                }, 240);
            });
        });

        document.getElementById("smc-login-form").addEventListener("submit", async e => {
            e.preventDefault();
            const u = document.getElementById("login-u").value.trim();
            const p = document.getElementById("login-p").value;
            const err = document.getElementById("auth-error");
            if (Date.now() < authRate.lockUntil) {
                const secs = Math.ceil((authRate.lockUntil - Date.now()) / 1000);
                err.textContent = `Too many failed attempts. Please wait ${secs}s before trying again.`;
                err.style.display = "block";
                return;
            }
            if (u.length < 3 || /\s/.test(u)) { err.textContent = "Enter a valid username or email without spaces."; err.style.display = "block"; return; }
            if (!p.length) { err.textContent = "Password is required on every login."; err.style.display = "block"; return; }
            const recordFail = () => {
                authRate.fails++;
                if (authRate.fails >= 5) {
                    authRate.lockUntil = Date.now() + 30000;
                    authRate.fails = 0;
                    err.textContent = "Too many failed attempts. Locked for 30 seconds.";
                } else {
                    err.textContent = "Incorrect password. Please try again.";
                }
                err.style.display = "block";
            };
            const base = cloudBase();
            if (base) {
                try {
                    const res = await fetch(base + "/api/auth/login", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ username: u, password: p })
                    });
                    const d = await res.json().catch(() => ({}));
                    if (res.ok && d.ok) {
                        authRate.fails = 0; document.getElementById("login-p").value = ""; err.style.display = "none";
                        if (d.isAdmin) {
                            state.adminToken = d.token || "";
                            if (Array.isArray(d.applications)) state.applications = d.applications;
                            if (d.registeredUsers) state.registeredUsers = d.registeredUsers;
                            completeAuth(d.username, true, "Admin verified! Opening Admin Panel...");
                        } else {
                            completeAuth(d.username, false, `Welcome back, ${d.username}!`);
                        }
                        return;
                    }
                    if (res.status === 401) { recordFail(); return; }
                } catch (netErr) {}
            }
            const low = u.toLowerCase();
            const admins = Array.isArray(CFG.adminUsers) && CFG.adminUsers.length ? CFG.adminUsers : [CFG.adminAuth];
            const matchedAdmin = admins.find(a => a.username.toLowerCase() === low || (a.email && a.email.toLowerCase() === low));
            if (matchedAdmin) {
                if (verifyPassword(p.trim(), matchedAdmin)) {
                    authRate.fails = 0; document.getElementById("login-p").value = "";
                    err.style.display = "none"; completeAuth(matchedAdmin.username, true, "Admin verified! Opening Admin Panel..."); return;
                }
                recordFail(); return;
            }
            if (low === CFG.adminAuth.username.toLowerCase()) {
                if (verifyPassword(p.trim(), CFG.adminAuth)) {
                    authRate.fails = 0; document.getElementById("login-p").value = "";
                    err.style.display = "none"; completeAuth(CFG.adminAuth.username, true, "Admin verified! Opening Admin Panel..."); return;
                }
                recordFail(); return;
            }
            const acc = state.registeredUsers[low] || Object.values(state.registeredUsers).find(a => (a.email || "").toLowerCase() === low);
            if (!acc) { err.textContent = "Account not found. Switch to 'Register' to create your account."; err.style.display = "block"; return; }
            if (!verifyPassword(p, acc)) { recordFail(); return; }
            authRate.fails = 0; document.getElementById("login-p").value = "";
            err.style.display = "none"; completeAuth(acc.username, false, `Welcome back, ${acc.username}!`);
        });

        async function dispatchVerificationEmail(pending) {
            const inboxBox = document.getElementById("verify-inbox-preview");
            const brand = CFG.store.name || "JeeraMC";
            const ej = CFG.emailJs || {};
            if (ej.serviceId && ej.templateId && ej.publicKey) {
                try {
                    const res = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            service_id: ej.serviceId,
                            template_id: ej.templateId,
                            user_id: ej.publicKey,
                            template_params: {
                                email: pending.email,
                                to_email: pending.email,
                                to_name: pending.username,
                                passcode: pending.code,
                                verification_code: pending.code,
                                time: new Date(pending.expiresAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
                                brand_name: brand,
                                purpose: pending.purpose === "reset" ? "Password Reset" : "Account Registration"
                            }
                        })
                    });
                    if (res.ok) {
                        if (inboxBox) {
                            inboxBox.style.display = "block";
                            inboxBox.innerHTML = `<i class="mdi mdi-email-check"></i> Verification email sent to <strong>${esc(pending.email)}</strong>. Check your inbox and spam folder.`;
                        }
                        return;
                    }
                } catch (err) {}
            }
            if (inboxBox) {
                inboxBox.style.display = "block";
                inboxBox.innerHTML = `<div style="margin-bottom:4px;"><i class="mdi mdi-email-open-outline"></i> <strong>Inbox Preview (${esc(pending.email)}):</strong></div><div>Your ${brand} ${pending.purpose === "reset" ? "password reset" : "verification"} code is: <code style="font-size:15px;font-weight:900;background:#fff;padding:2px 8px;border:1.5px solid var(--ink);border-radius:6px;">${pending.code}</code></div>`;
            }
            if (window.iziToast) iziToast.info({ title: "Email Code Sent", message: `Code ${pending.code} sent to ${pending.email}`, position: "bottomRight", timeout: 8000 });
        }

        document.getElementById("smc-register-form").addEventListener("submit", async e => {
            e.preventDefault();
            const u = document.getElementById("reg-u").value.trim();
            const em = document.getElementById("reg-e").value.trim();
            const p = document.getElementById("reg-p").value;
            const c = document.getElementById("reg-c").value;
            const err = document.getElementById("auth-error");
            if (u.length < 3 || /\s/.test(u)) { err.textContent = "Username must be at least 3 characters without spaces."; err.style.display = "block"; return; }
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { err.textContent = "Please enter a valid email address."; err.style.display = "block"; return; }
            if (p.length < 4) { err.textContent = "Password must be at least 4 characters."; err.style.display = "block"; return; }
            if (p !== c) { err.textContent = "Passwords do not match."; err.style.display = "block"; return; }
            const k = u.toLowerCase();
            if (k === CFG.adminAuth.username.toLowerCase()) { err.textContent = "That username is reserved."; err.style.display = "block"; return; }
            if (state.registeredUsers[k]) { err.textContent = "Username already registered. Please log in."; err.style.display = "block"; return; }
            const emailTaken = Object.values(state.registeredUsers).some(acc => (acc.email || "").toLowerCase() === em.toLowerCase());
            if (emailTaken) { err.textContent = "That email address is already linked to an account."; err.style.display = "block"; return; }
            err.style.display = "none";
            const code = String(Math.floor(100000 + Math.random() * 900000));
            state.pendingEmailVerify = { purpose: "register", username: u, key: k, email: em, password: p, code, expiresAt: Date.now() + 600000 };
            document.getElementById("verify-code").value = "";
            setAuthTab("verify");
            await dispatchVerificationEmail(state.pendingEmailVerify);
        });

        const resetForm = document.getElementById("smc-reset-form");
        if (resetForm) resetForm.addEventListener("submit", async e => {
            e.preventDefault();
            const u = document.getElementById("reset-u").value.trim();
            const em = document.getElementById("reset-e").value.trim();
            const err = document.getElementById("auth-error");
            const k = u.toLowerCase();
            if (u.length < 3 || /\s/.test(u)) { err.textContent = "Enter a valid Minecraft username without spaces."; err.style.display = "block"; return; }
            if (k === CFG.adminAuth.username.toLowerCase()) { err.textContent = "Admin password can only be updated inside Admin Panel → Security."; err.style.display = "block"; return; }
            const acc = state.registeredUsers[k];
            if (!acc) { err.textContent = "Account not found. Switch to 'Register' to create an account first."; err.style.display = "block"; return; }
            if (!acc.email || acc.email.toLowerCase() !== em.toLowerCase()) { err.textContent = "Email does not match the email registered to this username."; err.style.display = "block"; return; }
            err.style.display = "none";
            const code = String(Math.floor(100000 + Math.random() * 900000));
            state.pendingEmailVerify = { purpose: "reset", username: acc.username, key: k, email: acc.email, code, expiresAt: Date.now() + 600000 };
            document.getElementById("verify-code").value = "";
            document.getElementById("verify-new-p").value = "";
            document.getElementById("verify-new-c").value = "";
            setAuthTab("verify");
            await dispatchVerificationEmail(state.pendingEmailVerify);
        });

        const verifyForm = document.getElementById("smc-verify-form");
        if (verifyForm) verifyForm.addEventListener("submit", e => {
            e.preventDefault();
            const pv = state.pendingEmailVerify;
            const err = document.getElementById("auth-error");
            if (!pv) { err.textContent = "Verification session expired. Please try again."; err.style.display = "block"; return; }
            if (Date.now() > pv.expiresAt) { err.textContent = "Verification code expired. Click Resend Code."; err.style.display = "block"; return; }
            const entered = (document.getElementById("verify-code").value || "").trim();
            if (entered !== pv.code) { err.textContent = "Incorrect verification code. Please check your email and try again."; err.style.display = "block"; return; }

            if (pv.purpose === "register") {
                err.style.display = "none";
                const s = makeSalt();
                const newUserRec = {
                    username: pv.username,
                    email: pv.email,
                    salt: s,
                    passwordHash: hashPassword(pv.password, s),
                    verified: true,
                    createdAt: new Date().toISOString().slice(0, 10)
                };
                state.registeredUsers[pv.key] = newUserRec;
                const base = cloudBase();
                if (base) {
                    fetch(base + "/api/auth/register", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ key: pv.key, ...newUserRec })
                    }).catch(() => {});
                }
                state.pendingEmailVerify = null;
                savePersisted();
                completeAuth(pv.username, false, `Email verified! Welcome, ${pv.username}!`);
            } else if (pv.purpose === "reset") {
                const np = document.getElementById("verify-new-p").value;
                const nc = document.getElementById("verify-new-c").value;
                if (np.length < 4) { err.textContent = "New password must be at least 4 characters."; err.style.display = "block"; return; }
                if (np !== nc) { err.textContent = "New passwords do not match."; err.style.display = "block"; return; }
                err.style.display = "none";
                if (state.registeredUsers[pv.key]) {
                    const s = makeSalt();
                    const nh = hashPassword(np, s);
                    state.registeredUsers[pv.key].salt = s;
                    state.registeredUsers[pv.key].passwordHash = nh;
                    delete state.registeredUsers[pv.key].password;
                    state.registeredUsers[pv.key].verified = true;
                    const base = cloudBase();
                    if (base) {
                        fetch(base + "/api/auth/reset", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ key: pv.key, salt: s, passwordHash: nh })
                        }).catch(() => {});
                    }
                }
                const uname = pv.username;
                state.pendingEmailVerify = null;
                savePersisted();
                setAuthTab("login");
                document.getElementById("login-u").value = uname;
                document.getElementById("login-p").value = "";
                if (window.iziToast) iziToast.success({ title: "Password Reset!", message: `Email verified and password updated for ${uname}.`, position: "bottomRight" });
            }
        });

        const resendBtn = document.getElementById("verify-resend-btn");
        if (resendBtn) resendBtn.addEventListener("click", async () => {
            if (!state.pendingEmailVerify) return;
            state.pendingEmailVerify.code = String(Math.floor(100000 + Math.random() * 900000));
            state.pendingEmailVerify.expiresAt = Date.now() + 600000;
            await dispatchVerificationEmail(state.pendingEmailVerify);
        });

        const openAcceptMailModal = (app) => {
            if (!app) return;
            const brand = CFG.store.name || "JeeraMC";
            const applicantName = app.q3_tag || "Applicant";
            const toEmail = (app.email || "").trim();
            const subject = `Congratulations! You Have Been Selected — ${brand} Staff Team`;
            const body = [
                `Dear ${applicantName},`,
                ``,
                `Congratulations! We are delighted to inform you that your staff application (${app.id}) for the ${brand} Staff Team has been officially ACCEPTED.`,
                ``,
                `Our administration team was impressed with your experience, maturity, and commitment to helping our community thrive. We would love to welcome you aboard as a Discord Helper!`,
                ``,
                `Next Steps:`,
                `1. Join our official Discord server (${CFG.store.discordUrl}) and message an Administrator to receive your Helper role and staff onboarding access.`,
                `2. Review the Staff Handbook and community moderation guidelines prior to your first shift.`,
                `3. Reply directly to this email if you have any questions or need assistance getting started.`,
                ``,
                `Welcome to the team—we look forward to working with you!`,
                ``,
                `Warm regards,`,
                `${brand} Administration Team`,
                `Server IP: ${CFG.store.javaIp}`,
                `Support: ${CFG.store.supportEmail}`
            ].join("\n");
            document.getElementById("mail-to").value = toEmail;
            document.getElementById("mail-subject").value = subject;
            document.getElementById("mail-body").value = body;
            document.getElementById("accept-mail-modal").classList.add("open");
        };
        window.__openAcceptMailModal = openAcceptMailModal;

        const mMailto = document.getElementById("mail-send-mailto");
        if (mMailto) mMailto.addEventListener("click", () => {
            const to = (document.getElementById("mail-to").value || "").trim();
            const su = document.getElementById("mail-subject").value || "";
            const bd = document.getElementById("mail-body").value || "";
            if (!to) { if (window.iziToast) iziToast.warning({ title: "Missing Email", message: "Please enter the applicant's email address first.", position: "bottomRight" }); return; }
            window.location.href = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(su)}&body=${encodeURIComponent(bd)}`;
        });
        const mGmail = document.getElementById("mail-send-gmail");
        if (mGmail) mGmail.addEventListener("click", () => {
            const to = (document.getElementById("mail-to").value || "").trim();
            const su = document.getElementById("mail-subject").value || "";
            const bd = document.getElementById("mail-body").value || "";
            if (!to) { if (window.iziToast) iziToast.warning({ title: "Missing Email", message: "Please enter the applicant's email address first.", position: "bottomRight" }); return; }
            const url = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(to)}&su=${encodeURIComponent(su)}&body=${encodeURIComponent(bd)}`;
            window.open(url, "_blank", "noopener");
        });
        const mCopy = document.getElementById("mail-copy-btn");
        if (mCopy) mCopy.addEventListener("click", () => {
            const to = (document.getElementById("mail-to").value || "").trim();
            const su = document.getElementById("mail-subject").value || "";
            const bd = document.getElementById("mail-body").value || "";
            copyText(`To: ${to}\nSubject: ${su}\n\n${bd}`);
        });

        document.addEventListener("click", e => {
            const t = e.target;
            const cp = t.closest("[data-copy]"); if (cp) { copyText(cp.getAttribute("data-copy")); return; }
            const at = t.closest("[data-auth-tab]"); if (at) { setAuthTab(at.getAttribute("data-auth-tab")); return; }
            if (t.closest("[data-close-auth]") || t.id === "auth-modal") { closeAuthModal(); return; }
            if (t.closest("[data-close-cart]") || t.id === "cart-modal") { closeCartModal(); return; }
            if (t.closest("[data-close-pkg]") || t.id === "pkg-modal") { document.getElementById("pkg-modal").classList.remove("open"); return; }
            if (t.closest("[data-close-mail]") || t.id === "accept-mail-modal") { document.getElementById("accept-mail-modal").classList.remove("open"); return; }
            const emApp = t.closest("[data-adm-email-app]");
            if (emApp) {
                const idx = parseInt(emApp.getAttribute("data-adm-email-app"), 10);
                if (state.applications[idx] && window.__openAcceptMailModal) window.__openAcceptMailModal(state.applications[idx]);
                return;
            }

            const vs = t.closest("[data-vote-site]");
            if (vs) { state.votedSites[vs.getAttribute("data-vote-site")] = true; renderCurrentView(); if (window.iziToast) iziToast.success({ title: "Vote Recorded!", message: "+1 Vote Point earned.", position: "bottomRight" }); return; }

            const md = t.closest("[data-map-dim]");
            if (md) { state.mapDimension = md.getAttribute("data-map-dim"); renderCurrentView(); return; }

            if (t.closest("#apply-join-dc-btn")) {
                state.discordJoinedApply = true;
                setTimeout(() => renderCurrentView(), 120);
                if (window.iziToast) iziToast.info({ title: "Discord Opened", message: "Once you join the server, sign in with Discord below.", position: "bottomRight" });
                return;
            }
            if (t.closest("#toggle-discord-apply")) {
                if (!state.discordJoinedApply) {
                    if (window.iziToast) iziToast.warning({ title: "Join Discord Required", message: "Please join our Discord server first before signing in.", position: "bottomRight" });
                    return;
                }
                state.discordApplySignedIn = !state.discordApplySignedIn;
                renderCurrentView();
                return;
            }

            if (t.closest("#store-login-btn") || t.closest("#reopen-admin-auth")) {
                if (state.ign && t.closest("#store-login-btn")) {
                    if (state.isAdminAuthenticated) navigate("#/admin");
                    else openCartModal();
                } else openAuthModal();
                return;
            }
            if (t.closest("#store-open-cart")) {
                if (!state.ign) openAuthModal("Sign in with your username and password to view your basket.");
                else openCartModal();
                return;
            }
            const gst = t.closest("[data-go-store-tab]");
            if (gst) {
                const targetTab = gst.getAttribute("data-go-store-tab") || "home";
                state.storeTab = targetTab;
                if (isMultiPageMode()) {
                    window.location.href = targetTab === "home" ? "store" : ("store?tab=" + encodeURIComponent(targetTab));
                } else {
                    navigate("#/store");
                    window.scrollTo({ top: 0, behavior: "smooth" });
                }
                return;
            }
            const st = t.closest("[data-store-tab]"); if (st) { state.storeTab = st.getAttribute("data-store-tab"); renderCurrentView(); return; }
            const hashLink = t.closest("a[href^='#/']");
            if (hashLink && isMultiPageMode()) {
                const href = hashLink.getAttribute("href");
                const clean = href.replace(/^#\/?/, "");
                const parts = clean.split("/").filter(Boolean);
                const v = parts[0] || "home";
                if (v !== "admin" && PAGE_FILE_MAP[v]) {
                    e.preventDefault();
                    window.location.href = PAGE_FILE_MAP[v];
                    return;
                }
            }
            const op = t.closest("[data-open-pkg]"); if (op) { openPkgModal(op.getAttribute("data-open-pkg")); return; }
            const ap = t.closest("[data-add-pkg]"); if (ap) { document.getElementById("pkg-modal").classList.remove("open"); addToBasket(ap.getAttribute("data-add-pkg")); return; }
            const rp = t.closest("[data-rem-pkg]"); if (rp) {
                state.cart = state.cart.filter(i => i.id !== rp.getAttribute("data-rem-pkg"));
                document.getElementById("pkg-modal").classList.remove("open");
                if (document.getElementById("cart-modal").classList.contains("open")) renderCartBody();
                renderCurrentView(); return;
            }
            const qi = t.closest("[data-qty-inc]"); if (qi) { const it = state.cart.find(i => i.id === qi.getAttribute("data-qty-inc")); if (it) { it.quantity++; renderCartBody(); renderCurrentView(); } return; }
            const qd = t.closest("[data-qty-dec]"); if (qd) { const it = state.cart.find(i => i.id === qd.getAttribute("data-qty-dec")); if (it) { it.quantity = Math.max(1, it.quantity - 1); renderCartBody(); renderCurrentView(); } return; }
            if (t.closest("#cart-logout-btn") || t.closest("#adm-logout")) {
                state.ign = ""; state.isAdminAuthenticated = false; state.adminToken = ""; state.cart = []; state.coupons = [];
                closeCartModal(); navigate("#/home");
                if (window.iziToast) iziToast.info({ title: "Logged Out", message: "Password will be required on next login.", position: "bottomRight" });
                return;
            }
            if (t.closest("#cart-go-checkout")) { closeCartModal(); return; }
            if (t.closest("#cart-open-admin")) { closeCartModal(); navigate("#/admin"); return; }
            if (t.closest("#hero-discord-card") || t.closest("#join-discord-btn") || t.closest("#footer-discord-btn")) {
                const dUrl = (CFG.store.discordUrl || "https://discord.gg/EBJGECCgW9").trim();
                const win = window.open(dUrl, "_blank", "noopener");
                if (!win) window.location.href = dUrl;
                return;
            }

            const admT = t.closest("[data-adm-tab]"); if (admT) { state.adminTab = admT.getAttribute("data-adm-tab"); renderCurrentView(); return; }
            const ed = t.closest("[data-adm-edit]"); if (ed) { state.editingPkgId = ed.getAttribute("data-adm-edit"); renderCurrentView(); return; }
            if (t.closest("#adm-cancel-edit")) { state.editingPkgId = null; renderCurrentView(); return; }
            const dcat = t.closest("[data-adm-del-cat]");
            if (dcat) {
                const cid = dcat.getAttribute("data-adm-del-cat");
                if (DATA.categories.length > 1) {
                    DATA.categories = DATA.categories.filter(c => c.id !== cid);
                    if (state.storeTab === cid) state.storeTab = "home";
                    savePersisted();
                    renderCurrentView();
                    if (window.iziToast) iziToast.info({ title: "Section Removed", message: cid, position: "bottomRight" });
                }
                return;
            }
            const dp = t.closest("[data-adm-del-pkg]"); if (dp) { DATA.packages = DATA.packages.filter(p => p.id !== dp.getAttribute("data-adm-del-pkg")); savePersisted(); renderCurrentView(); return; }
            const dc = t.closest("[data-adm-del-cpn]"); if (dc) { delete DATA.coupons[dc.getAttribute("data-adm-del-cpn")]; savePersisted(); renderCurrentView(); return; }
            const dg = t.closest("[data-adm-del-gc]"); if (dg) { delete DATA.giftcards[dg.getAttribute("data-adm-del-gc")]; savePersisted(); renderCurrentView(); return; }
            const daa = t.closest("[data-adm-del-admin]");
            if (daa) {
                const idx = parseInt(daa.getAttribute("data-adm-del-admin"), 10);
                if (Array.isArray(CFG.adminUsers) && CFG.adminUsers.length > 1) {
                    CFG.adminUsers.splice(idx, 1);
                    CFG.adminAuth.username = CFG.adminUsers[0].username;
                    CFG.adminAuth.salt = CFG.adminUsers[0].salt;
                    CFG.adminAuth.passwordHash = CFG.adminUsers[0].passwordHash;
                    savePersisted(); renderCurrentView();
                }
                return;
            }
            const du = t.closest("[data-adm-del-user]"); if (du) { delete state.registeredUsers[du.getAttribute("data-adm-del-user")]; savePersisted(); renderCurrentView(); return; }
            const dwc = t.closest("[data-adm-del-wcmd]"); if (dwc) { DATA.wikiCommands.splice(parseInt(dwc.getAttribute("data-adm-del-wcmd"), 10), 1); savePersisted(); renderCurrentView(); return; }
            const dwg = t.closest("[data-adm-del-wgm]"); if (dwg) { DATA.wikiGamemodes.splice(parseInt(dwg.getAttribute("data-adm-del-wgm"), 10), 1); savePersisted(); renderCurrentView(); return; }
            const drl = t.closest("[data-adm-del-rule]"); if (drl) { DATA.rulesList.splice(parseInt(drl.getAttribute("data-adm-del-rule"), 10), 1); savePersisted(); renderCurrentView(); return; }
            const dvs = t.closest("[data-adm-del-vsite]"); if (dvs) { DATA.voteSites.splice(parseInt(dvs.getAttribute("data-adm-del-vsite"), 10), 1); savePersisted(); renderCurrentView(); return; }
            const dvr = t.closest("[data-adm-del-vrew]"); if (dvr) { DATA.voteRewards.splice(parseInt(dvr.getAttribute("data-adm-del-vrew"), 10), 1); savePersisted(); renderCurrentView(); return; }
            const dst = t.closest("[data-adm-del-staff]"); if (dst) { DATA.staffTeam.splice(parseInt(dst.getAttribute("data-adm-del-staff"), 10), 1); savePersisted(); renderCurrentView(); return; }
            const dnw = t.closest("[data-adm-del-news]"); if (dnw) { DATA.newsPosts.splice(parseInt(dnw.getAttribute("data-adm-del-news"), 10), 1); savePersisted(); renderCurrentView(); return; }
            const dap = t.closest("[data-adm-del-app]"); if (dap) { state.applications.splice(parseInt(dap.getAttribute("data-adm-del-app"), 10), 1); savePersisted(); renderCurrentView(); return; }
            const dwy = t.closest("[data-adm-del-why]"); if (dwy) { DATA.whyUsFeatures.splice(parseInt(dwy.getAttribute("data-adm-del-why"), 10), 1); savePersisted(); renderCurrentView(); return; }
            const dpg = t.closest("[data-adm-del-page]"); if (dpg) { DATA.customPages.splice(parseInt(dpg.getAttribute("data-adm-del-page"), 10), 1); savePersisted(); applyTheme(); renderCurrentView(); return; }
            if (t.closest("#adm-clear-orders")) {
                state.orders = [];
                savePersisted();
                renderCurrentView();
                if (window.iziToast) iziToast.info({ title: "Overview Cleared", message: "All overview orders have been removed.", position: "bottomRight" });
                return;
            }
            if (t.closest("#adm-clear-logo")) { CFG.store.customLogo = "assets/logo.png"; savePersisted(); applyTheme(); renderCurrentView(); return; }
            if (t.closest("#adm-clear-banner")) { CFG.store.customBanner = "assets/spawn-castle.jpg"; savePersisted(); renderCurrentView(); return; }
            if (t.closest("#adm-export")) {
                const blob = new Blob([JSON.stringify({ store: CFG.store, categories: DATA.categories, packages: DATA.packages, coupons: DATA.coupons, giftcards: DATA.giftcards, orders: state.orders }, null, 2)], { type: "application/json" });
                const u = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = u; a.download = "jeeramc-backup.json"; document.body.appendChild(a); a.click(); a.remove(); return;
            }
            if (t.closest("#adm-reset")) {
                try { localStorage.removeItem(STORAGE_KEY); } catch (err) {}
                const sn = JSON.parse(DEFAULT_SNAPSHOT);
                Object.assign(CFG.store, sn.store); Object.assign(CFG.adminAuth, sn.adminAuth);
                DATA.categories = sn.categories; DATA.packages = sn.packages; DATA.coupons = sn.coupons; DATA.giftcards = sn.giftcards; DATA.newsPosts = sn.newsPosts;
                applyTheme(); renderCurrentView();
            }
        });

        document.addEventListener("change", e => {
            if (e.target && e.target.id === "cart-curr-sel") { state.currency = e.target.value; savePersisted(); renderCartBody(); renderCurrentView(); }
            if (e.target && e.target.id === "apply-dc-joined-chk") {
                state.discordJoinedApply = !!e.target.checked;
                if (!state.discordJoinedApply) state.discordApplySignedIn = false;
                renderCurrentView();
            }
        });
        window.addEventListener("hashchange", renderCurrentView);
    }

    async function boot() {
        let hasCache = false;
        try { hasCache = !!localStorage.getItem(STORAGE_KEY); } catch (e) {}
        loadPersisted(); applyTheme(); bindGlobal();
        if (cloudBase() && !hasCache) {
            const root = document.getElementById("app");
            if (root) root.innerHTML = `<div style="min-height:60vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:40px 20px;"><div style="width:44px;height:44px;border:4px solid #CBE4F8;border-top-color:#00E5FF;border-radius:50%;animation:spin 0.8s linear infinite;"></div><div style="font-weight:900;font-size:16px;color:#0B1B32;">Loading ${esc(CFG.store.name)}...</div></div><style>@keyframes spin{to{transform:rotate(360deg)}}</style>`;
            await Promise.race([syncPublicFromCloud(), new Promise(r => setTimeout(r, 8000))]);
            renderCurrentView();
        } else {
            renderCurrentView();
            await syncPublicFromCloud();
            renderCurrentView();
        }
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
    else boot();
})();
