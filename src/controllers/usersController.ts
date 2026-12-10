import type { Request, Response } from "express";
import { badRequest, notFound } from "../errors.js";

type User = {
  id: number;
  name: string;
  email: string;
  role: string;
};

export const initialUsers: User[] = [
  { id: 1, name: "Bat-Erdene", email: "bat@example.com", role: "admin" },
  { id: 2, name: "Nomin", email: "nomin@example.com", role: "member" },
  { id: 3, name: "Temuulen", email: "temuulen@example.com", role: "member" },
  { id: 4, name: "Saruul", email: "saruul@example.com", role: "librarian" }
];

export const getUsers = (_req: Request, res: Response): void => {
  res.json(initialUsers);
};

export const getUserById = (req: Request, res: Response): void => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    throw badRequest("id тоо байх ёстой", "id");
  }
  const user = initialUsers.find((item) => item.id === id);
  if (!user) {
    throw notFound("Хэрэглэгч");
  }
  res.json(user);
};

export const createUser = (req: Request, res: Response): void => {
  const user: User = { id: initialUsers.length + 1, ...req.body };
  initialUsers.push(user);
  res.status(201).json(user);
};

export const updateUser = (req: Request, res: Response): void => {
  const id = Number(req.params.id);
  const index = initialUsers.findIndex((item) => item.id === id);
  if (index < 0) {
    throw notFound("Хэрэглэгч");
  }
  initialUsers[index] = { ...initialUsers[index], ...req.body, id };
  res.json(initialUsers[index]);
};

export const deleteUser = (req: Request, res: Response): void => {
  const id = Number(req.params.id);
  const index = initialUsers.findIndex((item) => item.id === id);
  if (index < 0) {
    throw notFound("Хэрэглэгч");
  }
  initialUsers.splice(index, 1);
  res.status(204).send();
};
