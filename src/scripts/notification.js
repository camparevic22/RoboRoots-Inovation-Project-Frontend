const API = "http://127.0.0.1:8000";

const ulogovaniKorisnik = JSON.parse(localStorage.getItem("korisnik"));
if (!ulogovaniKorisnik) {
    window.location.href = "/src/pages/login.html";
}

const listaEl = document.querySelector("#notificationsList");
const statusEl = document.querySelector("#status");

function formatirajDatum(isoString) {
    const datum = new Date(isoString);
    return datum.toLocaleDateString("sr-RS", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

function podrazumevaniAvatar(korisnickoime) {
    const inicijal = (korisnickoime || "K")[0].toUpperCase();
    const svg = `<svg xmlns="http://w3.org" width="64" height="64">
        <rect width="64" height="64" fill="#1f1f1f"/>
        <text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#ff0037" font-family="sans-serif" font-size="28" font-weight="bold">${inicijal}</text>
    </svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function escapeHTML(str) {
    return String(str ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function napraviKarticuObavestenja(stavka) {
    const div = document.createElement("div");
    div.className = "obavestenje";

    const ikonica = stavka.tip === "lajk" ? "♥" : "💬";
    const radnja = stavka.tip === "lajk"
        ? "je lajkovao/la tvoju objavu"
        : "je komentarisao/la tvoju objavu";

    const citatHTML = (stavka.tip === "komentar" && stavka.tekst)
        ? `<p class="obavestenje-citat">${escapeHTML(stavka.tekst)}</p>`
        : "";

    div.innerHTML = `
        <img class="autor-avatar" src="${stavka.avatar || podrazumevaniAvatar(stavka.korisnickoime)}" alt="${escapeHTML(stavka.korisnickoime)}">
        <div class="obavestenje-sadrzaj">
            <p class="obavestenje-tekst">
                ${ikonica} <strong>@${escapeHTML(stavka.korisnickoime)}</strong> ${radnja}
                <a href="/src/pages/index.html?id=${stavka.idobjave}" class="obavestenje-link">
                    <strong>"${escapeHTML(stavka.naziv_objave)}"</strong>
                </a>
            </p>
            ${citatHTML}
            <a style="text-decoration: none; color: white; font-weight: 700;" href="../../index.html?id=${stavka.idobjave}" class="obavestenje-link">Pogledaj objavu</a>

            <span class="datum" style="margin-left: 0; display: block;">${formatirajDatum(stavka.datum)}</span>
        </div>
    `;

    return div;
}

async function ucitajObavestenja() {
    try {
        const res = await fetch(`${API}/korisnici/${ulogovaniKorisnik.idkorisnika}/notifications`);
        if (!res.ok) {
            throw new Error("Greška pri učitavanju obaveštenja.");
        }

        const obavestenja = await res.json();

        if (obavestenja.length === 0) {
            statusEl.textContent = "Trenutno nema novih obaveštenja.";
            return;
        }

        statusEl.textContent = "";
        obavestenja.forEach((stavka) => {
            listaEl.append(napraviKarticuObavestenja(stavka));
        });
    } catch (err) {
        console.error(err);
        statusEl.textContent = "Nije moguće učitati obaveštenja sa servera.";
    }
}

ucitajObavestenja();
