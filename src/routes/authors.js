import { Router } from "express";
import {
  getAuthors,
  getAuthor,
  createAuthor,
  getAuthorBooks,
  updateAuthor,
  deleteAuthor
} from "../controllers/authorsController.js";

const router = Router();

router.get("/", getAuthors);
router.get("/:id/books", getAuthorBooks);
router.get("/:id", getAuthor);
router.post("/", createAuthor);
router.patch("/:id", updateAuthor);
router.delete("/:id", deleteAuthor);

export default router;
