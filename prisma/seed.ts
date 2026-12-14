import { PrismaClient } from "@prisma/client";
import { normalizePhone } from "../src/lib/auth";

const prisma = new PrismaClient();

async function main() {
  const rawPhone = process.env.ADMIN_PHONE;
  const passwordHash = process.env.ADMIN_PASSWORD_HASH;

  if (!rawPhone || !passwordHash) {
    throw new Error(
      "ADMIN_PHONE and ADMIN_PASSWORD_HASH must be set in environment variables before running seed."
    );
  }

  const phone = normalizePhone(rawPhone);

  await prisma.admin.upsert({
    where: { phone },
    update: { passwordHash },
    create: {
      phone,
      passwordHash,
    },
  });

  console.log(`Seeded single admin account: ${phone}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
