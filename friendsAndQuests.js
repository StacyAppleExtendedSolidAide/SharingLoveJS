const ENCRYPTION_KEY = "LumoFriendKey2025"
function encrypt(t) { return CryptoJS.AES.encrypt(t, ENCRYPTION_KEY).toString() }
function decrypt(t) { try { const e = CryptoJS.AES.decrypt(t, ENCRYPTION_KEY); return e.toString(CryptoJS.enc.Utf8) } catch (t) { return null } }
function drawQr(t, e) { QRCode.toCanvas(t, e, { width: 180, margin: 1 }, t => { if (t) console.error(t) }) }

const avatarSelect = document.getElementById("avatarSelect")
const pseudoInput = document.getElementById("pseudoInput")
const flagRadios = document.querySelectorAll('input[name="flag"]')
const validateBtn = document.getElementById("validateProfileBtn")
const qrCanvas = document.getElementById("qrCanvas")
const textCode = document.getElementById("textCode")
const copyArea = document.getElementById("copyArea")
const copyBtn = document.getElementById("copyBtn")
const creationSection = document.getElementById("creationSection")
const profileSection = document.getElementById("profileSection")
const profileDisplay = document.getElementById("profileDisplay")
const heartInventoryEl = document.getElementById("heartInventory")
const useHeartBtn = document.getElementById("useHeartBtn")
const editProfileBtn = document.getElementById("editProfileBtn")
const scanFriendBtn = document.getElementById("scanFriendBtn")
const qrFriendFile = document.getElementById("qrFriendFile")
const pasteFriendBtn = document.getElementById("pasteFriendBtn")
const friendCodePaste = document.getElementById("friendCodePaste")
const friendsList = document.getElementById("friendsList")
const noFriendsMsg = document.getElementById("noFriendsMsg")
const sendHeartSection = document.getElementById("sendHeartSection")
const targetFriendName = document.getElementById("targetFriendName")
const heartSlider = document.getElementById("heartSlider")
const heartCountSpan = document.getElementById("heartCount")
const confirmSendBtn = document.getElementById("confirmSendBtn")
const cancelSendBtn = document.getElementById("cancelSendBtn")
const giftQrCanvas = document.getElementById("giftQrCanvas")
const giftCipher = document.getElementById("giftCipher")
const copyGiftBtn = document.getElementById("copyGiftBtn")
const giftQrSection = document.getElementById("giftQrSection")
const scanGiftBtn = document.getElementById("scanGiftBtn")
const qrGiftFile = document.getElementById("qrGiftFile")
const pasteGiftBtn = document.getElementById("pasteGiftBtn")
const giftCodePaste = document.getElementById("giftCodePaste")
const questList = document.getElementById("questList")
const FRIENDS_KEY = "lumo_friends"
let friends = JSON.parse(localStorage.getItem(FRIENDS_KEY) || "[]")
function saveFriends() { localStorage.setItem(FRIENDS_KEY, JSON.stringify(friends)) }
function renderFriends() {
    friendsList.innerHTML = ""
    if (friends.length === 0) { noFriendsMsg.style.display = "block"; return }
    noFriendsMsg.style.display = "none"
    friends.forEach((f, i) => {
        const li = document.createElement("li")
        li.dataset.id = i
        const info = document.createElement("span")
        info.className = "friendInfo"
        li.innerHTML = "";
        const avatarEl = document.createElement('span');
        avatarEl.textContent = f.avatar;
        avatarEl.style.marginRight = '4px';
        li.appendChild(avatarEl);

        const pseudoEl = document.createElement('span');
        pseudoEl.textContent = f.pseudo;
        pseudoEl.style.marginRight = '8px';
        li.appendChild(pseudoEl);

        li.appendChild(createFlagPreview(f.flag));

        li.append(" ", btn); const btn = document.createElement("button")
        btn.className = "sendHeartBtn"
        btn.textContent = "Envoyer des cœurs"
        btn.onclick = () => openSendHeart(i)
        li.append(info, " ", btn)
        friendsList.appendChild(li)
    })
}
function addFriendFromCipher(t) {
    const e = decrypt(t)
    if (!e) { alert("Code ami invalide ou corrompu"); return }
    const [n, a, r] = e.split("|")
    if (!n || !a || !r) { alert("Le code ne contient pas toutes les informations attendues."); return }
    if (friends.some(f => f.pseudo === r && f.avatar === n)) { alert("Cet ami est déjà dans votre liste."); return }
    friends.push({ avatar: n, flag: a, pseudo: r })
    saveFriends()
    renderFriends()
}
scanFriendBtn.onclick = () => qrFriendFile.click()
qrFriendFile.onchange = e => {
    const t = e.target.files[0]
    if (!t) return
    const n = new FileReader
    n.onload = o => {
        const r = new Image
        r.onload = () => {
            const i = document.createElement("canvas")
            i.width = r.width; i.height = r.height
            const s = i.getContext("2d")
            s.drawImage(r, 0, 0)
            const l = s.getImageData(0, 0, i.width, i.height)
            const c = jsQR(l.data, i.width, i.height)
            c ? addFriendFromCipher(c.data) : alert("Aucun QR‑code détecté.")
        }
        r.src = o.target.result
    }
    n.readAsDataURL(t)
}
pasteFriendBtn.onclick = () => {
    const t = friendCodePaste.value.trim()
    if (t) addFriendFromCipher(t)
}
function getSelectedFlag() { const t = document.querySelector('input[name="profileFlag"]:checked'); return t ? t.value : "trans" }
function generatePlainProfile() { const t = avatarSelect.value, n = getSelectedFlag(), e = pseudoInput.value.trim() || "Anonymous"; return `${t}|${n}|${e}` }
function loadProfile() {
    const cipher = localStorage.getItem("lumo_profile_cipher")
    const plain = localStorage.getItem("lumo_profile_plain")
    if (!cipher || !plain) return false
    const [avatar, flag, pseudo] = plain.split("|")
    profile = { avatar, flag, pseudo }
    creationSection.style.display = "none"
    profileSection.style.display = "block"
    profileDisplay.innerHTML = "";

    const avatarEl = document.createElement('span');
    avatarEl.textContent = avatar;
    avatarEl.style.marginRight = '4px';
    profileDisplay.appendChild(avatarEl);

    const pseudoEl = document.createElement('span');
    pseudoEl.textContent = pseudo;
    pseudoEl.style.marginRight = '8px';
    profileDisplay.appendChild(pseudoEl);

    profileDisplay.appendChild(createFlagPreview(flag));
    drawQr(qrCanvas, cipher)
    textCode.textContent = cipher
    copyArea.value = cipher
    return true
}
function saveProfile() {
    const plain = generatePlainProfile()
    const cipher = encrypt(plain)
    localStorage.setItem("lumo_profile_plain", plain)
    localStorage.setItem("lumo_profile_cipher", cipher)
    return cipher
}
validateBtn.addEventListener("click", () => {
    const cipher = saveProfile()
    const [avatar, flag, pseudo] = generatePlainProfile().split("|")
    profile = { avatar, flag, pseudo }
    creationSection.style.display = "none"
    profileSection.style.display = "block"
    profileDisplay.textContent = `${avatar} ${pseudo} (${flag})`
    drawQr(qrCanvas, cipher)
    textCode.textContent = cipher
    copyArea.value = cipher
    // applyPalette(flag)
})
copyBtn.addEventListener("click", () => { copyArea.select(); document.execCommand("copy") })
let profile = null
function editProfile() {
    profile = null
    localStorage.removeItem("lumo_profile_plain")
    localStorage.removeItem("lumo_profile_cipher")
    creationSection.style.display = "block"
    profileSection.style.display = "none"
}
editProfileBtn.onclick = editProfile
function updateHeartInventory() {
    const count = parseInt(localStorage.getItem("lumo_hearts") || "0", 10)
    heartInventoryEl.textContent = count
    useHeartBtn.disabled = count === 0
}
function addHearts(nb) {
    const cur = parseInt(localStorage.getItem("lumo_hearts") || "0", 10)
    const tot = cur + nb
    localStorage.setItem("lumo_hearts", tot)
    updateHeartInventory()
}
useHeartBtn.onclick = () => {
    const cur = parseInt(localStorage.getItem("lumo_hearts") || "0", 10)
    if (cur <= 0) return
    const g = window.SharingLoveStacyGame
    g.score = Math.round(g.score * 1.10 * 100) / 100
    const scoreEl = document.getElementById("score")
    if (scoreEl) scoreEl.textContent = g.score.toFixed(2)
    localStorage.setItem("lumo_score", g.score)
    localStorage.setItem("lumo_hearts", cur - 1)
    updateHeartInventory()
}
let currentTargetIdx = null
function openSendHeart(t) {
    if (!profile) { alert("Créez votre profil avant d’envoyer des cœurs."); return }
    const friend = friends[t]
    if (friend.pseudo === profile.pseudo && friend.avatar === profile.avatar) { alert("Impossible de s’envoyer des cœurs à soi‑même."); return }
    const inv = parseInt(localStorage.getItem("lumo_hearts") || "0", 10)
    if (inv === 0) { alert("Vous n’avez aucun cœur à offrir."); return }
    currentTargetIdx = t
    targetFriendName.textContent = `${friend.avatar} ${friend.pseudo}`
    heartSlider.value = 1
    heartCountSpan.textContent = "1"
    sendHeartSection.style.display = "block"
}
heartSlider.oninput = () => { heartCountSpan.textContent = heartSlider.value }
cancelSendBtn.onclick = () => { sendHeartSection.style.display = "none"; currentTargetIdx = null }
confirmSendBtn.onclick = () => {
    const nb = parseInt(heartSlider.value, 10)
    const inv = parseInt(localStorage.getItem("lumo_hearts") || "0", 10)
    if (nb > inv) { alert("Vous n’avez pas assez de cœurs."); return }
    const friend = friends[currentTargetIdx]
    const payload = `${friend.avatar}|${friend.flag}|${friend.pseudo}|${nb}`
    const cipher = encrypt(payload)
    drawQr(giftQrCanvas, cipher)
    giftCipher.textContent = cipher
    giftQrSection.style.display = "block"
    addHearts(-nb)
    const sent = JSON.parse(localStorage.getItem("lumo_sentGifts") || "[]")
    sent.push({ to: friend.pseudo, nb, timestamp: Date.now() })
    localStorage.setItem("lumo_sentGifts", JSON.stringify(sent))
    sendHeartSection.style.display = "none"
    currentTargetIdx = null
}
copyGiftBtn.onclick = () => {
    const txt = giftCipher
    const range = document.createRange()
    range.selectNodeContents(txt)
    const sel = window.getSelection()
    sel.removeAllRanges()
    sel.addRange(range)
    document.execCommand("copy")
    sel.removeAllRanges()
    alert("Code du cadeau copié dans le presse‑papier.")
}
function handleReceivedGift(cipher) {
    const plain = decrypt(cipher)
    if (!plain) { alert("Code cadeau invalide ou corrompu"); return }
    const parts = plain.split("|")
    if (parts.length !== 4) { alert("Le code ne correspond pas au format attendu."); return }
    const [avatar, flag, pseudo, nbStr] = parts
    const nb = parseInt(nbStr, 10)
    if (isNaN(nb) || nb < 1) { alert("Nombre de cœurs invalide."); return }
    if (profile && avatar === profile.avatar && pseudo === profile.pseudo) { alert("Vous ne pouvez pas vous envoyer des cœurs à vous‑même."); return }
    addHearts(nb)
    alert(`Vous avez reçu ${nb} cœur(s) de ${pseudo}.`)
}
scanGiftBtn.onclick = () => qrGiftFile.click()
qrGiftFile.onchange = e => {
    const t = e.target.files[0]
    if (!t) return
    const n = new FileReader
    n.onload = o => {
        const r = new Image
        r.onload = () => {
            const i = document.createElement("canvas")
            i.width = r.width; i.height = r.height
            const s = i.getContext("2d")
            s.drawImage(r, 0, 0)
            const l = s.getImageData(0, 0, i.width, i.height)
            const c = jsQR(l.data, i.width, i.height)
            c ? handleReceivedGift(c.data) : alert("Aucun QR‑code détecté.")
        }
        r.src = o.target.result
    }
    n.readAsDataURL(t)
}
pasteGiftBtn.onclick = () => {
    const t = giftCodePaste.value.trim()
    if (t) handleReceivedGift(t)
}
const QUEST_STEPS = [111, 222, 333, 444, 555, 666, 777, 888, 999, 1111]
let completedQuests = JSON.parse(localStorage.getItem("completedQuests") || "[]")
function loadQuests() {
    questList.innerHTML = ""
    QUEST_STEPS.forEach(step => {
        const li = document.createElement("li")
        const done = completedQuests.includes(step)
        li.textContent = `Clique ${step} fois → ${done ? "✅" : "❌"} – Débloque ${step === 1111 ? 15 : step / 111} cœur(s)`
        if (!done) {
            const btn = document.createElement("button")
            btn.textContent = "Valider"
            btn.onclick = () => claimQuest(step)
            li.append(" ", btn)
        }
        questList.appendChild(li)
    })
}
function claimQuest(target) {
    const g = window.SharingLoveStacyGame
    if (g.tap >= target) {
        completedQuests.push(target)
        localStorage.setItem("completedQuests", JSON.stringify(completedQuests))
        const hearts = target === 1111 ? 15 : target / 111
        addHearts(hearts)
        alert(`Quête ${target} validée ! Vous recevez ${hearts} cœur(s).`)
        loadQuests()
    } else {
        alert(`Vous devez atteindre ${target} clics avant de valider cette quête.`)
    }
}

document.addEventListener("DOMContentLoaded", () => {
    !loadProfile() && (creationSection.style.display = "block");
    updateHeartInventory()
    renderFriends()
    loadQuests()
})