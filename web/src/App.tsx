import { useEffect, useState } from "react";
import { getTasks } from "./api.ts";
import type { Task } from "./types.ts";

export default function App() {
  // liste des tâches récupérées depuis l'API
  const [tasks, setTasks] = useState<Task[]>([]);
  // vrai tant que le chargement initial est en cours
  const [loading, setLoading] = useState(true);
  // message d'erreur si la requête échoue, sinon null
  const [error, setError] = useState<string | null>(null);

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

  return (
    <main>
      <h1>Tasks</h1>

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
              {task.title} {task.done ? "✓" : ""}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
