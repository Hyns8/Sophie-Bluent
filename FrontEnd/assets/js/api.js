
const API_URL = "http://localhost:5678/api";

// Récupérer les réalisations
export async function getWorks() {
    const response = await fetch(`${API_URL}/works`);

    if (!response.ok) {
        throw new Error("Impossible de récupérer les réalisations.");
    }

    return await response.json();
}

// Récupérer les catégories
export async function getCategories() {
    const response = await fetch(`${API_URL}/categories`);

    if (!response.ok) {
        throw new Error("Impossible de récupérer les catégories.");
    }

    return await response.json();
}

// Connecter l'utilisateur
export async function loginUser(email, password) {
    const response = await fetch(`${API_URL}/users/login`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ email, password })
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error("Identifiants incorrects.");
    }

    return data;
}

// Supprimer une réalisation
export async function deleteWork(id, token) {
    const response = await fetch(`${API_URL}/works/${id}`, {
        method: "DELETE",
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

    if (!response.ok) {
        throw new Error("La suppression a échoué.");
    }
}

// Ajouter une réalisation
export async function createWork(formData, token) {
    const response = await fetch(`${API_URL}/works`, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${token}`
        },
        body: formData
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error("L'ajout de la réalisation a échoué.");
    }

    return data;
}
