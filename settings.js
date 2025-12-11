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
//!\ _________________Warning : const g sits only here or inside functions. 
//!\ _________________This is used for color synergy.
const g = window.SharingLoveStacyGame;
//!\ _________________Right now, it's the best option I've found to keep same color evrywere.

function buildCssLinearGradient(colors) {
    const g = window.SharingLoveStacyGame;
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

function buildLinearGradient(colors, id = "heartGrad") {
    const g = window.SharingLoveStacyGame;
    const ns = "http://www.w3.org/2000/svg";
    const grad = document.createElementNS(ns, "linearGradient");
    grad.setAttribute("id", id);
    grad.setAttribute("x1", "0%");
    grad.setAttribute("y1", "0%");
    grad.setAttribute("x2", "100%");
    grad.setAttribute("y2", "0%");



    const n = colors.length;
    colors.forEach((col, i) => {
        const g = window.SharingLoveStacyGame;
        const stop = document.createElementNS(ns, "stop");
        const offset = (n === 1) ? "0%" : `${(i / (n - 1)) * 100}%`;
        stop.setAttribute("offset", offset);
        stop.setAttribute("stop-color", col);
        grad.appendChild(stop);
    });
    return grad;

}

function randomFlagColor() {
    const g = window.SharingLoveStacyGame;
    const colors = g.FLAG_PALETTES[g.currentPaletteKey];
    const safeColors = colors && colors.length > 0 ? colors : g.FLAG_PALETTES.trans;
    return safeColors[Math.floor(Math.random() * safeColors.length)];
}

window.randomFlagColor = randomFlagColor;
/**
 * Apply select color pal
 * @param {string} flagKey 
 */
function applyPalette(flagKey) {
    const g = window.SharingLoveStacyGame;
    const colors = g.FLAG_PALETTES[flagKey];
    if (!colors) return;

    g.currentPaletteKey = flagKey;
    localStorage.setItem('selectedPalette', flagKey);

    const gradient = buildCssLinearGradient(colors);
    document.body.style.background = gradient;
    const container = document.getElementById("gradientContainer");
    const heartPath = document.querySelector(".heart path");
    if (container) {
        while (container.firstChild) container.removeChild(container.firstChild);
        container.appendChild(buildLinearGradient(colors));
    }

    if (heartPath) {
        heartPath.setAttribute("fill", "url(#heartGrad)");
    }
    updateBackHeartColorTransition();
}
window.applyPalette = applyPalette;


function updateBackHeartColorTransition() {
    const g = window.SharingLoveStacyGame;
    const backHeartSvg = document.getElementById('backHeartPath');
    if (!backHeartSvg) return;
    const color = randomFlagColor();
    backHeartSvg.setAttribute('fill', color);
}


//function applyPalette(paletteName) {
//   const colors = FLAG_PALETTES[paletteName];
//   if (!colors) return;
//   localStorage.setItem('selectedPalette', paletteName);
//   const app = document.getElementById("app");
//   app.style.backgroundImage = buildCssLinearGradient(colors);
//   const container = document.getElementById("gradientContainer");
//   while (container.firstChild) container.removeChild(container.firstChild);
//   container.appendChild(buildLinearGradient(colors));
//   const heartPath = document.querySelector(".heart path");
//
//    if (heartPath) {
//        heartPath.setAttribute("fill", "url(#heartGrad)");
//        //      updateBackHeartColor();
//    }
//}


function insertFlagPreviews() {
    const g = window.SharingLoveStacyGame;
    const radios = document.querySelectorAll('input[name="flag"]');
    radios.forEach(radio => {
        const label = radio.parentNode;
        if (label.querySelector('.flag-preview')) return;

        const paletteName = radio.value;
        const colors = g.FLAG_PALETTES[paletteName] || [];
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
    const g = window.SharingLoveStacyGame;
    const savedPaletteKey = localStorage.getItem('selectedPalette') || 'trans';
    applyPalette(savedPaletteKey);
    const savedRadio = document.querySelector(`input[name="flag"][value="${savedPaletteKey}"]`);

    if (savedRadio) savedRadio.checked = true;
    insertFlagPreviews();
    const backHeartPath = document.getElementById('backHeartPath');

    if (backHeartPath) {
        if (!window._backHeartTimer) {
            window._backHeartTimer = setInterval(updateBackHeartColorTransition, 1000);
        }
    }

    const radios = document.querySelectorAll('input[name="flag"]');
    radios.forEach(r => r.addEventListener("change", (e) => {
        applyPalette(e.target.value);

    }));
    const settingsBtn = document.getElementById('settingsBtn');
    const settingsModal = document.getElementById('settingsModal');

    if (settingsBtn && settingsModal) {
        settingsBtn.addEventListener('click', () => {
            if (settingsModal.style.display === 'block') {
                settingsModal.style.display = 'none';
            } else {
                settingsModal.style.display = 'block';
            }
        });

        document.addEventListener('click', (e) => {
            if (settingsModal.style.display === 'block' &&
                !settingsModal.contains(e.target) &&
                e.target !== settingsBtn) {
                settingsModal.style.display = 'none';
            }
        });
    }
});

//const savedPalette = localStorage.getItem('selectedPalette') || 'trans';
//applyPalette(savedPalette);


window.addEventListener('storage', (e) => {
    const g = window.SharingLoveStacyGame;
    if (e.key === 'selectedPalette' && e.newValue) {
        applyPalette(e.newValue);
        const radio = document.querySelector(`input[name="flag"][value="${e.newValue}"]`);
        if (radio) radio.checked = true;
    }
});