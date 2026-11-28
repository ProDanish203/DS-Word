import "dotenv/config";
import { createPrismaClient } from "../src/client.js";

const prisma = createPrismaClient();

const userCount = await prisma.user.count();

console.log("Prisma 7 OK — User.count():", userCount);

await prisma.$disconnect();
