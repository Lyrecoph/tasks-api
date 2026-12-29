A-POST /tasks

on envoie POST /tasks avec tous les champs , alors l'API répond 201 avec la tâche créée (elle contient son id)  
on envoie POST /tasks avec  `{ "title": "" }`, alors l'API répond 400 avec `{ "error": "Title is required" }` et aucune tâche n'est créée
on envoie POST /tasks avec titre manquant, alors l'API répond 400 avec `{ "error": "Title is required" }` et aucune tâche n'est créée
on envoie POST /tasks avec un title qui n'est pas une chaîne (`42`), alors l'API répond 400 avec `{ "error": "title must be a string" }` et aucune tâche n'est créée
on envoie POST /tasks sans aucun corps, alors  l'API répond 400 avec `{ "error": "Request body is required" }` et aucune tâche n'est créée
on envoie POST /tasks avec seulement le titre, alors l'API répond 201 avec la tâche créée, et done vaut false
on envoie POST /tasks  avec la valeur de done écrite sous forme de texte ("false"),  alors l'API répond  400 avec `{ "error": "done must be a boolean" }` et aucune tâche n'est créée
on envoie POST /tasks  avec un dueDate invalide,  alors l'API répond  400 avec `{ "error": "Invalid dueDate" }` et aucune tâche n'est créée
on envoie POST /tasks avec titre fait uniquement d'espaces, alors l'API répond 400 avec `{ "error": "Title is required" }` et aucune tâche n'est créée

B- Réponse de CORS

on envoie une requête depuis `http://localhost:5173`, alors l'API répond avec `Access-Control-Allow-Origin: http://localhost:5173` et le navigateur autorise le front à lire la réponse
on envoie une requête depuis une origine inconnue `http://evil.example`, alors l'API répond sans `Access-Control-Allow-Origin` et le navigateur bloque la lecture de la réponse
avant un POST JSON depuis `http://localhost:5173`, le navigateur envoie un OPTIONS (preflight), alors l'API répond 204 avec l'origine `http://localhost:5173` et la méthode POST autorisées

C- PATCH /tasks/:id

on envoie PATCH /tasks/abc, alors l'API répond 400 avec `{ "error": "Invalid task id" }`
on envoie PATCH /tasks/999 (id inexistant) avec un corps valide, alors l'API répond 404 avec `{ "error": "Task not found" }`
on envoie PATCH /tasks/:id sans aucun corps, alors l'API répond 400 avec `{ "error": "Request body is required" }`
on envoie PATCH /tasks/:id avec `{}`, alors l'API répond 400 avec `{ "error": "No fields to update" }`
on envoie PATCH /tasks/:id avec un title qui n'est pas une chaîne (`42`), alors l'API répond 400 avec `{ "error": "title must be a string" }`
on envoie PATCH /tasks/:id avec un title vide ou fait uniquement d'espaces, alors l'API répond 400 avec `{ "error": "Title is required" }`
on envoie PATCH /tasks/:id avec done écrit sous forme de texte ("true"), alors l'API répond 400 avec `{ "error": "done must be a boolean" }`
on envoie PATCH /tasks/:id avec un dueDate invalide, alors l'API répond 400 avec `{ "error": "Invalid dueDate" }`
on envoie PATCH /tasks/:id avec un champ inconnu (par exemple `id`), alors l'API répond 400 avec `{ "error": "Unknown field" }` et l'id de la tâche ne change pas
après une réponse 400, la tâche est restée exactement comme avant
on envoie PATCH /tasks/:id avec `{ "done": true }`, alors l'API répond 200 avec la tâche complète, done vaut true et les autres champs sont inchangés
on envoie PATCH /tasks/:id avec un title entouré d'espaces (`"  Buy milk  "`), alors l'API répond 200 et le title enregistré est `"Buy milk"`