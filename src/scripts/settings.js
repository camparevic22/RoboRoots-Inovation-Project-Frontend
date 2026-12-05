const API = "http://127.0.0.1:8000";
const MAX_VELICINA = 5 * 1024 * 1024;

let ulogovaniKorisnik = JSON.parse(localStorage.getItem("korisnik"));
if (!ulogovaniKorisnik) {
    window.location.href = "/src/pages/login.html";
}

const form = document.querySelector("#settingsForm");
const imeInput = document.querySelector("#ime");
const prezimeInput = document.querySelector("#prezime");
const korisnickoImeInput = document.querySelector("#korisnickoime");
const mailInput = document.querySelector("#mail");
const lozinkaInput = document.querySelector("#lozinka");
const avatarInput = document.querySelector("#avatarInput");
const avatarPreview = document.querySelector("#avatarPreview");
const prikazIme = document.querySelector("#prikazIme");
const statusMsg = document.querySelector("#statusMsg");
const ukloniAvatarBtn = document.querySelector("#ukloniAvatarBtn");

let trenutniAvatar = ulogovaniKorisnik.avatar || null;

function podrazumevaniAvatar(ime) {
    const inicijal = (ime || "K")[0].toUpperCase();
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100">
        <rect width="100" height="100" fill="#242424"/>
        <text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#ff003c" font-family="sans-serif" font-size="42" font-weight="bold">${inicijal}</text>
    </svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function osveziPreview() {
    avatarPreview.src = trenutniAvatar || podrazumevaniAvatar(imeInput.value);
    prikazIme.textContent = `@${korisnickoImeInput.value || ulogovaniKorisnik.korisnickoime}`;
}

function popuniFormu() {
    imeInput.value = ulogovaniKorisnik.ime || "";
    prezimeInput.value = ulogovaniKorisnik.prezime || "";
    korisnickoImeInput.value = ulogovaniKorisnik.korisnickoime || "";
    mailInput.value = ulogovaniKorisnik.mail || "";
    osveziPreview();
}

avatarInput.addEventListener("change", () => {
    const fajl = avatarInput.files[0];
    if (!fajl) return;

    if (fajl.size > MAX_VELICINA) {
        statusMsg.className = "status";
        statusMsg.textContent = "Slika ne sme biti veća od 5 MB.";
        avatarInput.value = "";
        return;
    }

    const reader = new FileReader();
    reader.onload = () => {
        trenutniAvatar = reader.result;
        statusMsg.textContent = "";
        osveziPreview();
    };
    reader.readAsDataURL(fajl);
});

ukloniAvatarBtn.addEventListener("click", () => {
    trenutniAvatar = null;
    avatarInput.value = "";
    osveziPreview();
});

korisnickoImeInput.addEventListener("input", osveziPreview);
imeInput.addEventListener("input", () => {
    if (!trenutniAvatar) osveziPreview();
});

form.addEventListener("submit", async (e) => {
    e.preventDefault();
    statusMsg.className = "status";
    statusMsg.textContent = "";

    const payload = {
        ime: imeInput.value.trim() || ulogovaniKorisnik.ime,
        prezime: prezimeInput.value.trim() || ulogovaniKorisnik.prezime,
        korisnickoime: korisnickoImeInput.value.trim() || ulogovaniKorisnik.korisnickoime,
        mail: mailInput.value.trim() || ulogovaniKorisnik.mail,
        lozinka: lozinkaInput.value ? lozinkaInput.value : null,
        avatar: trenutniAvatar,
    };

    try {
        const res = await fetch(`${API}/korisnici/${ulogovaniKorisnik.idkorisnika}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        });

        const data = await res.json();

        if (!res.ok) {
            statusMsg.textContent = Array.isArray(data.detail)
                ? data.detail[0].msg
                : (data.detail || "Greška pri čuvanju izmena.");
            return;
        }

        ulogovaniKorisnik = data;
        localStorage.setItem("korisnik", JSON.stringify(data));
        lozinkaInput.value = "";

        statusMsg.className = "status uspeh";
        statusMsg.textContent = "Podešavanja su uspešno sačuvana.";
    } catch (err) {
        console.error(err);
        statusMsg.textContent = "Nije moguće povezati se sa serverom.";
    }
});

popuniFormu();