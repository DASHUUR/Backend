import type { Request, Response } from "express";
import type { Prisma } from "@prisma/client";
import { prisma } from "../db.js";
import { notFound } from "../errors.js";
import { getValid } from "../utils/valid.js";
import { toPage } from "../utils/page.js";
import type { CreateBook, IdParams, ListQuery, UpdateBook } from "../schemas/book.js";

const allowedSortFields = new Set(["id", "title", "price", "createdAt"]);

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
  const query = getValid<ListQuery>(req, "query");
  const { page, limit, skip } = getPaging(query);
  const where = buildWhere(query);
  const orderBy = buildOrderBy(query);

  const [books, total] = await Promise.all([
    prisma.book.findMany({ where, orderBy, skip, take: limit, include: { author: true } }),
    prisma.book.count({ where })
  ]);

  const pages = Math.ceil(total / limit);
  if (page > pages && pages > 0) throw notFound("Хуудас");

  res.json(toPage(books, total, page, limit));
};

export const getBookById = async (req: Request, res: Response): Promise<void> => {
  const { id } = getValid<IdParams>(req, "params");
  const book = await prisma.book.findUnique({ where: { id }, include: { author: true } });
  if (!book) throw notFound("Ном");
  res.json(book);
};

export const createBook = async (req: Request, res: Response): Promise<void> => {
  const data = getValid<CreateBook>(req);
  const book = await prisma.book.create({
    data: data as Prisma.BookUncheckedCreateInput,
    include: { author: true }
  });
  res.status(201).json(book);
};

export const updateBook = async (req: Request, res: Response): Promise<void> => {
  const { id } = getValid<IdParams>(req, "params");
  const data = getValid<UpdateBook>(req);
  const book = await prisma.book.update({
    where: { id },
    data: data as Prisma.BookUncheckedUpdateInput
  });
  res.json(book);
};

export const deleteBook = async (req: Request, res: Response): Promise<void> => {
  const { id } = getValid<IdParams>(req, "params");
  await prisma.book.delete({ where: { id } });
  res.status(204).send();
};
