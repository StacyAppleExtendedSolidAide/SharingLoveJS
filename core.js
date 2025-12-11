// core.js – All Objects sits in the same place. They'll be call elsewere using
// const g = window.SharingLoveStacyGame;
// But only inside functions (and at settings.js top.)
const initialPaletteKey = localStorage.getItem('selectedPalette') || 'trans';
function getColorsByKey(key) {
    const palettes = window.SharingLoveStacyGame ? window.SharingLoveStacyGame.FLAG_PALETTES : {};
    return palettes[key] || [];
}
window.SharingLoveStacyGame = {
    // Game state
    tap: 0.0,
    tapValue: 1.0,
    idleValue: 0.0,
    score: 0.0,
    currentPaletteKey: initialPaletteKey,
    currentFlagColors: [],
    FLAG_PALETTES: {
        trans: [
            "#5BCEFA",
            "#F5A9B8",
            "#FFFFFF",
            "#F5A9B8",
            "#5BCEFA"
        ],
        pride: [
            "#E40303",
            "#FF8C00",
            "#FFED00",
            "#008026",
            "#004CFF",
            "#732982"
        ],
        bisexual: [
            "#D60270",
            "#D60270",
            "#9B4F96",
            "#0038A8",
            "#0038A8"
        ],
        lesbian: [
            "#D52D00",
            "#EF7627",
            "#FF9A56",
            "#FFFFFF",
            "#D162A4",
            "#B55690",
            "#A30262"
        ],
        pansexual: [
            "#FF218C",
            "#FFD800",
            "#21B1FF"
        ],
        agender: [
            "#000000",
            "#BCC4C7",
            "#FFFFFF",
            "#B7F684",
            "#FFFFFF",
            "#BCC4C7",
            "#000000"
        ],
        boyflux: [
            "#D8E9F8",
            "#6EACF5",
            "#033570",
            "#9FEDAC",
            "#033570",
            "#6EACF5",
            "#D8E9F8",
        ],
        asexual: [
            "#000000",
            "#A3A3A3",
            "#FFFFFF",
            "#800080",
        ],
        aromantic: [
            "#3DA542",
            "#A7D379",
            "#FFFFFF",
            "#A9A9A9",
            "#000000",
        ],
        genderfluid: [
            "#FF76A4",
            "#FFFFFF",
            "#C011D7",
            "#000000",
            "#2F3CBE",
        ]
    },

    // self care state
    upgrading: false,
    currentKey: null,
    upgradeStart: 0,
    upgradeLength: 0,
    progressTimer: null,

    BOOSTS: [
        null,
        { tap: 0.01, idle: 0.01 },
        { tap: 0.04, idle: 0.04 },
        { tap: 0.11, idle: 0.11 },
        { tap: 0.25, idle: 0.25 },
        { tap: 0.55, idle: 0.55 }
    ],

    DURATIONS: {
        1: 24 * 60 * 60 * 1000,
        2: 3 * 24 * 60 * 60 * 1000,
        3: 7 * 24 * 60 * 60 * 1000,
        4: 14 * 24 * 60 * 60 * 1000,
        5: 30 * 24 * 60 * 60 * 1000
    },

    CARES: [
        { name: "Self‑massage", key: "massage", level: 0, unlockTime: 0 },
        { name: "Méditer", key: "meditate", level: 0, unlockTime: 0 },
        { name: "Lire un livre", key: "read", level: 0, unlockTime: 0 }
    ],


    // Score state
    addScore(v) {
        this.score = Math.round((this.score + v) * 100) / 100;
        const el = document.getElementById('score');
        if (el) el.textContent = this.score.toFixed(2);
    }
};