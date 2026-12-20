import express from "express";

// créer une instance de l'app
const app = express();
// définir le port
const port = 3000;
// lire le JSON entrant et remplir la req.body
app.use(express.json());

// créer la structure de la tâche avec une interface
interface Task {
  id: number;
  title: string;
  done: boolean;
  dueDate?: Date;
}
// type dérivé de task sans l'id pour créer une tâche
type NewTask = Omit<Task, "id">;
// type dérivé de task sans l'id tout les champs optionnelle d'une tâche
type TaskUpdate = Partial<Omit<Task, "id">>;
// stocker les tâches perdues au démarrage
const tasks: Task[] = [];
// prochain id a attribue s'inscrimente à quand création
let newId = 1;

// convertir l'id de l'url en nombre ou renvoie null s'il est invalide
function parseId(rawId:string): number | null {
  // convertir l'id en nombre
  const id = Number(rawId);
  // vérifie si l'id est un entier positif sinon renvoie null
  if (!Number.isInteger(id) || id <= 0) return null;
  // renvoie un nombre
  return id;
}
// vérifie si le serveur est bien démarré
app.get('/health', (_req,res) => {
  return res.status(200).json({ ok:true });
})

// récupère la liste des tâches
app.get("/tasks", (_req, res) => {
  return res.status(200).json(tasks);
});

// récupèrer une tâche à partir de son ID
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
  // on récupère les données de l'utilisateur
  const body: NewTask = req.body;
  // créer une nouvelle tâche
  const newTask: Task = {
    id: newId++,
    title: body.title,
    done: body.done,
    ...(body.dueDate !== undefined ? { dueDate: new Date(body.dueDate) } : {}),
  };
  // ajouter de la tâche dans le tableau
  tasks.push(newTask);

  // renvoyer la nouvelle tâche créée
  return res.status(201).json(newTask);
});

// mettre à jour une tâche
app.patch("/tasks/:id", (req, res) => {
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
  // modifications des données envoyées par l'utilisateur
  const body: TaskUpdate = req.body;
  // ne modifie que les champs envoyées
  if (body.title !== undefined) task.title = body.title;
  if (body.done !== undefined) task.done = body.done;
  if (body.dueDate !== undefined) task.dueDate = new Date(body.dueDate);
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

// le port sur lequel l'app écoute
app.listen(port, () => {
  console.log(`Server listening: http://localhost:${port}`);
});