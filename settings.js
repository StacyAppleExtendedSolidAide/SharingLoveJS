/**
 *     By Stacy
  ______                       _                    _          _             
 / _____) _                   ( )                  | |        (_)  _         
( (____ _| |_ _____  ____ _   |/ ___    _ _ _ _____| |__   ___ _ _| |_ _____ 
 \____ (_   _|____ |/ ___) | | |/___)  | | | | ___ |  _ \ /___) (_   _) ___ |
 _____) )| |_/ ___ ( (___| |_| |___ |  | | | | ____| |_) )___ | | | |_| ____|
(______/  \__)_____|\____)\__  (___/    \___/|_____)____/(___/|_|  \__)_____)
                         (____/                                              
                                             
    Date: 05 December 2025
 * @param {string[]} colors
 * @returns {string} 
 */
function buildCssLinearGradient(colors) {
    const n = colors.length;
    if (n === 0) return "none";
    const stops = colors.map((c, i) => {
        const pct = (n === 1) ? 0 : (i / (n - 1)) * 100;
        return `${c} ${pct}%`;
    }).join(", ");
    return `linear-gradient(to bottom, ${stops})`;
}
/* -------------------------------------------------------------------
   Each array contains the colors of a given pride flag
------------------------------------------------------------------- */
const FLAG_PALETTES = {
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
};

function buildLinearGradient(colors, id = "heartGrad") {
    const ns = "http://www.w3.org/2000/svg";
    const grad = document.createElementNS(ns, "linearGradient");
    grad.setAttribute("id", id);
    grad.setAttribute("x1", "0%");
    grad.setAttribute("y1", "0%");
    grad.setAttribute("x2", "100%");
    grad.setAttribute("y2", "0%");



    const n = colors.length;
    colors.forEach((col, i) => {
        const stop = document.createElementNS(ns, "stop");
        const offset = (n === 1) ? "0%" : `${(i / (n - 1)) * 100}%`;
        stop.setAttribute("offset", offset);
        stop.setAttribute("stop-color", col);
        grad.appendChild(stop);
    });
    return grad;

}

function randomFlagColor() {
    const selected = document.querySelector('input[name="flag"]:checked').value;
    const palette = FLAG_PALETTES[selected];
    if (!palette || palette.length === 0) return "#ffffff";
    const idx = Math.floor(Math.random() * palette.length);
    return palette[idx];
}

function updateBackHeartColorTransition() {
    const backHeartSvg = document.getElementById('backHeartPath');
    if (!backHeartSvg) return;
    const color = randomFlagColor();
    backHeartSvg.setAttribute('fill', color);
}


function applyPalette(paletteName) {
    const colors = FLAG_PALETTES[paletteName];
    if (!colors) return;
    localStorage.setItem('selectedPalette', paletteName);
    const app = document.getElementById("app");
    app.style.backgroundImage = buildCssLinearGradient(colors);
    const container = document.getElementById("gradientContainer");
    while (container.firstChild) container.removeChild(container.firstChild);
    container.appendChild(buildLinearGradient(colors));
    const heartPath = document.querySelector(".heart path");

    if (heartPath) {
        heartPath.setAttribute("fill", "url(#heartGrad)");
        //      updateBackHeartColor();
    }
}


function insertFlagPreviews() {
    const radios = document.querySelectorAll('input[name="flag"]');
    radios.forEach(radio => {
        const label = radio.parentNode;
        if (label.querySelector('.flag-preview')) return;

        const paletteName = radio.value;
        const colors = FLAG_PALETTES[paletteName] || [];
        if (colors.length === 0) return;

        const preview = document.createElement('span');
        preview.className = 'flag-preview';
        preview.style.display = 'inline-block';

        const n = colors.length;
        const stops = [];

        colors.forEach((c, i) => {
            const start = (i / n) * 100;
            const end = ((i + 1) / n) * 100;
            stops.push(`${c} ${start}%`);
            stops.push(`${c} ${end}%`);
        });

        preview.style.background = `linear-gradient(to bottom, ${stops.join(', ')})`;
        label.insertBefore(preview, label.firstChild);
    });
}

document.addEventListener("DOMContentLoaded", () => {
    const settingsBtn = document.getElementById("settingsBtn");
    const modal = document.getElementById("settingsModal");

    settingsBtn.addEventListener("click", () => {
        modal.style.display = (modal.style.display === "block") ? "none" : "block";
    });
    document.addEventListener("click", (e) => {
        if (!modal.contains(e.target) && e.target !== settingsBtn) {
            modal.style.display = "none";
        }
    });

    const savedPalette = localStorage.getItem('selectedPalette') || 'trans';
    const savedRadio = document.querySelector(`input[name="flag"][value="${savedPalette}"]`);
    if (savedRadio) savedRadio.checked = true;
    applyPalette(savedPalette);

    insertFlagPreviews();
    const backHeartPath = document.getElementById('backHeartPath');
    if (backHeartPath) {
        updateBackHeartColorTransition();
        if (!window._backHeartTimer) {
            window._backHeartTimer = setInterval(updateBackHeartColorTransition, 1000);
        }
    }

    const radios = document.querySelectorAll('input[name="flag"]');
    radios.forEach(r => r.addEventListener("change", (e) => {
        applyPalette(e.target.value);
        const backHeartPath = document.getElementById('backHeartPath');
        if (backHeartPath) {
            updateBackHeartColorTransition();
        }
        //        const backHeartPath = document.getElementById('backHeartPath');
        //       if (backHeartPath) {
        //           updateBackHeartColorTransition();
        //           setInterval(updateBackHeartColorTransition, 1000);
        //        }
    }));
});

//const savedPalette = localStorage.getItem('selectedPalette') || 'trans';
//applyPalette(savedPalette);


window.addEventListener('storage', (e) => {
    if (e.key === 'selectedPalette' && e.newValue) {
        applyPalette(e.newValue);
        const radio = document.querySelector(`input[name="flag"][value="${e.newValue}"]`);
        if (radio) radio.checked = true;
    }
});