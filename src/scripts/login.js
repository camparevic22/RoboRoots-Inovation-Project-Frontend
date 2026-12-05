const API = "http://localhost:8000"
const form = document.querySelector("#login-form")
const greska = document.querySelector("#greska")

form.addEventListener("submit", async (e) => {
    e.preventDefault();
    greska.textContent = ""

    const data = {
        korisnickoime: document.querySelector("#korisnickoime").value.trim(),
        lozinka: document.querySelector("#lozinka").value
    }

    try {
        const response = await fetch(`${API}/korisnici/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        });

        const rezultat = await response.json()

        if (!response.ok) {
            greska.textContent = rezultat.detail || "Pogrešni podaci za prijavu."
            return
        }
        localStorage.setItem("korisnik", JSON.stringify(rezultat))
        window.location.href = "/index.html"

    } catch (err) {
        greska.textContent = "Greška pri povezivanju sa serverom."
        console.error(err)
    }
});