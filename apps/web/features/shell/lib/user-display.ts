export function getDisplayName(name: string | null | undefined, email: string) {
  const trimmed = name?.trim();
  if (trimmed) return trimmed;
  return email.split("@")[0] ?? email;
}

export function getInitials(name: string | null | undefined, email: string) {
  const display = getDisplayName(name, email);
  const parts = display.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0]?.[0] ?? ""}${parts[1]?.[0] ?? ""}`.toUpperCase();
  }
  return display.slice(0, 2).toUpperCase();
}
