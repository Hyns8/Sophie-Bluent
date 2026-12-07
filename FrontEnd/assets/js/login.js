
import { loginUser } from "./assets/js/api.js";

// Récupérer les éléments du formulaire
const loginForm = document.querySelector("#login-form");
const emailInput = document.querySelector("#email");
const passwordInput = document.querySelector("#password");
const loginMessage = document.querySelector("#login-message");

// Écouter l'envoi du formulaire
loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    // Récupérer les valeurs saisies
    const email = emailInput.value;
    const password = passwordInput.value;

    // Réinitialiser le message précédent
    loginMessage.textContent = "";
    loginMessage.classList.remove("success");

    try {
        // Envoyer les identifiants à l'API
        const data = await loginUser(email, password);

        // Stocker le token et l'identifiant utilisateur
        localStorage.setItem("token", data.token);
        localStorage.setItem("userId", data.userId);

        // Rediriger vers la page d'accueil
        window.location.href = "./index.html";

    } catch (error) {
        // Afficher un message en cas d'échec
        loginMessage.textContent = "Erreur dans l'identifiant ou le mot de passe.";
        loginMessage.classList.add("error");
    }
});
