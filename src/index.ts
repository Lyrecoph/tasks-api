import express from "express";

// on définit une variable pour garder express
const app = express();
// port lu depuis l'environnement, 3000 par défaut 
const port = 3000;

// on construire la route
app.get('/health', (_req,res) => {
  res.status(200).json({"ok":true});
})

// port sur lequel on écoute
app.listen(port, ()=>{
  console.log(`Server listing ${port}`)
})