import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.$executeRawUnsafe('TRUNCATE TABLE "Book", "Author" RESTART IDENTITY CASCADE');

  const bat = await prisma.author.create({ data: { name: "Бат", email: "bat@mail.mn" } });
  const saraa = await prisma.author.create({ data: { name: "Сараа", email: "saraa@mail.mn" } });

  await prisma.book.createMany({
    data: [
      { title: "Node.js Basics", price: 45000, authorId: bat.id },
      { title: "Express in Action", price: 52000, authorId: bat.id },
      { title: "SQL for Kids", price: 30000, authorId: saraa.id }
    ]
  });
}

main()
  .then(() => console.log("Seed completed: 2 authors, 3 books"))
  .catch(console.error)
  .finally(() => prisma.$disconnect());
