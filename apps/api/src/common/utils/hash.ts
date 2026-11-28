import {
  generateSalt,
  hashPassword as hashWithSalt,
  verifyPassword as verifyWithSalt,
} from "./password.crypto";

export const hashPassword = (password: string) => {
  const salt = generateSalt();
  return { hash: hashWithSalt(password, salt), salt };
};

export const verifyPassword = (params: {
  password: string;
  salt: string;
  hash: string;
}) => verifyWithSalt(params.password, params.salt, params.hash);
