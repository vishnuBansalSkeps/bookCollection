const express = require("express");
const app = express();
const port = 4000;

const book_routes= require("./routes/book.js");
app.use(express.json());
// app.get("/", (req, res) => {
//     res.send("✅ Server is up and running!");
// });
app.use("/api/v1/books", book_routes);

app.use((req, res) => {
    res.status(404).json({ error: "Not Found", message: "Route does not exist." });
  });

app.listen(port, ()=>{
    console.log(`API running at http://localhost:${port}/api/v1/books`);
})