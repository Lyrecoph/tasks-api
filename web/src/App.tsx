import { useEffect, useState, type SubmitEvent } from "react";
import { createTask, getTasks, updateTask } from "./api.ts";
import type { Task } from "./types.ts";

export default function App() {
  // liste des tâches récupérées depuis l'API
  const [tasks, setTasks] = useState<Task[]>([]);
  // état du champ de saisie pour le titre de la nouvelle tâche
  const [title, setTitle] = useState("");
  // vrai tant que le chargement initial est en cours
  const [loading, setLoading] = useState(true);
  // message d'erreur si le chargement initial échoue, sinon null
  const [error, setError] = useState<string | null>(null);
  // message d'erreur si la création d'une tâche échoue, sinon null
  const [formError, setFormError] = useState<string | null>(null);
  // message d'erreur si une action sur une tâche (ex. toggle) échoue, sinon null
  const [actionError, setActionError] = useState<string | null>(null);

  // déclenche le chargement une seule fois au montage du composant
  useEffect(() => {
    // évite de mettre à jour le state si le composant est démonté avant la réponse
    let active = true;

    async function loadTasks() {
      try {
        // récupère les tâches typées depuis l'API
        const data = await getTasks();
        if (active) {
          setTasks(data);
        }
      } catch (err) {
        if (active) {
          // normalise l'erreur en message lisible
          const message =
            err instanceof Error ? err.message : "Unable to load tasks";
          setError(message);
        }
      } finally {
        // coupe l'indicateur de chargement dans tous les cas (succès ou échec)
        if (active) {
          setLoading(false);
        }
      }
    }

    // lance la fonction async sans attendre le retour dans useEffect
    void loadTasks();

    // fonction de nettoyage exécutée au démontage
    return () => {
      active = false;
    };
  }, []);

  // soumet le formulaire de création de tâche
  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    // empêche le rechargement complet de la page
    event.preventDefault();

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      return;
    }

    // efface l'erreur de la tentative précédente
    setFormError(null);

    try {
      // envoie la tâche à l'API puis l'ajoute à partir de l'état précédent
      const created = await createTask(trimmedTitle);
      setTasks((current) => [...current, created]);
      // réinitialise le champ seulement si la création a réussi
      setTitle("");
    } catch (err) {
      // affiche un message lisible sous le formulaire, sans masquer la liste
      const message =
        err instanceof Error ? err.message : "Unable to create the task";
      setFormError(message);
    }
  }

  // enregistre l'état coché ou décoché d'une tâche via PATCH /tasks/:id
  async function handleToggle(task: Task, checked: boolean) {
    // efface l'erreur d'action précédente
    setActionError(null);

    try {
      // met à jour la tâche côté API puis remplace uniquement l'élément modifié
      const updated = await updateTask(task.id, { done: checked });
      setTasks((current) =>
        current.map((t) => (t.id === updated.id ? updated : t)),
      );
    } catch (err) {
      // affiche un message lisible sous celui du formulaire, sans masquer la liste
      const message =
        err instanceof Error ? err.message : "Unable to update the task";
      setActionError(message);
    }
  }

  return (
    <main>
      <h1>Tasks</h1>

      {/* formulaire affiché hors des conditions de chargement / erreur de la liste */}
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="New task title"
          aria-label="New task title"
        />
        <button type="submit">Add</button>
      </form>

      {/* erreur de création : visible sous le formulaire, la liste reste affichée */}
      {formError && <p role="alert">Error: {formError}</p>}

      {/* erreur d'action sur une tâche : visible sous l'erreur du formulaire */}
      {actionError && <p role="alert">Error: {actionError}</p>}

      {/* état de chargement initial */}
      {loading && <p>Loading tasks...</p>}

      {/* état d'erreur uniquement une fois le chargement terminé */}
      {!loading && error && <p role="alert">Error: {error}</p>}

      {/* état vide si aucune tâche n'a été renvoyée */}
      {!loading && !error && tasks.length === 0 && <p>No tasks yet.</p>}

      {/* affichage de la liste quand tout est prêt */}
      {!loading && !error && tasks.length > 0 && (
        <ul>
          {tasks.map((task) => (
            <li key={task.id}>
              <label>
                <input
                  type="checkbox"
                  checked={task.done}
                  onChange={(event) =>
                    void handleToggle(task, event.target.checked)
                  }
                />
                <span className={task.done ? "done" : undefined}>
                  {task.title}
                </span>
              </label>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}