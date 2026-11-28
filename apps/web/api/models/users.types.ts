import type { AuthProvider, IsoDateString, UserRole } from "./common.types";

export type UserProfile = {
  id: string;
  email: string;
  name: string | null;
  role: UserRole;
  provider: AuthProvider;
  bio: string | null;
  picture: string | null;
  createdAt: IsoDateString;
  updatedAt: IsoDateString;
};

export type UserPublic = {
  id: string;
  name: string | null;
  bio: string | null;
  picture: string | null;
};

export type UserProfileData = {
  user: UserProfile;
};

export type UserPublicData = {
  user: UserPublic;
};

export type UpdateProfileInput = {
  name?: string;
  bio?: string | null;
};
