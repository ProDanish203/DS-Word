/** Google / OAuth avatars are stored as full URLs; uploads use S3 object keys. */
export function isExternalPictureUrl(picture: string): boolean {
  return /^https?:\/\//i.test(picture);
}

export function isS3PictureKey(picture: string): boolean {
  return picture.length > 0 && !isExternalPictureUrl(picture);
}

export function resolveUserPicture(
  picture: string | null,
  resolveKey: (key: string) => string | null,
): string | null {
  if (!picture) return null;
  if (isExternalPictureUrl(picture)) return picture;
  return resolveKey(picture);
}
