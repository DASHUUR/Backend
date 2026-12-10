export type PrismaErrorLike = {
  code: string;
  meta?: Record<string, unknown>;
};

export function isPrismaError(
  error: unknown,
  code: string
): error is PrismaErrorLike {
  if (typeof error !== "object" || error === null || !("code" in error)) {
    return false;
  }
  return (error as { code?: unknown }).code === code;
}
