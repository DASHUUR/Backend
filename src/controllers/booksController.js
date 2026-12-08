import { prisma } from "../db.js";
import { initialUsers } from "./usersController.js";

export const getBooks = async (req, res) => {
  res.json(initialUsers);
};

export const createBook = async (req, res, ) => {
  try {
    const book = await prisma.book.create({
      data: req.body
    });
    res.status(201).json(book);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const updateBook = async (req, res, ) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      return res.status(400).json({ error: "id тоо байх ёстой" });
    }
    const book = await prisma.book.update({
      where: { id },
      data: req.body
    });
    res.json(book);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const deleteBook = async (req, res, ) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      return res.status(400).json({ error: "id тоо байх ёстой" });
    }
    await prisma.book.delete({
      where: { id }
    });
    res.status(204).send();
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
