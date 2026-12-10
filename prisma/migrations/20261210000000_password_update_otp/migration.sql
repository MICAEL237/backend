ALTER TABLE "User"
ADD COLUMN "otpExpiresAt" TIMESTAMP(3),
ADD COLUMN "otpAttempts" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "otpVerifiedAt" TIMESTAMP(3);

CREATE INDEX "User_otpExpiresAt_idx" ON "User"("otpExpiresAt");
