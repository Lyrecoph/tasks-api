import type { Task } from "./types.ts";

// stocke l'URL de l'API
const API_URL = "http://localhost:3000";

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