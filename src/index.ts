import express from "express";

// instancie le serveur
const app = express();
// on définit le port
const port = 3000;

app.use(express.json());

interface Task {
  id: number;
  title: string;
  done: boolean;
  dueDate?: Date;
}

type NewTask = Omit<Task, "id">;
type TaskUpdate = Partial<Omit<Task, "id">>; // évite aussi de modifier l'id en PATCH

const tasks: Task[] = [];
let nextId = 1;

// prend id qui est sous forme de chaine de caractère depuis l'url et retourne nbre ou null
function parseId(rawId: string): number | null {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) return null;
  return id;
}

app.get("/health", (_req, res) => {
  res.status(200).json({ ok: true });
});

// Lister toutes les tâches
app.get("/tasks", (_req, res) => {
  return res.status(200).json(tasks);
});

// Récupérer une tâche par ID
app.get("/tasks/:id", (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: "Invalid task id" });
  }

  const task = tasks.find((t) => t.id === id);
  if (!task) {
    return res.status(404).json({ error: "Task not found" });
  }

  return res.status(200).json(task);
});

// Créer une tâche
app.post("/tasks", (req, res) => {
  const body: NewTask = req.body;
  const newTask: Task = {
    id: nextId++,
    title: body.title,
    done: Boolean(body.done),
    ...(body.dueDate !== undefined ? { dueDate: new Date(body.dueDate) } : {}),
  };

  tasks.push(newTask);
  return res.status(201).json(newTask);
});

// Modifier partiellement une tâche
app.patch("/tasks/:id", (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: "Invalid task id" });
  }

  const task = tasks.find((t) => t.id === id);
  if (!task) {
    return res.status(404).json({ error: "Task not found" });
  }

  const body: TaskUpdate = req.body;
  if (body.title !== undefined) task.title = body.title;
  if (body.done !== undefined) task.done = body.done;
  if (body.dueDate !== undefined) task.dueDate = new Date(body.dueDate);

  return res.status(200).json(task);
});

// Supprimer une tâche
app.delete("/tasks/:id", (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: "Invalid task id" });
  }

  const index = tasks.findIndex((t) => t.id === id);
  if (index === -1) {
    return res.status(404).json({ error: "Task not found" });
  }

  tasks.splice(index, 1);
  return res.status(204).send();
});

app.listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`);
});