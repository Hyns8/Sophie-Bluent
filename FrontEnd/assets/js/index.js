
import { getWorks, getCategories, deleteWork } from "./api.js";

// Éléments principaux de la page
const galerie = document.querySelector(".gallery");
const filtres = document.querySelector(".filters");

const editBanner = document.querySelector("#edit-banner");
const editButton = document.querySelector("#edit-button");
const loginLink = document.querySelector("#login-link");

// Éléments de la modale
const modal = document.querySelector("#modal");
const modalGallery = document.querySelector("#modal-gallery");
const modalAddForm = document.querySelector("#modal-add-form");
const closeModalButton = document.querySelector("[data-close-modal]");
const addPhotoButton = document.querySelector("#add-photo-button");
const backButton = document.querySelector("#modal-back");

// Données récupérées depuis l'API
let projets = [];
let categories = [];

// Vérifier si l'utilisateur est connecté
let token = localStorage.getItem("token");


// AFFICHER LES PROJETS SUR LA PAGE D'ACCUEIL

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


// CRÉER LES FILTRES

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


// GÉRER LE FILTRE ACTIF

function activerFiltre(boutonActif) {
    document.querySelectorAll(".filter-button").forEach((bouton) => {
        bouton.classList.remove("active");
    });

    boutonActif.classList.add("active");
}


// AFFICHER LES PROJETS DANS LA MODALE

function afficherGalerieModale() {
    if (!modalGallery) return;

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


// SUPPRIMER UN PROJET

async function supprimerProjet(id) {
    try {
        await deleteWork(id, token);

        // Mettre à jour les données locales
        projets = projets.filter((projet) => projet.id !== id);

        // Actualiser les deux galeries sans recharger la page
        afficherProjets(projets);
        afficherGalerieModale();

    } catch (error) {
        console.error("Erreur lors de la suppression :", error);
        alert("Impossible de supprimer cette réalisation.");
    }
}


// OUVRIR LA MODALE

function ouvrirModale() {
    if (!modal) return;

    modal.hidden = false;
    afficherGalerieModale();

    if (modalGallery) modalGallery.hidden = false;
    if (modalAddForm) modalAddForm.hidden = true;
}


// FERMER LA MODALE

function fermerModale() {
    if (!modal) return;

    modal.hidden = true;

    if (modalGallery) modalGallery.hidden = false;
    if (modalAddForm) modalAddForm.hidden = true;
}


// PASSER À L'AJOUT D'UNE PHOTO

function ouvrirFormulaireAjout() {
    if (modalGallery) modalGallery.hidden = true;
    if (modalAddForm) modalAddForm.hidden = false;
}


// REVENIR À LA GALERIE DE LA MODALE

function revenirGalerie() {
    if (modalGallery) modalGallery.hidden = false;
    if (modalAddForm) modalAddForm.hidden = true;
}


// GÉRER L'AFFICHAGE DU MODE ÉDITION

function afficherModeEdition() {
    if (!token) return;

    if (editBanner) editBanner.hidden = false;
    if (editButton) editButton.hidden = false;

    // Masquer les filtres en mode édition
    if (filtres) filtres.hidden = true;

    // Modifier le lien de connexion en déconnexion
    if (loginLink) {
        loginLink.textContent = "logout";
        loginLink.href = "#";

        loginLink.addEventListener("click", (event) => {
            event.preventDefault();

            localStorage.removeItem("token");
            localStorage.removeItem("userId");

            window.location.reload();
        });
    }
}


// INITIALISER LA PAGE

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
        console.error("Erreur lors du chargement de la page :", error);
        galerie.textContent = "Impossible de charger les réalisations.";
    }
}


// ÉCOUTEURS D'ÉVÉNEMENTS DE LA MODALE

if (editButton) {
    editButton.addEventListener("click", ouvrirModale);
}

if (closeModalButton) {
    closeModalButton.addEventListener("click", fermerModale);
}

if (addPhotoButton) {
    addPhotoButton.addEventListener("click", ouvrirFormulaireAjout);
}

if (backButton) {
    backButton.addEventListener("click", revenirGalerie);
}

// Fermer la modale en cliquant sur l'arrière-plan
if (modal) {
    modal.addEventListener("click", (event) => {
        if (event.target === modal) {
            fermerModale();
        }
    });
}


// LANCER L'APPLICATION

initialiserPage();
