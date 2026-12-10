import type { ErrorRequestHandler } from "express";
import { AppError } from "../errors.js";
import { isPrismaError } from "../utils/prisma.js";

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    res.status(err.status).json({ message: err.message, field: err.field });
    return;
  }

  if (isPrismaError(err, "P2025")) {
    res.status(404).json({ message: "Олдсонгүй" });
    return;
  }

  if (isPrismaError(err, "P2002")) {
    res.status(409).json({ message: "Давхардсан утга" });
    return;
  }

  if (isPrismaError(err, "P2003")) {
    res.status(400).json({ message: "Холбоотой өгөгдөл буруу" });
    return;
  }

  console.error(err);
  res.status(500).json({ message: "Internal server error" });
};
