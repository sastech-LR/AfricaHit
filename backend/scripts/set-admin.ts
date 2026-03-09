import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const email = "sokpahakinsaye@gmail.com";

  const existing = await prisma.user.findUnique({ where: { email } });

  if (existing) {
    const updated = await prisma.user.update({
      where: { email },
      data: { role: "admin" },
    });
    console.log(`Updated ${updated.email} to admin role`);
  } else {
    // Create the admin user directly
    const newUser = await prisma.user.create({
      data: {
        id: crypto.randomUUID(),
        name: "Akin S. Sokpah",
        email,
        emailVerified: true,
        role: "admin",
      },
    });
    console.log(`Created admin user: ${newUser.email}`);
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
