import type { ApiDataResult } from "./types";
import type {
  UpdateProfileInput,
  UserProfileData,
  UserPublicData,
} from "./models/users.types";
import api from "./client";
import { callApi, messageFromError, parseEnvelope } from "./utils";

export const getMyProfile = async (): Promise<
  ApiDataResult<UserProfileData>
> => {
  return callApi(() => api.get("/users/me"));
};

export const updateMyProfile = async (
  input: UpdateProfileInput,
): Promise<ApiDataResult<UserProfileData>> => {
  return callApi(() => api.patch("/users/me", input));
};

export const updateMyProfilePicture = async (
  file: File,
): Promise<ApiDataResult<UserProfileData>> => {
  try {
    const formData = new FormData();
    formData.append("file", file);
    const { data } = await api.patch("/users/me/profile-picture", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return parseEnvelope<UserProfileData>(data);
  } catch (error) {
    return { success: false, error: messageFromError(error) };
  }
};

export const deleteMyProfilePicture = async (): Promise<
  ApiDataResult<UserProfileData>
> => {
  return callApi(() => api.delete("/users/me/profile-picture"));
};

export const getUserById = async (
  userId: string,
): Promise<ApiDataResult<UserPublicData>> => {
  return callApi(() => api.get(`/users/${userId}`));
};
