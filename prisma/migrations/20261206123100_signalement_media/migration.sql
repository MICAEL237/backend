ALTER TABLE "Signalemment"
ADD COLUMN "media" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];

UPDATE "Signalemment"
SET "media" = ARRAY["image"]
WHERE "image" IS NOT NULL AND "image" <> '';
