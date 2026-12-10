import type { Request, Response } from "express";
import type { Prisma } from "@prisma/client";
import { prisma } from "../db.js";
import type { CreateBook, ListQuery, UpdateBook } from "../schemas/book.js";

const allowedSortFields = new Set(["id", "title", "price", "createdAt"]);

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Unknown error";
}

export function getPaging(query: Pick<ListQuery, "page" | "limit">) {
  const limit = Math.min(50, query.limit);
  return { page: query.page, limit, skip: (query.page - 1) * limit };
}

export function buildWhere(query: ListQuery): Prisma.BookWhereInput {
  const where: Prisma.BookWhereInput = {};
  const q = query.q ?? "";

  if (q) where.title = { contains: q, mode: "insensitive" };
  if (query.available !== undefined) {
    where.isAvailable = query.available === "true";
  }
  if (query.author) {
    where.author = {
      is: { name: { contains: query.author, mode: "insensitive" } }
    };
  }
  if (query.authorId !== undefined) where.authorId = query.authorId;
  return where;
}

export function buildOrderBy(query: ListQuery): Prisma.BookOrderByWithRelationInput {
  const sort = allowedSortFields.has(query.sort) ? query.sort : "createdAt";
  return { [sort]: query.order } as Prisma.BookOrderByWithRelationInput;
}

export const getBooks = async (req: Request, res: Response): Promise<void> => {
  try {
    const query = req.valid?.query as ListQuery;
    const { page, limit, skip } = getPaging(query);
    const where = buildWhere(query);
    const orderBy = buildOrderBy(query);

    const [books, total] = await Promise.all([
      prisma.book.findMany({ where, orderBy, skip, take: limit, include: { author: true } }),
      prisma.book.count({ where })
    ]);

    const pages = Math.ceil(total / limit);
    if (page > pages && pages > 0) {
      res.status(404).json({ error: "Ийм хуудас байхгүй" });
      return;
    }

    res.json({
      data: books,
      meta: { page, limit, total, pages, hasNext: page < pages, hasPrev: page > 1 }
    });
  } catch (error) {
    res.status(500).json({ error: errorMessage(error) });
  }
};

export const getBookById = async (req: Request, res: Response): Promise<void> => {
  const id = (req.valid?.params as { id: number }).id;

  try {
    const book = await prisma.book.findUnique({ where: { id }, include: { author: true } });
    if (!book) {
      res.status(404).json({ error: "Ном олдсонгүй" });
      return;
    }
    res.json(book);
  } catch (error) {
    res.status(500).json({ error: errorMessage(error) });
  }
};

export const createBook = async (req: Request, res: Response): Promise<void> => {
  try {
    const data = req.valid?.body as CreateBook;
    const book = await prisma.book.create({
      data: data as Prisma.BookUncheckedCreateInput,
      include: { author: true }
    });
    res.status(201).json(book);
  } catch (error) {
    res.status(400).json({ error: errorMessage(error) });
  }
};

export const updateBook = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = (req.valid?.params as { id: number }).id;
    const data = req.valid?.body as UpdateBook;
    const book = await prisma.book.update({
      where: { id },
      data: data as Prisma.BookUncheckedUpdateInput
    });
    res.json(book);
  } catch (error) {
    res.status(400).json({ error: errorMessage(error) });
  }
};

export const deleteBook = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = (req.valid?.params as { id: number }).id;
    await prisma.book.delete({ where: { id } });
    res.status(204).send();
  } catch (error) {
    res.status(400).json({ error: errorMessage(error) });
  }
};
