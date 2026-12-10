import { Router } from "express";
import {
  getAuthors,
  getAuthorById,
  createAuthor,
  updateAuthor,
  deleteAuthor
} from "../controllers/authorsController.js";
import { validate } from "../middleware/validate.js";
import {
  createAuthorSchema,
  updateAuthorSchema,
  authorListQuerySchema,
  authorIdParams
} from "../schemas/author.js";

const router = Router();

router.get("/", validate(authorListQuerySchema, "query"), getAuthors);
router.get("/:id", validate(authorIdParams, "params"), getAuthorById);
router.post("/", validate(createAuthorSchema), createAuthor);
router.patch(
  "/:id",
  validate(authorIdParams, "params"),
  validate(updateAuthorSchema),
  updateAuthor
);
router.delete("/:id", validate(authorIdParams, "params"), deleteAuthor);

export default router;
