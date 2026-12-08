import { Router } from "express";
import { getAuthors } from "../controllers/authorsController.js";

const router = Router();

router.get("/", getAuthors);

export default router;
