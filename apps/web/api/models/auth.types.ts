import type { AuthProvider, IsoDateString, UserRole } from "./common.types";

export type UserSafe = {
  id: string;
  email: string;
  name: string | null;
  role: UserRole;
  provider: AuthProvider;
  createdAt: IsoDateString;
  updatedAt: IsoDateString;
};

export type AuthSessionData = {
  user: UserSafe;
};
