
const reponse = await fetch("http://localhost:5678/api/works");

const projets = await reponse.json();

const galerie = document.querySelector(".gallery");

projets.forEach((projet) => {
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
