const g = window.SharingLoveStacyGame;
const BOOSTS = [
    null,
    { tap: 0.01, idle: 0.01 },
    { tap: 0.04, idle: 0.04 },
    { tap: 0.11, idle: 0.11 },
    { tap: 0.25, idle: 0.25 },
    { tap: 0.55, idle: 0.55 }
];

const DURATIONS = {
    1: 24 * 60 * 60 * 1000,
    2: 3 * 24 * 60 * 60 * 1000,
    3: 7 * 24 * 60 * 60 * 1000,
    4: 14 * 24 * 60 * 60 * 1000,
    5: 30 * 24 * 60 * 60 * 1000
};

const CARES = [
    { name: "Self‑massage", key: "massage", level: 0, unlockTime: 0 },
    { name: "Méditer", key: "meditate", level: 0, unlockTime: 0 },
    { name: "Lire un livre", key: "read", level: 0, unlockTime: 0 }
];

function loadCares() {
    const raw = localStorage.getItem("selfCares");
    if (!raw) return;
    try {
        const saved = JSON.parse(raw);
        CARES.forEach(c => {
            const s = saved.find(x => x.key === c.key);
            if (s) {
                c.level = s.level;
                c.unlockTime = s.unlockTime;
            }
        });
        recalcBoosts();
    } catch (_) { }
}

function saveCares() {
    const data = CARES.map(c => ({
        key: c.key,
        level: c.level,
        unlockTime: c.unlockTime
    }));
    localStorage.setItem("selfCares", JSON.stringify(data));
}

function recalcBoosts() {
    g.tapValue = 1.0;
    g.idleValue = 0.0;
    CARES.forEach(c => {
        if (c.level > 0) {
            const b = BOOSTS[c.level];
            g.tapValue *= 1 + b.tap;
            g.idleValue *= 1 + b.idle;
        }
    });
}

function startUpgrade(key) {
    if (g.upgrading) return;
    const care = CARES.find(c => c.key === key);
    if (!care) return;
    if (care.level >= 5) return;
    const now = Date.now();
    if (now < care.unlockTime) return;

    g.upgrading = true;
    g.currentKey = key;
    g.upgradeStart = now;
    g.upgradeLength = DURATIONS[care.level + 1];
    disableAllButtons(true);
    renderCares();

    g.progressTimer = setInterval(updateProgress, 200);
}

function finishUpgrade() {
    clearInterval(g.progressTimer);
    const care = CARES.find(c => c.key === g.currentKey);
    if (!care) return;

    care.level += 1;
    if (care.level < 5) {
        care.unlockTime = Date.now() + DURATIONS[care.level];
    } else {
        care.unlockTime = Infinity;
    }

    const b = BOOSTS[care.level];
    g.tapValue *= 1 + b.tap;
    g.idleValue *= 1 + b.idle;

    g.upgrading = false;
    g.currentKey = null;
    disableAllButtons(false);
    saveCares();
    renderCares();
}

function updateProgress() {
    const elapsed = Date.now() - g.upgradeStart;
    const pct = Math.min(100, Math.round((elapsed / g.upgradeLength) * 100));
    const bar = document.querySelector(`.progress-fill[data-key="${g.currentKey}"]`);
    if (bar) bar.style.width = pct + "%";
    if (elapsed >= g.upgradeLength) finishUpgrade();
}

function cheatDivide() {
    if (!g.upgrading) return;
    const remaining = g.upgradeLength - (Date.now() - g.upgradeStart);
    const newRemaining = remaining / 1000; // divide by 1000 ms → seconds
    g.upgradeLength = (Date.now() - g.upgradeStart) + newRemaining;
}

function resetData() {
    localStorage.removeItem("selfCares");
    CARES.forEach(c => {
        c.level = 0;
        c.unlockTime = 0;
    });
    // Reset global game values (they exist on index.html)
    if (typeof score !== "undefined") g.score = 0;
    g.tapValue = 1.0;
    g.idleValue = 0.0;
    g.score = 0.0;

    const scoreEl = document.getElementById("score");
    if (scoreEl) scoreEl.textContent = g.score.toFixed(2);

    g.upgrading = false;
    g.currentKey = null;
    clearInterval(g.progressTimer);
    disableAllButtons(false);
    saveCares();
    renderCares();
}

function disableAllButtons(state) {
    document.querySelectorAll(".self-care-item button").forEach(b => {
        b.disabled = state;
    });
}

function formatTime(ms) {
    const total = Math.max(0, ms);
    const d = Math.floor(total / (24 * 60 * 60 * 1000));
    const h = Math.floor((total % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
    return `${d}j ${h}h`;
}

function renderCares() {
    const container = document.getElementById("selfCareList");
    if (!container) return;
    container.innerHTML = "";
    CARES.forEach(c => {
        const div = document.createElement("div");
        div.className = "self-care-item";

        const txt = document.createElement("span");
        txt.textContent = `${c.name} – Niveau ${c.level}`;

        const btn = document.createElement("button");
        btn.textContent = "Améliorer";
        btn.disabled = g.upgrading || c.level >= 5 || Date.now() < c.unlockTime;
        btn.onclick = () => startUpgrade(c.key);

        const bar = document.createElement("div");
        bar.className = "progress-bar";

        const fill = document.createElement("div");
        fill.className = "progress-fill";
        fill.dataset.key = c.key;
        fill.style.width = "0%";

        if (g.upgrading && g.currentKey === c.key) {
            bar.appendChild(fill);
        } else {
            bar.style.display = "none";
        }

        const time = document.createElement("span");
        time.textContent = c.level >= 5 ? "MAX" : formatTime(c.unlockTime - Date.now());

        div.append(txt, btn, bar, time);
        container.appendChild(div);
    });
}

/* ---------- DOM‑READY ---------- */
document.addEventListener("DOMContentLoaded", () => {
    loadCares();
    renderCares();

    const cheatBtn = document.getElementById("cheatBtn");
    if (cheatBtn) cheatBtn.addEventListener("click", cheatDivide);

    const resetBtn = document.getElementById("resetBtn");
    if (resetBtn) resetBtn.addEventListener("click", resetData);
});

/* Refresh UI every minute (helps the countdown timers) */
setInterval(renderCares, 60 * 1000);