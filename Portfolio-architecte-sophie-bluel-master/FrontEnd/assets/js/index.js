
const reponse = await fetch("http://localhost:5678/api/works");
const projets = await reponse.json();

const galerie = document.querySelector(".gallery");
const filtres = document.querySelector(".filters");

// Afficher les projets dans la galerie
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

// Afficher tous les projets au chargement
afficherProjets(projets);

// Récupérer les catégories depuis l'API
const reponseCategories = await fetch("http://localhost:5678/api/categories");
const categories = await reponseCategories.json();

// Créer le bouton "Tous"
const boutonTous = document.createElement("button");
boutonTous.textContent = "Tous";
boutonTous.classList.add("filter-button", "active");

boutonTous.addEventListener("click", () => {
    afficherProjets(projets);
    document.querySelectorAll(".filter-button").forEach((bouton) => {
        bouton.classList.remove("active");
    });
    boutonTous.classList.add("active");
});

filtres.appendChild(boutonTous);

// Créer un bouton pour chaque catégorie
categories.forEach((categorie) => {
    const bouton = document.createElement("button");
    bouton.textContent = categorie.name;
    bouton.classList.add("filter-button");

    bouton.addEventListener("click", () => {
        const projetsFiltres = projets.filter((projet) => {
            return projet.categoryId === categorie.id;
        });

        afficherProjets(projetsFiltres);

        document.querySelectorAll(".filter-button").forEach((bouton) => {
            bouton.classList.remove("active");
        });
        bouton.classList.add("active");
    });

    filtres.appendChild(bouton);
});
