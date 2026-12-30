import type { Task } from "./types.ts";

// lit l'URL de l'API depuis les variables d'environnement Vite
const API_URL = import.meta.env.VITE_API_URL;

// vérifie que la variable est bien définie (évite des appels vers "undefined/tasks")
if (!API_URL) {
  throw new Error("VITE_API_URL is missing in your .env file");
}

// récupère les tâches
export async function getTasks(): Promise<Task[]> {
  // envoie la requête GET et récupère la réponse
  const res = await fetch(`${API_URL}/tasks`);
  // vérifie que le statut HTTP est un succès (2xx)
  if (!res.ok) {
    throw new Error(`Failed to fetch tasks: ${res.status}`);
  }
  // lit le corps JSON et indique à TypeScript que ce sont des tâches
  return (await res.json()) as Task[];
}

// crée une tâche
export async function createTask(title: string): Promise<Task> {
  // envoie la requête POST
  const res = await fetch(`${API_URL}/tasks`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ title }),
  });

  // vérifie que le statut HTTP est un succès (2xx)
  if (!res.ok) {
    throw new Error(`Error while creating the task (${res.status})`);
  }

  // récupère et renvoie la tâche créée par l'API
  return res.json() as Promise<Task>;
}

// met à jour une tâche
export async function updateTask(id: number, changes: { done: boolean }): Promise<Task> {
  // envoie la requête PATCH
  const res = await fetch(`${API_URL}/tasks/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(changes),
  });

  // vérifie que le statut HTTP est un succès (2xx)
  if (!res.ok) {
    throw new Error(`Error while updating the task (${res.status})`);
  }

  // récupère et renvoie la tâche mise à jour par l'API
  return res.json() as Promise<Task>;
}
