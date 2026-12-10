import type { Request, Response } from "express";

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
    res.status(400).json({ error: "id тоо байх ёстой" });
    return;
  }
  const user = initialUsers.find((item) => item.id === id);
  if (!user) {
    res.status(404).json({ error: "Хэрэглэгч олдсонгүй" });
    return;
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
    res.status(404).json({ error: "Хэрэглэгч олдсонгүй" });
    return;
  }
  initialUsers[index] = { ...initialUsers[index], ...req.body, id };
  res.json(initialUsers[index]);
};

export const deleteUser = (req: Request, res: Response): void => {
  const id = Number(req.params.id);
  const index = initialUsers.findIndex((item) => item.id === id);
  if (index < 0) {
    res.status(404).json({ error: "Хэрэглэгч олдсонгүй" });
    return;
  }
  initialUsers.splice(index, 1);
  res.status(204).send();
};
