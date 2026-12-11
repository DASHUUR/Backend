import express from "express";
import swaggerUi from "swagger-ui-express";
import YAML from "yaml";
import fs from "node:fs";
import path from "node:path";
import booksRouter from "./routes/books.js";
import usersRouter from "./routes/users.js";
import authorsRouter from "./routes/authors.js";
import { notFound } from "./errors.js";
import { errorHandler } from "./middleware/error.js";
import authRouter from "./routes/auth.js";

const app = express();

app.use(express.json());
app.set("json spaces", 2);

const openApiSpec = YAML.parse(
  fs.readFileSync(path.resolve(process.cwd(), "openapi.yaml"), "utf8")
);

app.use("/docs", swaggerUi.serve, swaggerUi.setup(openApiSpec));
app.use("/books", booksRouter);
app.use("/users", usersRouter);
app.use("/authors", authorsRouter);
app.use("/auth", authRouter);
app.use((_req, _res, next) => next(notFound("Endpoint")));
app.use(errorHandler);

const PORT = Number(process.env.PORT) || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
