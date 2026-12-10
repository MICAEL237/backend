import "dotenv/config";
import bcrypt from "bcrypt";
import prisma from "../src/config/prisma";

async function verify() {
  const [user, citizens, reports] = await Promise.all([
    prisma.user.findUnique({
      where: { email: "lienoumicael@gmail.com" },
      select: { first_name: true, last_name: true, role: true, password: true },
    }),
    prisma.user.count({ where: { role: "citoyen" } }),
    prisma.signalemment.count(),
  ]);
  if (!user || !process.env.SEED_MICAEL_PASSWORD) {
    throw new Error("Micael's seed account or password setting is missing.");
  }

  console.log(
    JSON.stringify({
      name: `${user.first_name} ${user.last_name}`,
      role: user.role,
      passwordMatches: await bcrypt.compare(
        process.env.SEED_MICAEL_PASSWORD,
        user.password,
      ),
      citizens,
      reports,
    }),
  );
}

verify()
  .catch((error: unknown) => {
    process.exitCode = 1;
    throw error;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
