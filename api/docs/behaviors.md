on envoie POST /tasks avec tous les champs , alors l'API répond 201 avec la tâche créée (elle contient son id)  
on envoie POST /tasks avec  `{ "title": "" }`, alors l'API répond 400 avec `{ "error": "Title is required" }` et aucune tâche n'est créée
on envoie POST /tasks avec titre manquant, alors l'API répond 400 avec `{ "error": "Title is required" }` et aucune tâche n'est créée
on envoie POST /tasks sans aucun corps, alors  l'API répond 400 avec `{ "error": "Request body is required" }` et aucune tâche n'est créée
on envoie POST /tasks avec seulement le titre, alors l'API répond 201 avec la tâche créée, et done vaut false
on envoie POST /tasks  avec la valeur de done écrite sous forme de texte ("false"),  alors l'API répond  400 avec `{ "error": "done must be a boolean" }` et aucune tâche n'est créée
on envoie POST /tasks  avec un dueDate invalide,  alors l'API répond  400 avec `{ "error": "Invalid dueDate" }` et aucune tâche n'est créée
on envoie POST /tasks avec titre fait uniquement d'espaces, alors l'API répond 400 avec `{ "error": "Title is required" }` et aucune tâche n'est créée
on envoie une requête depuis `http://localhost:5173`, alors l'API répond avec `Access-Control-Allow-Origin: http://localhost:5173` et le navigateur autorise le front à lire la réponse
on envoie une requête depuis une origine inconnue `http://evil.example`, alors l'API répond sans `Access-Control-Allow-Origin` et le navigateur bloque la lecture de la réponse
avant un POST JSON depuis `http://localhost:5173`, le navigateur envoie un OPTIONS (preflight), alors l'API répond 204 avec l'origine `http://localhost:5173` et la méthode POST autorisées