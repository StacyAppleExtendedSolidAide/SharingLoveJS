/*
    By Stacy :
  ______                       _                    _          _             
 / _____) _                   ( )                  | |        (_)  _         
( (____ _| |_ _____  ____ _   |/ ___    _ _ _ _____| |__   ___ _ _| |_ _____ 
 \____ (_   _|____ |/ ___) | | |/___)  | | | | ___ |  _ \ /___) (_   _) ___ |
 _____) )| |_/ ___ ( (___| |_| |___ |  | | | | ____| |_) )___ | | | |_| ____|
(______/  \__)_____|\____)\__  (___/    \___/|_____)____/(___/|_|  \__)_____)
                         (____/                                              
                                             
    Date: 05 December 2025
*/


function bonusTap() {
    const g = window.SharingLoveStacyGame;
    g.tapValue *= 1.1;
    g.idleValue += 1;
}

function idleLove() {
    const g = window.SharingLoveStacyGame;
    g.addScore(g.idleValue);
}
setInterval(idleLove, 1000)

function onTap(event) {
    const g = window.SharingLoveStacyGame;
    g.addScore(g.tapValue);
    g.tap += 1;
    document.getElementById("score").innerHTML = g.score.toFixed(2);
    const sharedColor = randomFlagColor();
    spawnFloatingNumber(event, g.tapValue, sharedColor);
    spawnFloatingHeart(event, sharedColor);
    const heartSvg = document.getElementById("loveButton");
    void heartSvg.offsetWidth;
    heartSvg.classList.toggle("path-grey-stroke");
}

/**
 * Crée un cœur flottant.
 *
 * @param {MouseEvent} e          – événement de clic (coordonnées)
 * @param {string} [forcedColor] – couleur à appliquer (si fournie)
 */
function spawnFloatingHeart(e, forcedColor) {
    const container = document.getElementById("floatingHearts");
    if (!container) return;

    const x = e.clientX;
    const y = e.clientY;

    const heartEl = document.createElement("div");
    heartEl.classList.add("float-heart");
    heartEl.style.left = `${x}px`;
    heartEl.style.top = `${y}px`;

    const color = forcedColor || randomFlagColor();

    heartEl.innerHTML = `
        <svg viewBox="0 0 64 64" width="30" height="30"
             xmlns="http://www.w3.org/2000/svg">
            <path d="M32 58s-1-.5-2-1c-13-9-26-21-26-35
                     0-9 7-16 16-16 5 0 9 2 12 6
                     3-4 7-6 12-6 9 0 16 7 16 16
                     0 14-13 26-26 35-1 .5-2 1-2 1z"
                  fill="${color}" stroke="#000" stroke-width="2"/>
        </svg>`;

    const dx = (Math.random() - 0.5) * 1280;
    const dy = (Math.random() - 0.5) * 1280;
    const rot = (Math.random() - 0.5) * 720;

    heartEl.style.setProperty('--dx', `${dx}px`);
    heartEl.style.setProperty('--dy', `${dy}px`);
    heartEl.style.setProperty('--rot', `${rot}deg`);

    container.appendChild(heartEl);
    requestAnimationFrame(() => heartEl.classList.add("animate"));
    setTimeout(() => heartEl.remove(), 1200);
}

/**
 * Formate un nombre avec **maximum deux décimales**.
 * - 12.345 → "12.35"
 * - 12.300 → "12.3"
 * - 12.000 → "12"
 *
 * @param {number} v
 * @returns {string}
 */
function formatTwoDecimals(v) {
    return Number(v.toFixed(2)).toString();
}
/**
 * Crée le texte « +tapValue » qui flotte.
 *
 * @param {MouseEvent} e          – événement de clic (on le conserve pour la direction aléatoire)
 * @param {number} value          – valeur du tap (g.tapValue)
 * @param {string} [forcedColor] – couleur à appliquer (si fournie)
 */
function spawnFloatingNumber(e, value, forcedColor) {
    const container = document.getElementById("floatingHearts");
    if (!container) return;

    const scoreEl = document.getElementById("score");
    let startX = 0, startY = 0;

    if (scoreEl) {
        const rect = scoreEl.getBoundingClientRect();
        startX = rect.right + 30;
        startY = rect.top + rect.height / 2;
    } else {
        startX = e.clientX;
        startY = e.clientY;
    }

    const numEl = document.createElement("div");
    const formatted = formatTwoDecimals(value);
    numEl.classList.add("float-number");
    numEl.textContent = `+${formatted}`;
    numEl.style.left = `${startX}px`;
    numEl.style.top = `${startY}px`;

    const color = forcedColor || randomFlagColor();
    numEl.style.color = color;

    const dx = (Math.random() - 0.5) * 1280 / 2;
    const dy = (Math.random() - 0.5) * 1280 / 2;
    const rot = (Math.random() - 0.5) * 720;
    const halfRot = rot / 2;

    numEl.style.setProperty('--dx', `${dx}px`);
    numEl.style.setProperty('--dy', `${dy}px`);
    numEl.style.setProperty('--rot', `${halfRot}deg`);


    container.appendChild(numEl);
    requestAnimationFrame(() => numEl.classList.add("animate"));
    setTimeout(() => numEl.remove(), 1200);
}