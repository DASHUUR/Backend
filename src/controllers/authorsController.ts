import type { Request, Response } from "express";
import type { Prisma } from "@prisma/client";
import { prisma } from "../db.js";
import { conflict, notFound } from "../errors.js";
import { getPaging } from "./booksController.js";
import { getValid } from "../utils/valid.js";
import { toPage } from "../utils/page.js";
import type { AuthorIdParams, AuthorListQuery, CreateAuthor, UpdateAuthor } from "../schemas/author.js";

export const getAuthors = async (req: Request, res: Response): Promise<void> => {
  const query = getValid<AuthorListQuery>(req, "query");
  const { page, limit, skip } = getPaging(query);
  const where: Prisma.AuthorWhereInput = query.q
    ? { name: { contains: query.q, mode: "insensitive" } }
    : {};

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
  if (page > pages && pages > 0) throw notFound("Хуудас");

  res.json(toPage(authors, total, page, limit));
};

export const getAuthorById = async (req: Request, res: Response): Promise<void> => {
  const { id } = getValid<AuthorIdParams>(req, "params");
  const author = await prisma.author.findUnique({
    where: { id },
    include: { _count: { select: { books: true } } }
  });
  if (!author) throw notFound("Зохиогч");
  res.json(author);
};

export const createAuthor = async (req: Request, res: Response): Promise<void> => {
  const data = getValid<CreateAuthor>(req);
  const author = await prisma.author.create({ data });
  res.status(201).json(author);
};

export const updateAuthor = async (req: Request, res: Response): Promise<void> => {
  const { id } = getValid<AuthorIdParams>(req, "params");
  const data = getValid<UpdateAuthor>(req);
  const author = await prisma.author.update({
    where: { id },
    data: data as Prisma.AuthorUpdateInput
  });
  res.json(author);
};

export const deleteAuthor = async (req: Request, res: Response): Promise<void> => {
  const { id } = getValid<AuthorIdParams>(req, "params");
  const bookCount = await prisma.book.count({ where: { authorId: id } });
  if (bookCount > 0) throw conflict("Номтой зохиолчийг устгахгүй");
  await prisma.author.delete({ where: { id } });
  res.status(204).send();
};
