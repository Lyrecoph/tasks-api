A- Liste des tâches

on ouvre la page, alors « Loading tasks... » s'affiche pendant le chargement, puis disparaît quand l'API a répondu
on ouvre la page et l'API renvoie des tâches, alors la liste affiche le titre de chacune
on ouvre la page et l'API renvoie une liste vide, alors la page affiche « No tasks yet. »
on ouvre la page et le chargement échoue (erreur de l'API ou API injoignable), alors la page affiche « Error: » suivi du message, et la liste n'est pas affichée
le formulaire de création est affiché dans tous les cas, même pendant le chargement ou après un échec du chargement

B- Création d'une tâche

on saisit un titre et on valide, alors la tâche est envoyée à l'API, apparaît à la fin de la liste sans recharger la page, et le champ est vidé
on valide un titre entouré d'espaces, alors l'API reçoit le titre sans les espaces autour
on valide un titre vide ou fait uniquement d'espaces, alors rien n'est envoyé à l'API et aucun message n'est affiché
la création échoue (erreur de l'API ou API injoignable), alors « Error: » suivi du message s'affiche sous le formulaire, la liste reste affichée et le champ garde ce qui a été saisi
on valide à nouveau après un échec, alors l'ancien message d'erreur disparaît

C- Case à cocher

chaque tâche affiche une case à cocher, cochée quand done vaut true
on coche la case d'une tâche non terminée (done vaut false), alors l'interface envoie PATCH /tasks/:id avec `{ "done": true }`, et une fois la réponse 200 reçue, la tâche est terminée et la case reste cochée
on décoche la case d'une tâche terminée (done vaut true), alors l'interface envoie PATCH /tasks/:id avec `{ "done": false }`, et une fois la réponse 200 reçue, la tâche n'est plus terminée et la case reste décochée
le titre est barré quand done vaut true et ne l'est pas quand done vaut false
seule la tâche cliquée change, les autres restent comme avant
si l'API répond par une erreur ou ne répond pas, la case reste dans son état d'avant, « Error: » suivi du message s'affiche et la liste reste affichée