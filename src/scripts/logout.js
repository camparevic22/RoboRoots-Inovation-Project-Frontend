const dugme = document.querySelector("#logout-btn");

if (dugme) {
    dugme.addEventListener("click", () => {
        localStorage.removeItem("korisnik");
        window.location.href = "/src/pages/login.html";
    });
}