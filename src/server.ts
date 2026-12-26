import { app } from "./app.js";

// définir le port
const PORT = 3000;

// le port sur lequel l'app écoute
app.listen(PORT, () => {
  console.log(`Server listening: http://localhost:${PORT}`);
});