import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { forbidden, unauthorized } from "../errors.js";
import { JWT_SECRET } from "../config.js";

type TokenPayload = jwt.JwtPayload & { role?: "USER" | "ADMIN" };

export const auth: RequestHandler = (req, _res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) throw unauthorized();

  try {
    const payload = jwt.verify(header.slice(7), JWT_SECRET) as TokenPayload;
    if (!payload.sub || (payload.role !== "USER" && payload.role !== "ADMIN")) {
      throw new Error("Invalid token payload");
    }
    req.user = { id: Number(payload.sub), role: payload.role };
    next();
  } catch {
    throw unauthorized();
  }
};

export const requireRole = (role: "USER" | "ADMIN"): RequestHandler =>
  (req, _res, next) => {
    if (!req.user) throw unauthorized();
    if (req.user.role !== role) throw forbidden();
    next();
  };
