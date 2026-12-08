import { Router } from "express";
import {
  getBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook
} from "../controllers/booksController.js";
import { validate } from "../middleware/validate.js";
import {
  createBookSchema,
  updateBookSchema,
  listQuerySchema,
  idParams
} from "../schemas/book.js";

const router = Router();

router.get("/", validate(listQuerySchema, "query"), getBooks);
router.get("/:id", validate(idParams, "params"), getBookById);
router.post("/", validate(createBookSchema), createBook);
router.patch(
  "/:id",
  validate(idParams, "params"),
  validate(updateBookSchema),
  updateBook
);
router.delete("/:id", validate(idParams, "params"), deleteBook);

export default router;
