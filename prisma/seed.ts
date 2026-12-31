import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  const chase = await prisma.loyaltyProgram.upsert({
    where: { name: "Chase Ultimate Rewards" },
    update: {},
    create: {
      name: "Chase Ultimate Rewards",
      type: "bank",
      partnerType: "transfer",
    },
  });

  await prisma.transferPartner.upsert({
    where: { id: "air-canada-aeroplan" },
    update: {},
    create: {
      id: "air-canada-aeroplan",
      partnerName: "Air Canada Aeroplan",
      programId: chase.id,
    },
  });

  await prisma.transferPartner.upsert({
    where: { id: "world-of-hyatt" },
    update: {},
    create: {
      id: "world-of-hyatt",
      partnerName: "World of Hyatt",
      programId: chase.id,
    },
  });

  await prisma.provider.upsert({
    where: { name: "PointPilot Demo" },
    update: { active: true },
    create: {
      name: "PointPilot Demo",
      type: "DEMO",
      active: true,
    },
  });

  console.log("Seeded PointPilot demo configuration.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
