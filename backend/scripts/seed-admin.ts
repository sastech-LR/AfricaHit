import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // Check if admin exists
  const existing = await prisma.user.findUnique({
    where: { email: "sokpahakinsaye@gmail.com" },
  });

  if (existing) {
    // Update role to admin
    await prisma.user.update({
      where: { email: "sokpahakinsaye@gmail.com" },
      data: { role: "admin" },
    });
    console.log("Admin role set for sokpahakinsaye@gmail.com");
  } else {
    console.log("Admin user not yet registered. Run the seed after the user logs in.");
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
