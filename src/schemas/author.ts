import { z } from "zod";

export const createAuthorSchema = z.object({
  name: z.string().trim().min(1, "name хоосон байна")
}).strict();

export const updateAuthorSchema = createAuthorSchema.partial();

export const authorListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  q: z.string().trim().optional()
}).strict();

export const authorIdParams = z.object({
  id: z.coerce.number().int().positive("id эерэг бүхэл тоо байна")
}).strict();

export type CreateAuthor = z.infer<typeof createAuthorSchema>;
export type UpdateAuthor = z.infer<typeof updateAuthorSchema>;
export type AuthorListQuery = z.infer<typeof authorListQuerySchema>;
export type AuthorIdParams = z.infer<typeof authorIdParams>;
