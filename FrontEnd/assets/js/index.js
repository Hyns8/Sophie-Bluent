import {
    getWorks,
    getCategories,
    deleteWork,
    createWork
} from "./api.js";

// ==========================================
// 1. SÉLECTION DES ÉLÉMENTS HTML
// ==========================================

// Page d'accueil
const galerie = document.querySelector(".gallery");
const filtres = document.querySelector(".filters");
const editBanner = document.querySelector("#edit-banner");
const editButton = document.querySelector("#edit-button");
const loginLink = document.querySelector("#login-link");

// Modale
const modal = document.querySelector("#modal");
const modalGallery = document.querySelector("#modal-gallery");
const closeModalButton = document.querySelector("[data-close-modal]");
const addPhotoButton = document.querySelector("#add-photo-button");
const backButton = document.querySelector("#back-to-gallery");
const modalActions = document.querySelector(".modal-actions");

// Formulaire d'ajout
const modalAddForm = document.querySelector("#modal-add-form");
const photoInput = document.querySelector("#photo-image");
const imagePreview = document.querySelector("#image-preview");
const photoTitle = document.querySelector("#photo-title");
const photoCategory = document.querySelector("#photo-category");
const submitPhotoButton = document.querySelector("#submit-photo");
const addMessage = document.querySelector("#add-message");

// ==========================================
// 2. DONNÉES
// ==========================================

let projets = [];
let categories = [];

let token = localStorage.getItem("token");

// ==========================================
// 3. AFFICHER LES PROJETS
// ==========================================

function afficherProjets(projetsAAfficher) {
    galerie.innerHTML = "";

    projetsAAfficher.forEach((projet) => {
        const figure = document.createElement("figure");

        const image = document.createElement("img");
        image.src = projet.imageUrl;
        image.alt = projet.title;

        const titre = document.createElement("figcaption");
        titre.textContent = projet.title;

        figure.appendChild(image);
        figure.appendChild(titre);

        galerie.appendChild(figure);
    });
}

// ==========================================
// 4. CRÉER LES FILTRES
// ==========================================

function afficherFiltres() {
    filtres.innerHTML = "";

    const boutonTous = document.createElement("button");
    boutonTous.textContent = "Tous";
    boutonTous.classList.add("filter-button", "active");

    boutonTous.addEventListener("click", () => {
        afficherProjets(projets);
        activerFiltre(boutonTous);
    });

    filtres.appendChild(boutonTous);

    categories.forEach((categorie) => {
        const bouton = document.createElement("button");

        bouton.textContent = categorie.name;
        bouton.classList.add("filter-button");

        bouton.addEventListener("click", () => {
            const projetsFiltres = projets.filter((projet) => {
                return projet.categoryId === categorie.id;
            });

            afficherProjets(projetsFiltres);
            activerFiltre(bouton);
        });

        filtres.appendChild(bouton);
    });
}

// ==========================================
// 5. GÉRER LE FILTRE ACTIF
// ==========================================

function activerFiltre(boutonActif) {
    document.querySelectorAll(".filter-button").forEach((bouton) => {
        bouton.classList.remove("active");
    });

    boutonActif.classList.add("active");
}

// ==========================================
// 6. AFFICHER LES CATÉGORIES DU FORMULAIRE
// ==========================================

function afficherCategoriesFormulaire() {
    photoCategory.innerHTML = `
        <option value="">Sélectionner une catégorie</option>
    `;

    categories.forEach((categorie) => {
        const option = document.createElement("option");

        option.value = categorie.id;
        option.textContent = categorie.name;

        photoCategory.appendChild(option);
    });
}

// ==========================================
// 7. AFFICHER LES PROJETS DANS LA MODALE
// ==========================================

function afficherGalerieModale() {
    modalGallery.innerHTML = "";

    projets.forEach((projet) => {
        const figure = document.createElement("figure");

        const image = document.createElement("img");
        image.src = projet.imageUrl;
        image.alt = projet.title;

        const boutonSupprimer = document.createElement("button");
        boutonSupprimer.type = "button";
        boutonSupprimer.textContent = "Supprimer";
        boutonSupprimer.classList.add("delete-button");

        boutonSupprimer.addEventListener("click", async () => {
            await supprimerProjet(projet.id);
        });

        figure.appendChild(image);
        figure.appendChild(boutonSupprimer);

        modalGallery.appendChild(figure);
    });
}

// ==========================================
// 8. SUPPRIMER UN PROJET
// ==========================================

async function supprimerProjet(id) {
    try {
        await deleteWork(id, token);

        projets = projets.filter((projet) => projet.id !== id);

        afficherProjets(projets);
        afficherGalerieModale();

    } catch (error) {
        console.error("Erreur lors de la suppression :", error);
        alert("Impossible de supprimer cette réalisation.");
    }
}

// ==========================================
// 9. OUVRIR ET FERMER LA MODALE
// ==========================================

function ouvrirModale() {
    modal.hidden = false;

    afficherGalerieModale();

    modalGallery.hidden = false;
    modalAddForm.hidden = true;

    backButton.hidden = true;
    modalActions.hidden = false;
}

function fermerModale() {
    modal.hidden = true;

    modalGallery.hidden = false;
    modalAddForm.hidden = true;

    backButton.hidden = true;
    modalActions.hidden = false;
}

// ==========================================
// 10. OUVRIR LE FORMULAIRE D'AJOUT
// ==========================================

function ouvrirFormulaireAjout() {
    modalGallery.hidden = true;
    modalAddForm.hidden = false;

    modalActions.hidden = true;
    backButton.hidden = false;

    afficherCategoriesFormulaire();
}

// ==========================================
// 11. REVENIR À LA GALERIE
// ==========================================

function revenirGalerie() {
    modalGallery.hidden = false;
    modalAddForm.hidden = true;

    modalActions.hidden = false;
    backButton.hidden = true;
}

// ==========================================
// 12. GÉRER LE MODE ÉDITION
// ==========================================

function afficherModeEdition() {
    if (!token) return;

    editBanner.hidden = false;
    editButton.hidden = false;
    filtres.hidden = true;

    loginLink.textContent = "logout";
    loginLink.href = "#";

    loginLink.addEventListener("click", (event) => {
        event.preventDefault();

        localStorage.removeItem("token");
        localStorage.removeItem("userId");

        window.location.reload();
    });
}

// ==========================================
// 13. PRÉVISUALISER L'IMAGE
// ==========================================

function afficherApercuImage() {
    const fichier = photoInput.files[0];

    addMessage.textContent = "";

    if (!fichier) {
        imagePreview.hidden = true;
        imagePreview.removeAttribute("src");
        verifierFormulaire();
        return;
    }

    const formatsAutorises = ["image/jpeg", "image/png"];

    if (!formatsAutorises.includes(fichier.type)) {
        addMessage.textContent = "Format non autorisé. Choisissez un JPG ou PNG.";
        photoInput.value = "";
        imagePreview.hidden = true;
        verifierFormulaire();
        return;
    }

    if (fichier.size > 4 * 1024 * 1024) {
        addMessage.textContent = "L'image ne doit pas dépasser 4 Mo.";
        photoInput.value = "";
        imagePreview.hidden = true;
        verifierFormulaire();
        return;
    }

    imagePreview.src = URL.createObjectURL(fichier);
    imagePreview.hidden = false;

    verifierFormulaire();
}

// ==========================================
// 14. VÉRIFIER LES CHAMPS DU FORMULAIRE
// ==========================================

function verifierFormulaire() {
    const imageSelectionnee = photoInput.files.length > 0;
    const titreRenseigne = photoTitle.value.trim() !== "";
    const categorieSelectionnee = photoCategory.value !== "";

    submitPhotoButton.disabled = !(
        imageSelectionnee &&
        titreRenseigne &&
        categorieSelectionnee
    );
}

// ==========================================
// 15. INITIALISER LA PAGE
// ==========================================

async function initialiserPage() {
    try {
        projets = await getWorks();
        categories = await getCategories();

        afficherProjets(projets);

        if (!token) {
            afficherFiltres();
        } else {
            afficherModeEdition();
        }

    } catch (error) {
        console.error("Erreur lors du chargement :", error);
        galerie.textContent = "Impossible de charger les réalisations.";
    }
}

// ==========================================
// 16. ÉCOUTEURS D'ÉVÉNEMENTS
// ==========================================

// Bouton Modifier
editButton.addEventListener("click", ouvrirModale);

// Fermer la modale avec la croix
closeModalButton.addEventListener("click", fermerModale);

// Fermer en cliquant à l'extérieur
modal.addEventListener("click", (event) => {
    if (event.target === modal) {
        fermerModale();
    }
});

// Bouton Ajouter une photo
addPhotoButton.addEventListener("click", ouvrirFormulaireAjout);

// Flèche de retour
backButton.addEventListener("click", revenirGalerie);

// Sélection de l'image
photoInput.addEventListener("change", afficherApercuImage);

// Modification du titre
photoTitle.addEventListener("input", verifierFormulaire);

// Modification de la catégorie
photoCategory.addEventListener("change", verifierFormulaire);

// ==========================================
// ENVOYER UNE NOUVELLE RÉALISATION À L'API
// ==========================================

modalAddForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const fichier = photoInput.files[0];
    const titre = photoTitle.value.trim();
    const categorie = photoCategory.value;

    // Vérifier que tous les champs sont renseignés
    if (!fichier || !titre || !categorie) {
        addMessage.textContent = "Veuillez compléter tous les champs.";
        return;
    }

    if (!token) {
        addMessage.textContent = "Vous devez être connecté pour ajouter une photo.";
        return;
    }

    // Préparer les données pour l'API
    const formData = new FormData();
    formData.append("image", fichier);
    formData.append("title", titre);
    formData.append("category", categorie);

    submitPhotoButton.disabled = true;
    submitPhotoButton.textContent = "Envoi en cours...";
    addMessage.textContent = "";

    try {
        // Envoyer la nouvelle réalisation au backend
        const nouveauProjet = await createWork(formData, token);

        // Ajouter le projet aux données de l'application
        projets.push(nouveauProjet);

        // Actualiser les deux galeries
        afficherProjets(projets);
        afficherGalerieModale();

        // Réinitialiser le formulaire
        modalAddForm.reset();
        imagePreview.hidden = true;
        imagePreview.removeAttribute("src");

        addMessage.textContent = "Votre réalisation a bien été ajoutée.";
        addMessage.classList.add("success");

        revenirGalerie();

    } catch (error) {
        console.error("Erreur lors de l'ajout :", error);
        addMessage.textContent = error.message || "Impossible d'ajouter cette réalisation.";
    } finally {
        submitPhotoButton.textContent = "Valider";
        verifierFormulaire();
    }
});

// ==========================================
// 17. LANCEMENT DE L'APPLICATION
// ==========================================

initialiserPage();
