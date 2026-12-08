import { prisma } from "../db.js";
import { getPaging } from "./booksController.js";

export const getAuthors = async (req, res) => {
  try {
    const { page, limit, skip } = getPaging(req.query);
    const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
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
