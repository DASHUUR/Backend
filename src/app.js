import express from "express";
import booksRouter from "./routes/books.js";
import usersRouter from "./routes/users.js";
import authorsRouter from "./routes/authors.js";

const app = express();

app.use(express.json());
app.set("json spaces", 2);
app.use("/books", booksRouter);
app.use("/users", usersRouter);
app.use("/authors", authorsRouter);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
