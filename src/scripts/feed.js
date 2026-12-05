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

function prikaziImeAutora(idkorisnika, korisnickoime = null) {
    if (korisnickoime) {
        return `@${korisnickoime}`;
    }
    return Number(idkorisnika) === Number(ulogovaniKorisnik.idkorisnika)
        ? `@${ulogovaniKorisnik.korisnickoime}`
        : `Korisnik #${idkorisnika}`;
}

function napraviElementKomentara(kom) {
    const div = document.createElement("div");
    div.className = "komentar-stavka";

    const vrh = document.createElement("div");
    vrh.className = "komentar-vrh";

    const autor = document.createElement("span");
    autor.className = "komentar-autor";
    autor.textContent = prikaziImeAutora(kom.idkorisnika, kom.korisnickoime);

    const datum = document.createElement("span");
    datum.className = "datum";
    datum.textContent = formatirajDatum(kom.datum);

    vrh.append(autor, datum);

    const tekst = document.createElement("p");
    tekst.className = "komentar-tekst";
    tekst.textContent = kom.tekst;

    div.append(vrh, tekst);
    return div;
}

function napraviKarticuObjave(post) {
    const article = document.createElement("article");
    article.className = "objava";

    const zaglavlje = document.createElement("div");
    zaglavlje.className = "objava-zaglavlje";

    const jeMojaObjava = Number(post.idkorisnika) === Number(ulogovaniKorisnik.idkorisnika);
    const avatarSrc = post.avatar || (jeMojaObjava ? ulogovaniKorisnik.avatar : null);

    if (avatarSrc) {
        const avatarImg = document.createElement("img");
        avatarImg.className = "autor-avatar";
        avatarImg.src = avatarSrc;
        avatarImg.alt = post.korisnickoime || "Avatar";
        zaglavlje.append(avatarImg);
    }

    const autor = document.createElement("span");
    autor.className = "autor";
    autor.textContent = prikaziImeAutora(post.idkorisnika, post.korisnickoime);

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

    const akcije = document.createElement("div");
    akcije.className = "objava-akcije";

    const likeBtn = document.createElement("button");
    likeBtn.type = "button";
    likeBtn.className = "akcija-btn";
    likeBtn.textContent = "♡ 0";

    const commentBtn = document.createElement("button");
    commentBtn.type = "button";
    commentBtn.className = "akcija-btn";
    commentBtn.textContent = "💬 0";

    akcije.append(likeBtn, commentBtn);

    if (jeMojaObjava) {
        const deleteBtn = document.createElement("button");
        deleteBtn.type = "button";
        deleteBtn.className = "akcija-btn obrisi-btn";
        deleteBtn.textContent = "🗑️ Obriši";

        let potvrda = false;
        let resetTimer = null;

        deleteBtn.addEventListener("click", async () => {
            if (!potvrda) {
                potvrda = true;
                deleteBtn.textContent = "Potvrdi brisanje?";
                deleteBtn.classList.add("potvrdi-brisanje");

                resetTimer = setTimeout(() => {
                    potvrda = false;
                    deleteBtn.textContent = "🗑️ Obriši";
                    deleteBtn.classList.remove("potvrdi-brisanje");
                }, 3000);
                return;
            }

            clearTimeout(resetTimer);
            try {
                const res = await fetch(`${API}/posts/${post.idobjave}`, {
                    method: "DELETE",
                });
                if (res.ok) {
                    article.remove();
                }
            } catch (err) {
                console.error(err);
            }
        });

        akcije.append(deleteBtn);
    }

    fetch(`${API}/posts/${post.idobjave}/like?idkorisnika=${ulogovaniKorisnik.idkorisnika}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
            if (!data) return;
            likeBtn.classList.toggle("lajkovano", data.lajkovano);
            likeBtn.textContent = `${data.lajkovano ? "♥" : "♡"} ${data.broj_lajkova}`;
        })
        .catch(console.error);

    fetch(`${API}/posts/${post.idobjave}/comment?idkorisnika=${ulogovaniKorisnik.idkorisnika}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
            if (!data) return;
            commentBtn.textContent = `💬 ${data.broj_komentara}`;
        })
        .catch(console.error);

    const komentariSekcija = document.createElement("div");
    komentariSekcija.className = "komentari-sekcija";
    komentariSekcija.hidden = true;

    const listaKomentara = document.createElement("div");
    listaKomentara.className = "komentari-lista";

    const forma = document.createElement("form");
    forma.className = "komentar-forma";

    const input = document.createElement("input");
    input.type = "text";
    input.placeholder = "Napiši komentar...";
    input.required = true;
    input.maxLength = 500;

    const posaljiBtn = document.createElement("button");
    posaljiBtn.type = "submit";
    posaljiBtn.textContent = "Pošalji";

    forma.append(input, posaljiBtn);
    komentariSekcija.append(listaKomentara, forma);

    likeBtn.addEventListener("click", async () => {
        try {
            const res = await fetch(
                `${API}/posts/${post.idobjave}/like?idkorisnika=${ulogovaniKorisnik.idkorisnika}`,
                { method: "POST" }
            );
            if (!res.ok) return;
            const data = await res.json();
            likeBtn.classList.toggle("lajkovano", data.lajkovano);
            likeBtn.textContent = `${data.lajkovano ? "♥" : "♡"} ${data.broj_lajkova}`;
        } catch (err) {
            console.error(err);
        }
    });

    let ucitaniKomentari = false;
    commentBtn.addEventListener("click", async () => {
        komentariSekcija.hidden = !komentariSekcija.hidden;
        if (!komentariSekcija.hidden && !ucitaniKomentari) {
            try {
                const res = await fetch(`${API}/posts/${post.idobjave}/comments`);
                if (!res.ok) return;
                const komentari = await res.json();
                listaKomentara.innerHTML = "";
                komentari.forEach((k) => listaKomentara.append(napraviElementKomentara(k)));
                commentBtn.textContent = `💬 ${komentari.length}`;
                ucitaniKomentari = true;
            } catch (err) {
                console.error(err);
            }
        }
    });

    forma.addEventListener("submit", async (e) => {
        e.preventDefault();
        const tekst = input.value.trim();
        if (!tekst) return;

        try {
            const res = await fetch(
                `${API}/posts/${post.idobjave}/comments?idkorisnika=${ulogovaniKorisnik.idkorisnika}`,
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ tekst }),
                }
            );
            if (!res.ok) return;
            const noviKomentar = await res.json();
            listaKomentara.append(napraviElementKomentara(noviKomentar));
            input.value = "";
            commentBtn.textContent = `💬 ${listaKomentara.children.length}`;
            ucitaniKomentari = true;
        } catch (err) {
            console.error(err);
        }
    });

    article.append(akcije, komentariSekcija);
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