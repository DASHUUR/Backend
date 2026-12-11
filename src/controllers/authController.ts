import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import type { Request, Response } from "express";
import { prisma } from "../db.js";
import { unauthorized } from "../errors.js";
import { JWT_SECRET } from "../config.js";
import { getValid } from "../utils/valid.js";
import type { LoginInput, RegisterInput } from "../schemas/auth.js";

export const register = async (req: Request, res: Response): Promise<void> => {
  const { email, name, password } = getValid<RegisterInput>(req);
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { email, name, passwordHash },
    select: { id: true, email: true, name: true, role: true }
  });
  res.status(201).json(user);
};

export const login = async (req: Request, res: Response): Promise<void> => {
  const { email, password } = getValid<LoginInput>(req);
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) throw unauthorized("Имэйл эсвэл нууц үг буруу");

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) throw unauthorized("Имэйл эсвэл нууц үг буруу");

  const token = jwt.sign(
    { role: user.role },
    JWT_SECRET,
    { subject: String(user.id), expiresIn: "1h" }
  );
  res.json({ token });
};

export const me = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw unauthorized();
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: { id: true, email: true, name: true, role: true }
  });
  if (!user) throw unauthorized();
  res.json(user);
};
