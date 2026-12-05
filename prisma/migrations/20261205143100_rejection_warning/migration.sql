CREATE TABLE "AvertissementRejet" (
    "userId" TEXT NOT NULL,
    "jour" TEXT NOT NULL,
    "creeLe" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AvertissementRejet_pkey" PRIMARY KEY ("userId", "jour")
);

ALTER TABLE "AvertissementRejet"
    ADD CONSTRAINT "AvertissementRejet_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE;
