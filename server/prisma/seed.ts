import "dotenv/config";
import { PrismaClient, GlucoseSlot } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

const DEMO_EMAIL = "demo@example.com";
const DEMO_PASSWORD = "Demo@12345";

const slots = [
  GlucoseSlot.MORNING_FASTING,
  GlucoseSlot.AFTER_BREAKFAST,
  GlucoseSlot.AFTER_LUNCH,
  GlucoseSlot.AFTER_DINNER,
];

function getToday(): Date {
  const now = new Date();

  return new Date(
    Date.UTC(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    )
  );
}

async function main() {
  console.log("Starting database seed...");

  const hashedPassword = await bcrypt.hash(
    DEMO_PASSWORD,
    12
  );

  const user = await prisma.user.upsert({
    where: {
      email: DEMO_EMAIL,
    },
    update: {
      name: "Demo User",
      password: hashedPassword,
    },
    create: {
      name: "Demo User",
      email: DEMO_EMAIL,
      password: hashedPassword,
    },
  });

  console.log(`Demo user ready: ${user.email}`);

  const today = getToday();

  const currentMonthStart = new Date(
    Date.UTC(
      today.getUTCFullYear(),
      today.getUTCMonth(),
      1
    )
  );

  const previousMonthStart = new Date(
    Date.UTC(
      today.getUTCFullYear(),
      today.getUTCMonth() - 1,
      1
    )
  );

  const readings: {
    userId: string;
    date: Date;
    slot: GlucoseSlot;
    value: number;
  }[] = [];

  // Current month readings
  for (
    let date = new Date(currentMonthStart);
    date <= today;
    date.setUTCDate(date.getUTCDate() + 1)
  ) {
    const day = date.getUTCDate();

    slots.forEach((slot, index) => {
      readings.push({
        userId: user.id,
        date: new Date(date),
        slot,
        value: 90 + ((day * 7 + index * 13) % 75),
      });
    });
  }

  // Previous month readings
  for (
    let date = new Date(previousMonthStart);
    date < currentMonthStart;
    date.setUTCDate(date.getUTCDate() + 1)
  ) {
    const day = date.getUTCDate();

    slots.forEach((slot, index) => {
      readings.push({
        userId: user.id,
        date: new Date(date),
        slot,
        value: 85 + ((day * 5 + index * 17) % 85),
      });
    });
  }

  const result = await prisma.reading.createMany({
    data: readings,
    skipDuplicates: true,
  });

  const totalReadings = await prisma.reading.count({
    where: {
      userId: user.id,
    },
  });

  console.log(
    `New readings inserted: ${result.count}`
  );

  console.log(
    `Total demo readings: ${totalReadings}`
  );

  console.log("\nDatabase seeded successfully!");
  console.log("\nDemo Login Credentials:");
  console.log(`Email: ${DEMO_EMAIL}`);
  console.log(`Password: ${DEMO_PASSWORD}`);
}

main()
  .catch((error) => {
    console.error("Database seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });