const { PrismaClient } = require("./src/generated/client");
const dotenv = require("dotenv");
dotenv.config();

const prisma = new PrismaClient({
  datasourceUrl: process.env.DATABASE_URL
});

async function main() {
  try {
    const users = await prisma.user.findMany({
      take: 5,
      select: { id: true, name: true, email: true }
    });
    console.log("Users in DB:", users);
  } catch (error) {
    console.error("Prisma check failed:", error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
