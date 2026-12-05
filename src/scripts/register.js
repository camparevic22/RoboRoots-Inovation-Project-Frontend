const API = "http://localhost:8000"

const form = document.querySelector("#register-form")
const greska = document.getElementById("greska")

form.addEventListener("submit", async (e) => {
    e.preventDefault()
    greska.textContent = ""

    const data = {
        korisnickoime: document.getElementById("korisnickoime").value.trim(),
        ime: document.getElementById("ime").value.trim(),
        prezime: document.getElementById("prezime").value.trim(),
        mail: document.getElementById("mail").value.trim(),
        lozinka: document.getElementById("lozinka").value,
    }

    try {
        const res = await fetch(`${API}/korisnici`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
        })

        if (res.status === 201) {
            window.location.href = "/src/pages/login.html"
            return
        }

        const err = await res.json().catch(() => ({}))

        if (res.status === 409) {
            greska.textContent = err.detail || "Korisnik već postoji."
        } else if (res.status === 422) {
            greska.textContent = "Proveri uneta polja."
        } else {
            greska.textContent = err.detail || "Došlo je do greške."
        }
    } catch (error) {
        greska.textContent = "Server nije dostupan."
        console.error(error)
    }
})