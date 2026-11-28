-- RenameColumn (profilePictureKey was added in prior migration; safe if column never existed as picture only)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'User' AND column_name = 'profilePictureKey'
  ) THEN
    ALTER TABLE "User" RENAME COLUMN "profilePictureKey" TO "picture";
  ELSIF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'User' AND column_name = 'picture'
  ) THEN
    ALTER TABLE "User" ADD COLUMN "picture" TEXT;
  END IF;
END $$;