// core.js – seul fichier qui initialise l’état partagé
window.SharingLoveStacyGame = {
    // état du jeu
    tap: 0.0,
    tapValue: 1.0,
    idleValue: 0.0,
    score: 0.0,

    // état du système de self care
    upgrading: false,
    currentKey: null,
    upgradeStart: 0,
    upgradeLength: 0,
    progressTimer: null,

    // méthode utilitaire pour mettre à jour le score affiché
    addScore(v) {
        this.score = Math.round((this.score + v) * 100) / 100;
        const el = document.getElementById('score');
        if (el) el.textContent = this.score.toFixed(2);
    }
};