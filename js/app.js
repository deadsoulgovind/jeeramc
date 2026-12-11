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
        customPages: DATA.customPages
    });

    const state = {
        route: { view: "home" },
        storeTab: "home",
        ign: "",
        isAdminAuthenticated: false,
        adminToken: "", 
        currency: CFG.store.currency || "USD",
        cart: [],
        coupons: [],
        orders: DATA.initialOrders.slice(),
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
                if (Array.isArray(s.customPages)) DATA.customPages = s.customPages;
                applyTheme();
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
                staffTeam: DATA.staffTeam, applications: state.applications, customPages: DATA.customPages,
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
        const c = CFG.store.currencies[state.currency] || CFG.store.currencies.USD;
        return `${c.symbol}${(Math.max(0, Number(usd || 0)) * c.rate).toFixed(2)}`;
    }
    function fmtNum(usd) {
        const c = CFG.store.currencies[state.currency] || CFG.store.currencies.USD;
        return (Math.max(0, Number(usd || 0)) * c.rate).toFixed(2);
    }
    function cartCount() { return state.cart.reduce((s, i) => s + i.quantity, 0); }
    function cartTotalUsd() {
        let t = state.cart.reduce((s, i) => s + i.price * i.quantity, 0);
        state.coupons.forEach(c => {
            if (c.type === "percent") t *= (1 - c.value / 100);
            else if (c.type === "fixed") t = Math.max(0, t - c.value);
        });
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
        if (!w || !h || w > 512 || (w !== h && w !== h * 2)) return;
        try {
            const probe = document.createElement("canvas");
            probe.width = w; probe.height = h;
            const pctx = probe.getContext("2d");
            pctx.drawImage(img, 0, 0);
            const corner = pctx.getImageData(0, 0, 1, 1).data;
            if (corner[3] !== 0 && w !== 64 && w !== 128) return;
            const u = w / 64, v = h / (w === h ? 64 : 32);
            const is64 = (w === h);
            const drawPart = (ctx, sx, sy, sw, sh, dx, dy, dw, dh, mirror) => {
                if (!mirror) { ctx.drawImage(probe, sx * u, sy * v, sw * u, sh * v, dx, dy, dw, dh); return; }
                ctx.save(); ctx.translate(dx + dw, dy); ctx.scale(-1, 1);
                ctx.drawImage(probe, sx * u, sy * v, sw * u, sh * v, 0, 0, dw, dh);
                ctx.restore();
            };
            const out = document.createElement("canvas");
            const ctx = out.getContext("2d");
            if (mode === "head") {
                out.width = 64; out.height = 64;
                ctx.imageSmoothingEnabled = false;
                drawPart(ctx, 8, 8, 8, 8, 0, 0, 64, 64, false);
                drawPart(ctx, 40, 8, 8, 8, 0, 0, 64, 64, false);
            } else {
                const S = 8;
                out.width = 16 * S; out.height = 32 * S;
                ctx.imageSmoothingEnabled = false;
                ctx.fillStyle = "rgba(15, 23, 42, 0.14)";
                ctx.beginPath(); ctx.ellipse(8 * S, 31.2 * S, 5.2 * S, 0.8 * S, 0, 0, Math.PI * 2); ctx.fill();
                // Head + Hat
                drawPart(ctx, 8, 8, 8, 8, 4 * S, 0, 8 * S, 8 * S, false);
                drawPart(ctx, 40, 8, 8, 8, 4 * S, 0, 8 * S, 8 * S, false);
                // Torso + Jacket
                drawPart(ctx, 20, 20, 8, 12, 4 * S, 8 * S, 8 * S, 12 * S, false);
                if (is64) drawPart(ctx, 20, 36, 8, 12, 4 * S, 8 * S, 8 * S, 12 * S, false);
                // Right Arm + Sleeve
                drawPart(ctx, 44, 20, 4, 12, 0, 8 * S, 4 * S, 12 * S, false);
                if (is64) drawPart(ctx, 44, 36, 4, 12, 0, 8 * S, 4 * S, 12 * S, false);
                // Left Arm + Sleeve
                if (is64) {
                    drawPart(ctx, 36, 52, 4, 12, 12 * S, 8 * S, 4 * S, 12 * S, false);
                    drawPart(ctx, 52, 52, 4, 12, 12 * S, 8 * S, 4 * S, 12 * S, false);
                } else {
                    drawPart(ctx, 44, 20, 4, 12, 12 * S, 8 * S, 4 * S, 12 * S, true);
                }
                // Right Leg + Pant
                drawPart(ctx, 4, 20, 4, 12, 4 * S, 20 * S, 4 * S, 12 * S, false);
                if (is64) drawPart(ctx, 4, 36, 4, 12, 4 * S, 20 * S, 4 * S, 12 * S, false);
                // Left Leg + Pant
                if (is64) {
                    drawPart(ctx, 20, 52, 4, 12, 8 * S, 20 * S, 4 * S, 12 * S, false);
                    drawPart(ctx, 4, 52, 4, 12, 8 * S, 20 * S, 4 * S, 12 * S, false);
                } else {
                    drawPart(ctx, 4, 20, 4, 12, 8 * S, 20 * S, 4 * S, 12 * S, true);
                }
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
            if (CFG.store.customLogo) {
                navLogo.innerHTML = `<img src="${CFG.store.customLogo}" alt="${esc(CFG.store.shortLogo)}" style="height:26px;width:auto;display:block;">`;
            } else {
                navLogo.textContent = CFG.store.shortLogo || "JMC";
            }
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
        const fCopy = document.getElementById("foo
