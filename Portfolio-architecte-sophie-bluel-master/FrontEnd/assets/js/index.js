
const reponse = await fetch("http://localhost:5678/api/works");

const projets = await reponse.json();

console.log(projets);
