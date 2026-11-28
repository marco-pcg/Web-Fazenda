export type SessionUser = {
  id: string;
  email: string;
  perfil: string;
  permissoes: string[];
};
export function isSessionUser(value: unknown): value is SessionUser {
  if (!value || typeof value !== "object") return false;
  const user = value as Record<string, unknown>;
  return (
    typeof user.id === "string" &&
    typeof user.email === "string" &&
    typeof user.perfil === "string" &&
    Array.isArray(user.permissoes) &&
    user.permissoes.every((item) => typeof item === "string")
  );
}
