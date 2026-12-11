import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DIRECT_URL }),
});

const lensPricing = {
  WHITE: { ZERO: 0, SINGLE_VISION: 300, BIFOCAL: 800, PROGRESSIVE: 1200 },
  BLUECUT: { ZERO: 450, SINGLE_VISION: 500, BIFOCAL: 1300, PROGRESSIVE: 2000 },
  PHOTOCHROMIC: { ZERO: 400, SINGLE_VISION: 450, BIFOCAL: 1400, PROGRESSIVE: 2000 },
  PHOTO_BLUECUT: { ZERO: 900, SINGLE_VISION: 1000, BIFOCAL: 2500, PROGRESSIVE: 3500 },
} as const;

async function main() {
  const email = process.env.ADMIN_SEED_EMAIL!;
  const password = process.env.ADMIN_SEED_PASSWORD!;
  await prisma.adminUser.upsert({
    where: { email },
    update: {},
    create: { email, name: "Admin", passwordHash: await bcrypt.hash(password, 12) },
  });

  for (const name of ["Gentle Monster", "Oakley", "Off-White", "Ray-Ban", "Prada", "FRAMOOS Studio"]) {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    await prisma.brand.upsert({ where: { slug }, update: {}, create: { name, slug } });
  }

  for (const [type, powers] of Object.entries(lensPricing)) {
    for (const [power, price] of Object.entries(powers)) {
      await prisma.lensOption.upsert({
        where: { type_power: { type: type as any, power: power as any } },
        update: { price },
        create: { type: type as any, power: power as any, price },
      });
    }
  }
  console.log("Seed done");
}

main().finally(() => prisma.$disconnect());