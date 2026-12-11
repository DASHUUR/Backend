import { z } from "zod";

export const registerSchema = z.object({
  email: z.string().email("Зөв email оруулна уу").trim().toLowerCase(),
  name: z.string().trim().min(2, "name хамгийн багадаа 2 тэмдэгт байна"),
  password: z.string().min(6, "password хамгийн багадаа 6 тэмдэгт байна")
}).strict();

export const loginSchema = z.object({
  email: z.string().email("Зөв email оруулна уу").trim().toLowerCase(),
  password: z.string().min(1, "password хоосон байна")
}).strict();

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
