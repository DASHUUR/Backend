import { prisma } from "../src/db.js";
import bcrypt from "bcrypt";

async function main() {
  await prisma.$executeRawUnsafe(
    'TRUNCATE TABLE "User", "Book", "Author" RESTART IDENTITY CASCADE'
  );

  const passwordHash = await bcrypt.hash("Password123!", 10);
  await prisma.user.createMany({
    data: [
      { email: "user@ufe.mn", name: "UFE User", passwordHash, role: "USER" },
      { email: "admin@ufe.mn", name: "UFE Admin", passwordHash, role: "ADMIN" }
    ]
  });

  const bat = await prisma.author.create({
    data: { name: "Бат" }
  });

  const saraa = await prisma.author.create({
    data: { name: "Сараа" }
  });

  const bold = await prisma.author.create({
    data: { name: "Болд" }
  });

  await prisma.book.createMany({
    data: [
      { title: "Node.js Basics", price: 4500, authorId: bat.id, isAvailable: true },
      { title: "Clean JS", price: 32000, authorId: bat.id, isAvailable: true },
      { title: "SQL for Kids", price: 25000, authorId: saraa.id, isAvailable: true },
      { title: "SQL Joins", price: 27000, authorId: saraa.id, isAvailable: false },
      { title: "REST API Design", price: 39000, authorId: saraa.id, isAvailable: true },
      { title: "Prisma Guide", price: 62000, authorId: bold.id, isAvailable: true },
      { title: "Express Security", price: 66000, authorId: bold.id, isAvailable: true },
      { title: "Prisma Relations", price: 48000, authorId: bold.id, isAvailable: true },
      { title: "Node Streams", price: 72000, authorId: bold.id, isAvailable: false }
    ]
  });

  console.log("Seed completed: 2 users, 3 authors, 9 books");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
