import { prisma } from "../db.js";

export const getAuthors = async (_req, res) => {
  try {
    const authors = await prisma.author.findMany({
      include: { _count: { select: { books: true } } },
      orderBy: { id: "asc" }
    });
    res.json(authors);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getAuthor = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const author = await prisma.author.findUnique({
      where: { id },
      include: { _count: { select: { books: true } } }
    });
    if (!author) return res.status(404).json({ message: "Зохиогч олдсонгүй" });
    res.json(author);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const createAuthor = async (req, res) => {
  try {
    const author = await prisma.author.create({
      data: { name: req.body.name, email: req.body.email }
    });
    res.status(201).json(author);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const getAuthorBooks = async (req, res) => {
  try {
    const authorId = Number(req.params.id);
    const author = await prisma.author.findUnique({
      where: { id: authorId },
      include: { books: { include: { author: true } } }
    });
    if (!author) return res.status(404).json({ message: "Зохиогч олдсонгүй" });
    res.json(author.books);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const updateAuthor = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const author = await prisma.author.update({
      where: { id },
      data: { name: req.body.name, email: req.body.email }
    });
    res.json(author);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const deleteAuthor = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const count = await prisma.book.count({ where: { authorId: id } });
    if (count > 0) {
      return res.status(409).json({ message: "Номтой зохиолчийг устгахгүй" });
    }
    await prisma.author.delete({ where: { id } });
    res.status(204).send();
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
