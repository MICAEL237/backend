ALTER TABLE "User" ADD COLUMN "isActive" BOOLEAN NOT NULL DEFAULT true;

CREATE TABLE "SignalementRejet" (
    "signalementId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "rejeteLe" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SignalementRejet_pkey" PRIMARY KEY ("signalementId")
);

CREATE INDEX "SignalementRejet_userId_rejeteLe_idx"
    ON "SignalementRejet"("userId", "rejeteLe");

ALTER TABLE "SignalementRejet"
    ADD CONSTRAINT "SignalementRejet_signalementId_fkey"
    FOREIGN KEY ("signalementId") REFERENCES "Signalemment"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "SignalementRejet"
    ADD CONSTRAINT "SignalementRejet_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE;

INSERT INTO "SignalementRejet" ("signalementId", "userId", "rejeteLe")
SELECT "id", "user", "mod_lw"
FROM "Signalemment"
WHERE "status"::text = 'refusé'
ON CONFLICT ("signalementId") DO NOTHING;
