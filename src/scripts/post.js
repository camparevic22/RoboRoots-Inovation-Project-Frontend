const API = "http://127.0.0.1:8000";

const ulogovaniKorisnik = JSON.parse(localStorage.getItem("korisnik"));
if (!ulogovaniKorisnik) {
    window.location.href = "/src/pages/login.html";
}

const dialog = document.querySelector("#post-dialog");
const form = document.querySelector("#forma");
const zatvoriBtn = document.querySelector("#zatvori");
const opisInput = form.querySelector('textarea[name="opis"]');
const brojac = document.querySelector("#brojac");
const fajlInput = document.querySelector("#fajl");
const greskaEl = document.querySelector(".greska");

dialog.showModal();

zatvoriBtn.addEventListener("click", () => {
    dialog.close();
    window.location.href = "/index.html";
});

opisInput.addEventListener("input", () => {
    brojac.textContent = `${opisInput.value.length} / 500`;
});

function ucitajSlikuKaoBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error("Greška pri čitanju slike."));
        reader.readAsDataURL(file);
    });
}

form.addEventListener("submit", async (e) => {
    e.preventDefault();
    greskaEl.textContent = "";

    const naziv = form.naziv.value.trim();
    const opis = form.opis.value.trim();
    const fajl = fajlInput.files[0];
    let slikaBase64 = null;

    if (fajl) {
        const maxVelicina = 5 * 1024 * 1024;
        if (fajl.size > maxVelicina) {
            greskaEl.textContent = "Slika ne sme biti veća od 5 MB.";
            return;
        }
        slikaBase64 = await ucitajSlikuKaoBase64(fajl);
    }

    try {
        const res = await fetch(`${API}/korisnici/${ulogovaniKorisnik.idkorisnika}/posts`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                naziv,
                opis,
                slika: slikaBase64,
            }),
        });

        const data = await res.json();

        if (!res.ok) {
            greskaEl.textContent = data.detail || "Greška pri objavljivanju.";
            return;
        }

        window.location.href = "/index.html";
    } catch (err) {
        greskaEl.textContent = "Server nije dostupan.";
        console.error(err);
    }
});