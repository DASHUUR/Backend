import { Router } from "express";
import { getBooks, getBookById, createBook, updateBook, deleteBook } from "../controllers/booksController.js";
import { validate } from "../middleware/validate.js";
import { auth, requireRole } from "../middleware/auth.js";
import { createBookSchema, updateBookSchema, listQuerySchema, idParams } from "../schemas/book.js";

const router = Router();

router.get("/", validate(listQuerySchema, "query"), getBooks);
router.get("/:id", validate(idParams, "params"), getBookById);
router.post("/", auth, validate(createBookSchema), createBook);
router.patch("/:id", auth, validate(idParams, "params"), validate(updateBookSchema), updateBook);
router.delete("/:id", auth, requireRole("ADMIN"), validate(idParams, "params"), deleteBook);

export default router;
