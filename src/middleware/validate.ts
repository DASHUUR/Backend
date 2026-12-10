import type { RequestHandler } from "express";
import type { z } from "zod";

type ValidationSource = "body" | "query" | "params";

export const validate = <TSchema extends z.ZodTypeAny>(
  schema: TSchema,
  source: ValidationSource = "body"
): RequestHandler => (req, res, next) => {
  const result = schema.safeParse(req[source]);

  if (!result.success) {
    const issue = result.error.issues[0];
    return res.status(400).json({
      message: issue.message,
      field: issue.path.join(".") || source
    });
  }

  req.valid = { ...(req.valid ?? {}), [source]: result.data };
  next();
};
