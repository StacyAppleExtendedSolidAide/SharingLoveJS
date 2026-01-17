

window.SharingLoveStacyGame = window.SharingLoveStacyGame || {};
const g = window.SharingLoveStacyGame;

/* ---------- Palettes ---------- */
g.FLAG_PALETTES = {
    trans: ["#5BCEFA", "#F5A9B8", "#FFFFFF", "#F5A9B8", "#5BCEFA"],
    pride: ["#E40303", "#FF8C00", "#FFED00", "#008026", "#004CFF", "#732982"],
    bisexual: ["#D60270", "#D60270", "#9B4F96", "#0038A8", "#0038A8"],
    lesbian: ["#D52D00", "#EF7627", "#FF9A56", "#FFFFFF", "#D162A4", "#B55690", "#A30262"],
    pansexual: ["#FF218C", "#FFD800", "#21B1FF"],
    agender: ["#000000", "#BCC4C7", "#FFFFFF", "#B7F684", "#FFFFFF", "#BCC4C7", "#000000"],
    boyflux: ["#D8E9F8", "#6EACF5", "#033570", "#9FEDAC", "#033570", "#6EACF5", "#D8E9F8"],
    asexual: ["#000000", "#A3A3A3", "#FFFFFF", "#800080"],
    aromantic: ["#3DA542", "#A7D379", "#FFFFFF", "#A9A9A9", "#000000"],
    genderfluid: ["#FF76A4", "#FFFFFF", "#C011D7", "#000000", "#2F3CBE"]
};

/* ---------- Game state ---------- */
const GAME_KEY = "sharingLoveStacyGame";
const SAVED_GAME = JSON.parse(localStorage.getItem(GAME_KEY)) || {};
g.tap = SAVED_GAME.tap || 0;
g.tapValue = SAVED_GAME.tapValue || 1;
g.idleValue = SAVED_GAME.idleValue || 0;
g.score = SAVED_GAME.score || 0;
g.currentPaletteKey = SAVED_GAME.currentPaletteKey || localStorage.getItem("selectedPalette") || "trans";

/* ---------- Persistence ---------- */
g.saveGame = function () {
    const d = { tap: g.tap, tapValue: g.tapValue, idleValue: g.idleValue, score: g.score, currentPaletteKey: g.currentPaletteKey };
    localStorage.setItem(GAME_KEY, JSON.stringify(d));
};
g.addScore = function (v) {
    this.score += v;
    const el = document.getElementById("score");
    if (el) el.innerHTML = this.score.toFixed(2);
    this.saveGame();
};

/* ---------- colorSave ---------- */
const RADIO_TO_PALETTE_KEY = { 0: "trans", 1: "pride", 2: "bisexual", 3: "lesbian", 4: "pansexual", 5: "agender", 6: "boyflux", 7: "asexual", 8: "aromantic", 9: "genderfluid" };
window.colorSave = {
    selectedRadio: null,
    palettes: { backHeart: null, spawnFloatingNumber: null, spawnFloatingHeart: null, loveButton: null, linearGradient: null },
    init() {
        const s = localStorage.getItem("settingsRadio");
        this.selectedRadio = s !== null ? Number(s) : 0;
        this.applyPalette(this.getPaletteFromRadio(this.selectedRadio));
    },
    getPaletteFromRadio(i) {
        const k = RADIO_TO_PALETTE_KEY[i] || "trans";
        const raw = g.FLAG_PALETTES[k] || g.FLAG_PALETTES.trans;
        const p = raw[0] || "#fff";
        return { backHeart: p, spawnFloatingNumber: p, spawnFloatingHeart: p, loveButton: p, linearGradient: [raw[0] || "#fff", raw[1] || "#fff"] };
    },
    applyPalette(p) {
        Object.assign(this.palettes, p);
        document.documentElement.style.setProperty("--back-heart-color", p.backHeart);
        const love = document.querySelector('.loveButton');
        if (love) love.style.backgroundColor = p.loveButton;
        const grad = `linear-gradient(90deg,${p.linearGradient.join(',')})`;
        document.documentElement.style.setProperty("--linear-gradient", grad);
    },
    setRadio(i) {
        this.selectedRadio = i;
        localStorage.setItem("settingsRadio", i);
        this.applyPalette(this.getPaletteFromRadio(i));
    }
};

/* ---------- Helpers ---------- */
function buildCssLinearGradient(c) {
    if (!Array.isArray(c) || !c.length) return "none";
    const s = c.map((col, i) => `${col} ${(i / (c.length - 1)) * 100}%`).join(",");
    return `linear-gradient(to bottom,${s})`;
}
function buildSvgLinearGradient(c, id = "heartGrad") {
    const ns = "http://www.w3.org/2000/svg", g = document.createElementNS(ns, "linearGradient");
    g.setAttribute("id", id);
    g.setAttribute("x1", "0%"); g.setAttribute("y1", "0%");
    g.setAttribute("x2", "100%"); g.setAttribute("y2", "0%");
    c.forEach((col, i) => {
        const stop = document.createElementNS(ns, "stop");
        stop.setAttribute("offset", (i / (c.length - 1)) * 100 + "%");
        stop.setAttribute("stop-color", col);
        g.appendChild(stop);
    });
    return g;
}
function randomFlagColor() {
    const arr = g.FLAG_PALETTES[g.currentPaletteKey] || g.FLAG_PALETTES.trans;
    return arr[Math.floor(Math.random() * arr.length)];
}
(function () {
    // Index de la couleur courante dans la palette
    let idx = 0;

    // Retourne la palette active (déjà chargée dans g.FLAG_PALETTES)
    function currentPalette() {
        const key = g.currentPaletteKey || "trans";
        return g.FLAG_PALETTES[key] || g.FLAG_PALETTES.trans;
    }

    // Applique la couleur d'index `i` au back‑heart
    function applyColor(i) {
        const palette = currentPalette();
        const col = palette[i % palette.length];   // boucle sur la palette
        document.documentElement.style.setProperty("--back-heart-color", col);
    }

    // Fonction appelée par le timer
    window.updateBackHeartColorTransition = function () {
        applyColor(idx);
        idx = (idx + 1) % currentPalette().length;   // passe à la suivante
    };
})();
window.randomFlagColor = randomFlagColor;


/* ---------- Settings UI ---------- */
function generateFlagRadios() {
    const modal = document.getElementById("settingsModal");
    if (!modal) return;

    const cont = document.createElement("div");
    cont.id = "flagRadioContainer";

    const cur = localStorage.getItem("selectedPalette") || "trans";

    for (const k in g.FLAG_PALETTES) {
        const lbl = document.createElement("label");
        const inp = document.createElement("input");
        inp.type = "radio";
        inp.name = "flag";
        inp.value = k;
        if (k === cur) inp.checked = true;
        lbl.appendChild(inp);
        lbl.appendChild(document.createTextNode(` ${k.charAt(0).toUpperCase() + k.slice(1)}`));

        cont.appendChild(lbl);
    }

    const strong = modal.querySelector("strong");
    if (strong) modal.insertBefore(cont, strong.nextSibling);
    else modal.appendChild(cont);
}
function insertFlagPreviews() {
    document.querySelectorAll('input[name="flag"]').forEach(r => {
        const lbl = r.parentNode;
        if (lbl.querySelector(".flag-preview")) return; // déjà créé

        const cols = g.FLAG_PALETTES[r.value] || [];
        if (!cols.length) return;

        const pre = document.createElement("span");
        pre.className = "flag-preview";
        pre.style.display = "inline-block";


        const stops = [];
        const n = cols.length;
        cols.forEach((c, i) => {
            const start = (i / n) * 100;
            const end = ((i + 1) / n) * 100;
            stops.push(`${c} ${start}%`);
            stops.push(`${c} ${end}%`);
        });
        pre.style.background = `linear-gradient(to bottom, ${stops.join(", ")})`;

        lbl.insertBefore(pre, lbl.firstChild);
    });
}
function applyPalette(key) {
    const cols = g.FLAG_PALETTES[key];
    if (!cols) return;
    g.currentPaletteKey = key;
    localStorage.setItem("selectedPalette", key);
    if (typeof g.saveGame === "function") g.saveGame();
    document.body.style.background = buildCssLinearGradient(cols);
    const gradCont = document.getElementById("gradientContainer");
    if (gradCont) {
        while (gradCont.firstChild) gradCont.removeChild(gradCont.firstChild);
        gradCont.appendChild(buildSvgLinearGradient(cols));
    }
    const heartPath = document.querySelector(".heart path");
    if (heartPath) heartPath.setAttribute("fill", "url(#heartGrad)");
    const backHeartPath = document.getElementById("backHeartPath");
    if (backHeartPath) {
        const primary = (g.FLAG_PALETTES[key] && g.FLAG_PALETTES[key][0]);
        backHeartPath.setAttribute("stroke", primary);
    }
}

/* ---------- Storage sync ---------- */
window.addEventListener("storage", e => {
    // ----- palette change -----
    if (e.key === "selectedPalette" && e.newValue) {
        applyPalette(e.newValue);
        const rad = document.querySelector(`input[name="flag"][value="${e.newValue}"]`);
        if (rad) rad.checked = true;
    }

    // ----- score sync -----
    if (e.key === GAME_KEY && e.newValue) {
        try {
            const s = JSON.parse(e.newValue);
            g.score = s.score || 0;
            g.tap = s.tap || 0;
            const el = document.getElementById("score");
            if (el) el.innerHTML = g.score.toFixed(2);
        } catch (_) { }
    }
});

/* ---------- Init ---------- */
document.addEventListener("DOMContentLoaded", () => {
    colorSave.init();
    const storedKey = localStorage.getItem("selectedPalette");
    if (storedKey && storedKey !== colorSave.selectedRadio) {
        const idx = Object.keys(g.FLAG_PALETTES).indexOf(storedKey);
        if (idx >= 0) colorSave.setRadio(idx);
    }
    document.querySelectorAll('input[name="paletteChoice"]').forEach(r => {
        r.checked = Number(r.value) === colorSave.selectedRadio;
        r.addEventListener("change", e => colorSave.setRadio(Number(e.target.value)));
    });
    generateFlagRadios(); insertFlagPreviews();
    const savedPal = localStorage.getItem("selectedPalette") || "trans";
    applyPalette(savedPal);
    const savedRad = document.querySelector(`input[name="flag"][value="${savedPal}"]`);
    if (savedRad) savedRad.checked = true;
    const sb = document.getElementById("settingsBtn");
    const sm = document.getElementById("settingsModal");
    if (sb && sm) {
        sb.addEventListener("click", () => sm.style.display = sm.style.display === "block" ? "none" : "block");
        document.addEventListener("click", e => { if (sm.style.display === "block" && !sm.contains(e.target) && e.target !== sb) sm.style.display = "none"; });
    }
    const bh = document.getElementById("backHeartPath");
    if (bh && typeof updateBackHeartColorTransition === "function" && !window._backHeartTimer) window._backHeartTimer = setInterval(updateBackHeartColorTransition, 1000);
    document.querySelectorAll('input[name="flag"]').forEach(r => r.addEventListener("change", e => applyPalette(e.target.value)));
});

/* ---------- Game logic ---------- */
function bonusTap() { g.tapValue *= 1.1; g.idleValue += 1; }
function idleLove() { g.addScore(g.idleValue); }
setInterval(idleLove, 1000);
function onTap(e) {
    g.addScore(g.tapValue); g.tap++; g.saveGame();
    const col = randomFlagColor();
    spawnFloatingNumber(e, g.tapValue, col);
    spawnFloatingHeart(e, col);
    const sv = document.getElementById("loveButton");
    if (sv) { void sv.offsetWidth; sv.classList.toggle("path-grey-stroke"); }
}
function spawnFloatingHeart(e, col) {
    const c = document.getElementById("floatingHearts");
    if (!c) return;
    const el = document.createElement("div");
    el.className = "float-heart";
    el.style.left = `${e.clientX}px`; el.style.top = `${e.clientY}px`;
    el.innerHTML = `<svg viewBox="0 0 64 64" width="30" height="30" xmlns="http://www.w3.org/2000/svg"><path d="M32 58s-1-.5-2-1c-13-9-26-21-26-35 0-9 7-16 16-16 5 0 9 2 12 6 3-4 7-6 12-6 9 0 16 7 16 16 0 14-13 26-26 35-1 .5-2 1-2 1z" fill="${col}" stroke="#000" stroke-width="2"/></svg>`;
    const dx = (Math.random() - 0.5) * 1280, dy = (Math.random() - 0.5) * 1280, rot = (Math.random() - 0.5) * 720;
    el.style.setProperty('--dx', `${dx}px`);
    el.style.setProperty('--dy', `${dy}px`);
    el.style.setProperty('--rot', `${rot}deg`);
    c.appendChild(el);
    requestAnimationFrame(() => el.classList.add("animate"));
    setTimeout(() => el.remove(), 1200);
}
function formatTwoDecimals(v) { return Number(v.toFixed(2)).toString(); }
function spawnFloatingNumber(e, val, col) {
    const c = document.getElementById("floatingHearts");
    if (!c) return;
    const sc = document.getElementById("score");
    let x, y;
    if (sc) {
        const r = sc.getBoundingClientRect();
        x = r.right + 30; y = r.top + r.height / 2;
    } else { x = e.clientX; y = e.clientY; }
    const el = document.createElement("div");
    el.className = "float-number";
    el.textContent = `+${formatTwoDecimals(val)}`;
    el.style.left = `${x}px`; el.style.top = `${y}px`;
    el.style.color = col || randomFlagColor();
    const dx = (Math.random() - 0.5) * 640, dy = (Math.random() - 0.5) * 640, rot = (Math.random() - 0.5) * 720;
    el.style.setProperty('--dx', `${dx}px`);
    el.style.setProperty('--dy', `${dy}px`);
    el.style.setProperty('--rot', `${rot / 2}deg`);
    c.appendChild(el);
    requestAnimationFrame(() => el.classList.add("animate"));
    setTimeout(() => el.remove(), 1200);
}

/* ---------- Self‑care ---------- */
function loadCares() {
    const raw = localStorage.getItem("selfCares");
    if (!raw) return;
    try {
        const s = JSON.parse(raw);
        g.CARES.forEach(c => { const f = s.find(x => x.key === c.key); if (f) { c.level = f.level; c.unlockTime = f.unlockTime } });
        recalcBoosts();
    } catch { }
}
function saveCares() {
    const d = g.CARES.map(c => ({ key: c.key, level: c.level, unlockTime: c.unlockTime }));
    localStorage.setItem("selfCares", JSON.stringify(d));
}
function recalcBoosts() {
    g.tapValue = 1;
    g.idleValue = 0;
    g.CARES.forEach(c => {
        if (c.level > 0) {
            const b = g.BOOSTS[c.level];
            g.tapValue *= 1 + b.tap;
            g.idleValue *= 1 + b.idle;
        }
    });
}
function startUpgrade(k) {
    if (g.upgrading) return;
    const c = g.CARES.find(x => x.key === k);
    if (!c || c.level >= 5) return;
    const now = Date.now();
    if (now < c.unlockTime) return;
    g.upgrading = true; g.currentKey = k; g.upgradeStart = now; g.upgradeLength = g.DURATIONS[c.level + 1];
    disableAllButtons(true); renderCares(); g.progressTimer = setInterval(updateProgress, 200);
}
function finishUpgrade() {
    clearInterval(g.progressTimer);
    const c = g.CARES.find(x => x.key === g.currentKey);
    if (!c) return;
    c.level++;
    c.unlockTime = c.level < 5 ? Date.now() + g.DURATIONS[c.level] : Infinity;
    const b = g.BOOSTS[c.level];
    g.tapValue *= 1 + b.tap; g.idleValue *= 1 + b.idle;
    g.upgrading = false; g.currentKey = null; disableAllButtons(false); saveCares(); renderCares();
}
function updateProgress() {
    const elapsed = Date.now() - g.upgradeStart;
    const pct = Math.min(100, Math.round(elapsed / g.upgradeLength * 100));
    const bar = document.querySelector(`.progress-fill[data-key="${g.currentKey}"]`);
    if (bar) bar.style.width = pct + "%";
    if (elapsed >= g.upgradeLength) finishUpgrade();
}
function cheatDivide() {
    if (!g.upgrading) return;
    const remain = g.upgradeLength - (Date.now() - g.upgradeStart);
    g.upgradeLength = Date.now() - g.upgradeStart + remain / 1000;
}
function resetData() {
    localStorage.removeItem("selfCares");
    g.CARES.forEach(c => { c.level = 0; c.unlockTime = 0 });
    g.tapValue = 1; g.idleValue = 0; g.score = 0;
    const el = document.getElementById("score");
    if (el) el.textContent = "0.00";
    g.upgrading = false; g.currentKey = null; clearInterval(g.progressTimer);
    disableAllButtons(false); saveCares(); renderCares();
}
function disableAllButtons(st) { document.querySelectorAll(".self-care-item button").forEach(b => b.disabled = st); }
function formatTime(ms) {
    const d = Math.floor(ms / (24 * 60 * 60 * 1000));
    const h = Math.floor((ms % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
    return `${d}j ${h}h`;
}
function renderCares() {
    const c = document.getElementById("selfCareList");
    if (!c) return;
    c.innerHTML = "";
    g.CARES.forEach(item => {
        const div = document.createElement("div"); div.className = "self-care-item";
        const txt = document.createElement("span"); txt.textContent = `${item.name} – Niveau ${item.level}`;
        const btn = document.createElement("button"); btn.textContent = "Améliorer";
        btn.disabled = g.upgrading || item.level >= 5 || Date.now() < item.unlockTime;
        btn.onclick = () => startUpgrade(item.key);
        const bar = document.createElement("div"); bar.className = "progress-bar";
        const fill = document.createElement("div"); fill.className = "progress-fill"; fill.dataset.key = item.key; fill.style.width = "0%";
        if (g.upgrading && g.currentKey === item.key) bar.appendChild(fill); else bar.style.display = "none";
        const time = document.createElement("span");
        time.textContent = item.level >= 5 ? "MAX" : formatTime(item.unlockTime - Date.now());
        div.append(txt, btn, bar, time);
        c.appendChild(div);
    });
}

/* ---------- Profile / QR ---------- */
function encrypt(t) { return CryptoJS.AES.encrypt(t, ENCRYPTION_KEY).toString(); }
function decrypt(t) {
    try {
        const e = CryptoJS.AES.decrypt(t, ENCRYPTION_KEY);
        return e.toString(CryptoJS.enc.Utf8);
    } catch { return null; }
}
function drawQr(canvas, data) {
    QRCode.toCanvas(canvas, data, { width: 180, margin: 1 }, err => { if (err) console.error(err); });
}

/* ---------- Profile handling ---------- */
const avatarSelect = document.getElementById("avatarSelect");
const pseudoInput = document.getElementById("pseudoInput");
const flagRadios = document.querySelectorAll('input[name="profileFlag"]');
const validateBtn = document.getElementById("validateProfileBtn");
const qrCanvas = document.getElementById("qrCanvas");
const textCode = document.getElementById("textCode");
const copyArea = document.getElementById("copyArea");
const copyBtn = document.getElementById("copyBtn");
const creationSection = document.getElementById("creationSection");
const profileSection = document.getElementById("profileSection");
const profileDisplay = document.getElementById("profileDisplay");
const heartInventoryEl = document.getElementById("heartInventory");
const useHeartBtn = document.getElementById("useHeartBtn");
const editProfileBtn = document.getElementById("editProfileBtn");
let profile = null;

function getSelectedFlag() {
    const r = document.querySelector('input[name="profileFlag"]:checked');
    return r ? r.value : "trans";
}
function generatePlainProfile() {
    const av = avatarSelect.value;
    const fl = getSelectedFlag();
    const pn = pseudoInput.value.trim() || "Anonymous";
    return `${av}|${fl}|${pn}`;
}
function loadProfile() {
    const cipher = localStorage.getItem("lumo_profile_cipher");
    const plain = localStorage.getItem("lumo_profile_plain");
    if (!cipher || !plain) return false;
    const [av, fl, pn] = plain.split("|");
    profile = { avatar: av, flag: fl, pseudo: pn };
    creationSection.style.display = "none";
    profileSection.style.display = "block";
    profileDisplay.innerHTML = "";
    const avEl = document.createElement("span");
    avEl.textContent = av; avEl.style.marginRight = "4px";
    const pnEl = document.createElement("span");
    pnEl.textContent = pn; pnEl.style.marginRight = "8px";
    profileDisplay.appendChild(avEl);
    profileDisplay.appendChild(pnEl);
    profileDisplay.appendChild(createFlagPreview(fl));
    drawQr(qrCanvas, cipher);
    textCode.textContent = cipher;
    copyArea.value = cipher;
    return true;
}
function saveProfile() {
    const plain = generatePlainProfile();
    const cipher = encrypt(plain);
    localStorage.setItem("lumo_profile_plain", plain);
    localStorage.setItem("lumo_profile_cipher", cipher);
    return cipher;
}
validateBtn.addEventListener("click", () => {
    const cipher = saveProfile();
    const [av, fl, pn] = generatePlainProfile().split("|");
    profile = { avatar: av, flag: fl, pseudo: pn };
    creationSection.style.display = "none";
    profileSection.style.display = "block";
    profileDisplay.textContent = `${av} ${pn} (${fl})`;
    drawQr(qrCanvas, cipher);
    textCode.textContent = cipher;
    copyArea.value = cipher;
});
copyBtn.addEventListener("click", () => { copyArea.select(); document.execCommand("copy"); });
function editProfile() {
    profile = null;
    localStorage.removeItem("lumo_profile_plain");
    localStorage.removeItem("lumo_profile_cipher");
    creationSection.style.display = "block";
    profileSection.style.display = "none";
}
editProfileBtn.onclick = editProfile;

/* ---------- Heart inventory ---------- */
function updateHeartInventory() {
    const cnt = parseInt(localStorage.getItem("lumo_hearts") || "0", 10);
    heartInventoryEl.textContent = cnt;
    useHeartBtn.disabled = cnt === 0;
}
function addHearts(n) {
    const cur = parseInt(localStorage.getItem("lumo_hearts") || "0", 10);
    localStorage.setItem("lumo_hearts", cur + n);
    updateHeartInventory();
}
useHeartBtn.onclick = () => {
    const cur = parseInt(localStorage.getItem("lumo_hearts") || "0", 10);
    if (cur <= 0) return;
    g.score = Math.round(g.score * 1.10 * 100) / 100;
    const se = document.getElementById("score");
    if (se) se.textContent = g.score.toFixed(2);
    localStorage.setItem("lumo_score", g.score);
    localStorage.setItem("lumo_hearts", cur - 1);
    updateHeartInventory();
};

/* ---------- Friends handling ---------- */
const scanFriendBtn = document.getElementById("scanFriendBtn");
const qrFriendFile = document.getElementById("qrFriendFile");
const pasteFriendBtn = document.getElementById("pasteFriendBtn");
const friendCodePaste = document.getElementById("friendCodePaste");
const friendsList = document.getElementById("friendsList");
const noFriendsMsg = document.getElementById("noFriendsMsg");
const FRIENDS_KEY = "lumo_friends";
let friends = JSON.parse(localStorage.getItem(FRIENDS_KEY) || "[]");
function saveFriends() { localStorage.setItem(FRIENDS_KEY, JSON.stringify(friends)); }
function createFlagPreview(key) {
    const colors = g.FLAG_PALETTES[key] || [];
    const span = document.createElement("span");
    span.className = "flag-preview";
    span.style.display = "inline-block";
    if (colors.length) {
        const stops = [];
        const n = colors.length;
        colors.forEach((c, i) => { stops.push(`${c} ${(i / n) * 100}%`); stops.push(`${c} ${((i + 1) / n) * 100}%`); });
        span.style.background = `linear-gradient(to right,${stops.join(",")})`;
    }
    return span;
}
function renderFriends() {
    friendsList.innerHTML = "";
    if (friends.length === 0) { noFriendsMsg.style.display = "block"; return; }
    noFriendsMsg.style.display = "none";
    friends.forEach((f, i) => {
        const li = document.createElement("li");
        li.dataset.id = i;
        const av = document.createElement("span");
        av.textContent = f.avatar; av.style.marginRight = "4px";
        const pn = document.createElement("span");
        pn.textContent = f.pseudo; pn.style.marginRight = "8px";
        li.appendChild(av);
        li.appendChild(pn);
        li.appendChild(createFlagPreview(f.flag));
        const btn = document.createElement("button");
        btn.className = "sendHeartBtn";
        btn.textContent = "Envoyer des cœurs";
        btn.onclick = () => openSendHeart(i);
        li.append(" ", btn);
        friendsList.appendChild(li);
    });
}
function addFriendFromCipher(code) {
    const plain = decrypt(code);
    if (!plain) { alert("Code ami invalide ou corrompu"); return; }
    const [av, fl, pn] = plain.split("|");
    if (!av || !fl || !pn) { alert("Code incomplet"); return; }
    if (friends.some(f => f.avatar === av && f.pseudo === pn)) { alert("Ami déjà présent"); return; }
    friends.push({ avatar: av, flag: fl, pseudo: pn });
    saveFriends(); renderFriends();
}
scanFriendBtn.onclick = () => qrFriendFile.click();
qrFriendFile.onchange = e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement("canvas");
            canvas.width = img.width; canvas.height = img.height;
            const ctx = canvas.getContext("2d");
            ctx.drawImage(img, 0, 0);
            const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const qr = jsQR(data.data, canvas.width, canvas.height);
            if (qr) addFriendFromCipher(qr.data);
            else alert("Aucun QR‑code détecté.");
        };
        img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
};
pasteFriendBtn.onclick = () => { const code = friendCodePaste.value.trim(); if (code) addFriendFromCipher(code); };

/* ---------- Send hearts ---------- */
const sendHeartSection = document.getElementById("sendHeartSection");
const targetFriendName = document.getElementById("targetFriendName");
const heartSlider = document.getElementById("heartSlider");
const heartCountSpan = document.getElementById("heartCount");
const confirmSendBtn = document.getElementById("confirmSendBtn");
const cancelSendBtn = document.getElementById("cancelSendBtn");
let currentTargetIdx = null;
function openSendHeart(idx) {
    if (!profile) { alert("Créez votre profil avant d’envoyer des cœurs."); return; }
    const fr = friends[idx];
    if (fr.pseudo === profile.pseudo && fr.avatar === profile.avatar) { alert("Impossible d’envoyer des cœurs à soi‑même."); return; }
    const inv = parseInt(localStorage.getItem("lumo_hearts") || "0", 10);
    if (inv === 0) { alert("Vous n’avez aucun cœur à offrir."); return; }
    currentTargetIdx = idx;
    targetFriendName.textContent = `${fr.avatar} ${fr.pseudo}`;
    heartSlider.value = 1;
    heartCountSpan.textContent = "1";
    sendHeartSection.style.display = "block";
}
heartSlider.oninput = () => { heartCountSpan.textContent = heartSlider.value; };
cancelSendBtn.onclick = () => { sendHeartSection.style.display = "none"; currentTargetIdx = null; };
confirmSendBtn.onclick = () => {
    const nb = parseInt(heartSlider.value, 10);
    const inv = parseInt(localStorage.getItem("lumo_hearts") || "0", 10);
    if (nb > inv) { alert("Pas assez de cœurs."); return; }
    const fr = friends[currentTargetIdx];
    const payload = `${fr.avatar}|${fr.flag}|${fr.pseudo}|${nb}`;
    const cipher = encrypt(payload);
    drawQr(giftQrCanvas, cipher);
    giftCipher.textContent = cipher;
    giftQrSection.style.display = "block";
    addHearts(-nb);
    const sent = JSON.parse(localStorage.getItem("lumo_sentGifts") || "[]");
    sent.push({ to: fr.pseudo, nb, timestamp: Date.now() });
    localStorage.setItem("lumo_sentGifts", JSON.stringify(sent));
    sendHeartSection.style.display = "none";
    currentTargetIdx = null;
};

/* ---------- Receive gifts ---------- */
const scanGiftBtn = document.getElementById("scanGiftBtn");
const qrGiftFile = document.getElementById("qrGiftFile");
const pasteGiftBtn = document.getElementById("pasteGiftBtn");
const giftCodePaste = document.getElementById("giftCodePaste");
function handleReceivedGift(code) {
    const plain = decrypt(code);
    if (!plain) { alert("Code cadeau invalide"); return; }
    const parts = plain.split("|");
    if (parts.length !== 4) { alert("Format incorrect"); return; }
    const [av, fl, pn, nbStr] = parts;
    const nb = parseInt(nbStr, 10);
    if (isNaN(nb) || nb < 1) { alert("Nombre de cœurs invalide"); return; }
    if (profile && av === profile.avatar && pn === profile.pseudo) { alert("Impossible de s’envoyer des cœurs à soi‑même."); return; }
    addHearts(nb);
    alert(`Vous avez reçu ${nb} cœur(s) de ${pn}.`);
}
scanGiftBtn.onclick = () => qrGiftFile.click();
qrGiftFile.onchange = e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement("canvas");
            canvas.width = img.width; canvas.height = img.height;
            const ctx = canvas.getContext("2d");
            ctx.drawImage(img, 0, 0);
            const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const qr = jsQR(data.data, canvas.width, canvas.height);
            if (qr) handleReceivedGift(qr.data);
            else alert("Aucun QR‑code détecté.");
        };
        img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
};
pasteGiftBtn.onclick = () => { const code = giftCodePaste.value.trim(); if (code) handleReceivedGift(code); };

/* ---------- Quêtes ---------- */
const QUEST_STEPS = [111, 222, 333, 444, 555, 666, 777, 888, 999, 1111];
let completedQuests = JSON.parse(localStorage.getItem("completedQuests") || "[]");
function loadQuests() {
    questList.innerHTML = "";
    QUEST_STEPS.forEach(step => {
        const li = document.createElement("li");
        const done = completedQuests.includes(step);
        li.textContent = `Clique ${step} fois → ${done ? "✅" : "❌"} – Débloque ${step === 1111 ? 15 : step / 111} cœur(s)`;
        if (!done) {
            const btn = document.createElement("button");
            btn.textContent = "Valider";
            btn.onclick = () => claimQuest(step);
            li.append(" ", btn);
        }
        questList.appendChild(li);
    });
}
function claimQuest(target) {
    if (g.tap >= target) {
        completedQuests.push(target);
        localStorage.setItem("completedQuests", JSON.stringify(completedQuests));
        const hearts = target === 1111 ? 15 : target / 111;
        addHearts(hearts);
        alert(`Quête ${target} validée ! Vous recevez ${hearts} cœur(s).`);
        loadQuests();
    } else {
        alert(`Atteignez ${target} clics avant de valider.`);
    }
}

/* ---------- Final init ---------- */
document.addEventListener("DOMContentLoaded", () => {
    if (!loadProfile()) creationSection.style.display = "block";
    updateHeartInventory();
    renderFriends();
    loadQuests();
});