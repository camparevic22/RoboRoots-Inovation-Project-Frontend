const API = "http://127.0.0.1:8000";
const PO_STRANI = 20;

const ulogovaniKorisnik = JSON.parse(localStorage.getItem("korisnik"));
if (!ulogovaniKorisnik) {
    window.location.href = "/src/pages/login.html";
}

const feedEl = document.querySelector("#feed");
const statusEl = document.querySelector("#status");

let strana = 0;
let ucitavaSe = false;
let krajFeeda = false;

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

function napraviKarticuObjave(post) {
    const article = document.createElement("article");
    article.className = "objava";

    const zaglavlje = document.createElement("div");
    zaglavlje.className = "objava-zaglavlje";

    const autor = document.createElement("span");
    autor.className = "autor";
    autor.textContent = post.idkorisnika === ulogovaniKorisnik.idkorisnika
        ? `@${ulogovaniKorisnik.korisnickoime}`
        : `Korisnik #${post.idkorisnika}`;

    const datum = document.createElement("span");
    datum.className = "datum";
    datum.textContent = formatirajDatum(post.datum);

    zaglavlje.append(autor, datum);

    const naslov = document.createElement("h3");
    naslov.className = "objava-naslov";
    naslov.textContent = post.naziv;

    const opis = document.createElement("p");
    opis.className = "objava-opis";
    opis.textContent = post.opis;

    article.append(zaglavlje, naslov, opis);

    if (post.slika) {
        const img = document.createElement("img");
        img.className = "objava-slika";
        img.src = post.slika;
        img.alt = post.naziv;
        article.append(img);
    }

    return article;
}

async function ucitajFeed() {
    if (ucitavaSe || krajFeeda) return;
    ucitavaSe = true;
    statusEl.textContent = "Učitavanje...";

    const offset = strana * PO_STRANI;

    try {
        const res = await fetch(`${API}/posts?limit=${PO_STRANI}&offset=${offset}`);
        if (!res.ok) {
            throw new Error("Greška pri učitavanju objava.");
        }

        const postovi = await res.json();

        if (strana === 0 && postovi.length === 0) {
            statusEl.textContent = "Još uvek nema objava.";
            krajFeeda = true;
            return;
        }

        postovi.forEach((post) => {
            feedEl.append(napraviKarticuObjave(post));
        });

        strana++;

        if (postovi.length < PO_STRANI) {
            krajFeeda = true;
            statusEl.textContent = "Stigli ste do kraja.";
        } else {
            statusEl.textContent = "";
        }
    } catch (err) {
        console.error(err);
        statusEl.textContent = "Nije moguće učitati objave sa servera.";
    } finally {
        ucitavaSe = false;
    }
}

window.addEventListener("scroll", () => {
    if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 200) {
        ucitajFeed();
    }
});

ucitajFeed();