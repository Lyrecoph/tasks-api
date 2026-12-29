import cors from "cors";
import express from "express";
import { NewTaskSchema, UpdateTaskSchema } from "./schemas.js";

// on exporte une instance de l'app
export const app = express();
// autorise uniquement le front local sur http://localhost:5173 (et gère le preflight OPTIONS en 204)
app.use(cors({ origin: ["http://localhost:5173"] }));
// lire le JSON entrant et remplir la req.body
app.use(express.json());

// créer la structure de la tâche avec une interface
interface Task {
  id: number;
  title: string;
  done: boolean;
  dueDate?: Date;
}
// type dérivé de task sans l'id pour la mise à jour partielle
type TaskUpdate = Partial<Omit<Task, "id">>;
// stocker les tâches perdues au redémarrage
const tasks: Task[] = [];
// prochain id à attribuer, incrémenté à chaque création
let newId = 1;

// convertir l'id de l'url en nombre ou renvoie null s'il est invalide
function parseId(rawId: string): number | null {
  // convertir l'id en nombre
  const id = Number(rawId);
  // vérifie si l'id est un entier positif sinon renvoie null
  if (!Number.isInteger(id) || id <= 0) return null;
  // renvoie un nombre
  return id;
}

// vérifie si le serveur est bien démarré
app.get("/health", (_req, res) => {
  return res.status(200).json({ ok: true });
});

// récupère la liste des tâches
app.get("/tasks", (_req, res) => {
  return res.status(200).json(tasks);
});

// récupérer une tâche à partir de son ID
app.get("/tasks/:id", (req, res) => {
  // convertit l'id de l'url en nombre ou renvoie null s'il est invalide
  const id = parseId(req.params.id);
  // 400 si l'id est invalide
  if (id === null) {
    return res.status(400).json({ error: "Invalid task id" });
  }
  // cherche la tâche dont l'id est celui de l'url
  const task = tasks.find((t) => t.id === id);
  // 404 si la tâche n'existe pas
  if (!task) {
    return res.status(404).json({ error: "Task not found" });
  }

  // renvoyer la tâche
  return res.status(200).json(task);
});

// créer une tâche
app.post("/tasks", (req, res) => {
  // 1. Aucun corps : si req.body vaut undefined, on refuse avec 400
  if (req.body === undefined) {
    return res.status(400).json({ error: "Request body is required" });
  }

  // 2. Valider le corps entrant avec Zod (sans lever d'exception)
  const result = NewTaskSchema.safeParse(req.body);

  // 3. Si la validation échoue, renvoyer le message de la première erreur
  if (!result.success) {
    const firstIssue = result.error.issues[0];
    return res
      .status(400)
      .json({ error: firstIssue?.message ?? "Invalid request body" });
  }

  // 4. Construire la tâche à partir de result.data (données nettoyées et typées)
  const { title, done, dueDate } = result.data;
  const newTask: Task = {
    id: newId++,
    title,
    done,
    ...(dueDate !== undefined ? { dueDate: new Date(dueDate) } : {}),
  };

  // ajouter de la tâche dans le tableau
  tasks.push(newTask);

  // renvoyer la nouvelle tâche créée
  return res.status(201).json(newTask);
});

// mettre à jour une tâche
app.patch("/tasks/:id", (req, res) => {
  // 1. convertit l'id de l'url en nombre ou renvoie null s'il est invalide
  const id = parseId(req.params.id);
  // 2. 400 si l'id est invalide
  if (id === null) {
    return res.status(400).json({ error: "Invalid task id" });
  }
  // 3. Aucun corps : si req.body vaut undefined, on refuse avec 400
  if (req.body === undefined) {
    return res.status(400).json({ error: "Request body is required" });
  }
  // 4. Valider le corps entrant avec Zod (sans lever d'exception)
  const result = UpdateTaskSchema.safeParse(req.body);
  // 5. Si la validation échoue, renvoyer le message de la première erreur
  if (!result.success) {
    const firstIssue = result.error.issues[0];
    return res
      .status(400)
      .json({ error: firstIssue?.message ?? "Invalid request body" });
  }
  // 6. 400 si aucun champ n'est présent dans result.data
  if (Object.keys(result.data).length === 0) {
    return res.status(400).json({ error: "No fields to update" });
  }
  // cherche la tâche dont l'id est celui de l'url
  const task = tasks.find((t) => t.id === id);
  // 404 si la tâche n'existe pas
  if (!task) {
    return res.status(404).json({ error: "Task not found" });
  }
  // Construire la mise à jour à partir de result.data (données nettoyées et typées)
  const { title, done, dueDate } = result.data;
  // ne modifie que les champs envoyés
  if (title !== undefined) task.title = title;
  if (done !== undefined) task.done = done;
  if (dueDate !== undefined) task.dueDate = new Date(dueDate);
  // renvoie la tâche mise à jour
  return res.status(200).json(task);
});

// supprimer une tâche
app.delete("/tasks/:id", (req, res) => {
  // convertit l'id de l'url en nombre ou renvoie null s'il est invalide
  const id = parseId(req.params.id);
  // 400 si l'id est invalide
  if (id === null) {
    return res.status(400).json({ error: "Invalid task id" });
  }
  // cherche la position de la tâche dont l'id est celui de l'url
  const index = tasks.findIndex((t) => t.id === id);
  // 404 si la tâche n'a pas cet index
  if (index === -1) {
    return res.status(404).json({ error: "Task not found" });
  }
  // retire 1 élément à la position index
  tasks.splice(index, 1);
  // renvoie une réponse vide une fois la tâche supprimée
  return res.status(204).send();
});
