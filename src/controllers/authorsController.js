import { prisma } from "../db.js";
import { getPaging } from "./booksController.js";

export const getAuthors = async (req, res) => {
  try {
    const query = req.valid?.query ?? req.query;
    const { page, limit, skip } = getPaging(query);
    const q = query.q ?? "";
    const where = q ? { name: { contains: q, mode: "insensitive" } } : {};

    const [authors, total] = await Promise.all([
      prisma.author.findMany({
        where,
        orderBy: { name: "asc" },
        skip,
        take: limit,
        include: { _count: { select: { books: true } } }
      }),
      prisma.author.count({ where })
    ]);

    const pages = Math.ceil(total / limit);
    if (page > pages && pages > 0) {
      return res.status(404).json({ error: "Ийм хуудас байхгүй" });
    }

    res.json({
      data: authors,
      meta: { page, limit, total, pages, hasNext: page < pages, hasPrev: page > 1 }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getAuthorById = async (req, res) => {
  const id = req.valid?.params?.id ?? Number(req.params.id);

  try {
    const author = await prisma.author.findUnique({
      where: { id },
      include: { _count: { select: { books: true } } }
    });

    if (!author) return res.status(404).json({ error: "Зохиогч олдсонгүй" });
    res.json(author);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const createAuthor = async (req, res) => {
  try {
    const author = await prisma.author.create({
      data: req.valid.body
    });
    res.status(201).json(author);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const updateAuthor = async (req, res) => {
  const id = req.valid?.params?.id ?? Number(req.params.id);

  try {
    const author = await prisma.author.update({
      where: { id },
      data: req.valid?.body ?? req.body
    });
    res.json(author);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const deleteAuthor = async (req, res) => {
  const id = req.valid?.params?.id ?? Number(req.params.id);

  try {
    await prisma.$transaction([
      prisma.book.updateMany({ where: { authorId: id }, data: { authorId: null } }),
      prisma.author.delete({ where: { id } })
    ]);
    res.status(204).send();
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
