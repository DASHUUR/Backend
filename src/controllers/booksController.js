import { prisma } from "../db.js";

const allowedSortFields = new Set(["id", "title", "price", "createdAt"]);

export function getPaging(query) {
  const requestedPage = Number(query.page);
  const requestedLimit = Number(query.limit);
  const page = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const limitValue = Number.isInteger(requestedLimit) && requestedLimit > 0 ? requestedLimit : 10;
  const limit = Math.min(50, limitValue);

  return { page, limit, skip: (page - 1) * limit };
}

export function buildWhere(query) {
  const where = {};
  const q = typeof query.q === "string" ? query.q.trim() : "";

  if (q) where.title = { contains: q, mode: "insensitive" };
  if (query.available === "true" || query.available === "false") {
    where.isAvailable = query.available === "true";
  }
  if (typeof query.author === "string" && query.author.trim()) {
    where.author = { is: { name: { contains: query.author.trim(), mode: "insensitive" } } };
  }
  const authorId = Number(query.authorId);
  if (Number.isInteger(authorId) && authorId > 0) where.authorId = authorId;
  return where;
}

export function buildOrderBy(query) {
  const sort = allowedSortFields.has(query.sort) ? query.sort : "createdAt";
  return { [sort]: query.order === "asc" ? "asc" : "desc" };
}

export const getBooks = async (req, res) => {
  try {
    const { page, limit, skip } = getPaging(req.query);
    const where = buildWhere(req.query);
    const orderBy = buildOrderBy(req.query);

    const [books, total] = await Promise.all([
      prisma.book.findMany({ where, orderBy, skip, take: limit, include: { author: true } }),
      prisma.book.count({ where })
    ]);

    const pages = Math.ceil(total / limit);
    if (page > pages && pages > 0) {
      return res.status(404).json({ error: "Ийм хуудас байхгүй" });
    }

    res.json({
      data: books,
      meta: { page, limit, total, pages, hasNext: page < pages, hasPrev: page > 1 }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getBookById = async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ error: "id тоо байх ёстой" });
  }

  try {
    const book = await prisma.book.findUnique({
      where: { id },
      include: { author: true }
    });

    if (!book) return res.status(404).json({ error: "Ном олдсонгүй" });
    res.json(book);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const createBook = async (req, res) => {
  try {
    const { title, price, authorId, isAvailable } = req.body;
    if (
      typeof title !== "string" || !title.trim() ||
      !Number.isInteger(price) ||
      !Number.isInteger(authorId)
    ) {
      return res.status(400).json({
        error: "title, price, authorId заавал зөв утгатай байна"
      });
    }

    const book = await prisma.book.create({
      data: {
        title: title.trim(),
        price,
        authorId,
        ...(typeof isAvailable === "boolean" ? { isAvailable } : {})
      },
      include: { author: true }
    });
    res.status(201).json(book);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const updateBook = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: "id тоо байх ёстой" });
    const book = await prisma.book.update({ where: { id }, data: req.body });
    res.json(book);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const deleteBook = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: "id тоо байх ёстой" });
    await prisma.book.delete({ where: { id } });
    res.status(204).send();
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
