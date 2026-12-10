import type { Request, Response } from "express";
import type { Prisma } from "@prisma/client";
import { prisma } from "../db.js";
import { getPaging } from "./booksController.js";
import type { AuthorListQuery, CreateAuthor, UpdateAuthor } from "../schemas/author.js";

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Unknown error";
}

export const getAuthors = async (req: Request, res: Response): Promise<void> => {
  try {
    const query = req.valid?.query as AuthorListQuery;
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
    if (page > pages && pages > 0) {
      res.status(404).json({ error: "Ийм хуудас байхгүй" });
      return;
    }

    res.json({
      data: authors,
      meta: { page, limit, total, pages, hasNext: page < pages, hasPrev: page > 1 }
    });
  } catch (error) {
    res.status(500).json({ error: errorMessage(error) });
  }
};

export const getAuthorById = async (req: Request, res: Response): Promise<void> => {
  const id = (req.valid?.params as { id: number }).id;

  try {
    const author = await prisma.author.findUnique({
      where: { id },
      include: { _count: { select: { books: true } } }
    });
    if (!author) {
      res.status(404).json({ error: "Зохиогч олдсонгүй" });
      return;
    }
    res.json(author);
  } catch (error) {
    res.status(500).json({ error: errorMessage(error) });
  }
};

export const createAuthor = async (req: Request, res: Response): Promise<void> => {
  try {
    const data = req.valid?.body as CreateAuthor;
    const author = await prisma.author.create({ data });
    res.status(201).json(author);
  } catch (error) {
    res.status(400).json({ error: errorMessage(error) });
  }
};

export const updateAuthor = async (req: Request, res: Response): Promise<void> => {
  const id = (req.valid?.params as { id: number }).id;

  try {
    const data = req.valid?.body as UpdateAuthor;
    const author = await prisma.author.update({
      where: { id },
      data: data as Prisma.AuthorUpdateInput
    });
    res.json(author);
  } catch (error) {
    res.status(400).json({ error: errorMessage(error) });
  }
};

export const deleteAuthor = async (req: Request, res: Response): Promise<void> => {
  const id = (req.valid?.params as { id: number }).id;

  try {
    await prisma.$transaction([
      prisma.book.updateMany({ where: { authorId: id }, data: { authorId: null } }),
      prisma.author.delete({ where: { id } })
    ]);
    res.status(204).send();
  } catch (error) {
    res.status(400).json({ error: errorMessage(error) });
  }
};
