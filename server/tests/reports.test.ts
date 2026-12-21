import {
  describe,
  it,
  expect,
  beforeAll,
  afterAll,
} from "vitest";

import request from "supertest";
import app from "../src/app";
import prisma from "../src/config/prisma";

const user = {
  name: "Report Test User",
  email: "report-test@example.com",
  password: "Test@12345",
};

const secondUser = {
  name: "Second Report User",
  email: "report-second@example.com",
  password: "Test@12345",
};

let token = "";
let secondToken = "";

const readings = [
  {
    date: "2025-02-15",
    slot: "MORNING_FASTING",
    value: 100,
  },
  {
    date: "2025-02-15",
    slot: "AFTER_BREAKFAST",
    value: 140,
  },
  {
    date: "2025-02-15",
    slot: "AFTER_LUNCH",
    value: 160,
  },
  {
    date: "2025-02-15",
    slot: "AFTER_DINNER",
    value: 120,
  },
  {
    date: "2025-02-01",
    slot: "MORNING_FASTING",
    value: 90,
  },
  {
    date: "2025-02-10",
    slot: "AFTER_LUNCH",
    value: 150,
  },
  {
    date: "2025-02-20",
    slot: "MORNING_FASTING",
    value: 200,
  },
  {
    date: "2025-01-01",
    slot: "MORNING_FASTING",
    value: 80,
  },
  {
    date: "2025-01-15",
    slot: "AFTER_BREAKFAST",
    value: 120,
  },
  {
    date: "2025-01-31",
    slot: "AFTER_DINNER",
    value: 160,
  },
  {
    date: "2024-12-31",
    slot: "MORNING_FASTING",
    value: 110,
  },
];

describe("Glucose Reports API", () => {
  beforeAll(async () => {
    await prisma.user.deleteMany({
      where: {
        email: {
          in: [user.email, secondUser.email],
        },
      },
    });

    const first = await request(app)
      .post("/api/auth/signup")
      .send(user);

    expect(first.status).toBe(201);
    token = first.body.data.token;

    const second = await request(app)
      .post("/api/auth/signup")
      .send(secondUser);

    expect(second.status).toBe(201);
    secondToken = second.body.data.token;

    for (const reading of readings) {
      const response = await request(app)
        .post("/api/readings")
        .set("Authorization", `Bearer ${token}`)
        .send(reading);

      expect(response.status).toBe(201);
    }
  });

  afterAll(async () => {
    await prisma.user.deleteMany({
      where: {
        email: {
          in: [user.email, secondUser.email],
        },
      },
    });

    await prisma.$disconnect();
  });

  it("should return a daily report", async () => {
    const response = await request(app)
      .get("/api/reports/daily?date=2025-02-15")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.readings).toHaveLength(4);
    expect(response.body.data.isEmpty).toBe(false);
  });

  it("should calculate correct daily statistics", async () => {
    const response = await request(app)
      .get("/api/reports/daily?date=2025-02-15")
      .set("Authorization", `Bearer ${token}`);

    expect(response.body.data.statistics).toEqual({
      min: 100,
      max: 160,
      average: 130,
      count: 4,
    });
  });

  it("should return the correct daily date range", async () => {
    const response = await request(app)
      .get("/api/reports/daily?date=2025-02-15")
      .set("Authorization", `Bearer ${token}`);

    expect(response.body.data.startDate)
      .toBe("2025-02-15");

    expect(response.body.data.endDate)
      .toBe("2025-02-15");
  });

  it("should return all four daily meal slots", async () => {
    const response = await request(app)
      .get("/api/reports/daily?date=2025-02-15")
      .set("Authorization", `Bearer ${token}`);

    const slots = response.body.data.readings.map(
      (reading: { slot: string }) => reading.slot
    );

    expect(slots).toEqual(
      expect.arrayContaining([
        "MORNING_FASTING",
        "AFTER_BREAKFAST",
        "AFTER_LUNCH",
        "AFTER_DINNER",
      ])
    );
  });

  it("should return a month-to-date report", async () => {
    const response = await request(app)
      .get("/api/reports/mtd?date=2025-02-15")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.data.readings).toHaveLength(6);
  });

  it("should calculate correct MTD statistics", async () => {
    const response = await request(app)
      .get("/api/reports/mtd?date=2025-02-15")
      .set("Authorization", `Bearer ${token}`);

    expect(response.body.data.statistics).toEqual({
      min: 90,
      max: 160,
      average: 126.7,
      count: 6,
    });
  });

  it("should return the correct MTD date range", async () => {
    const response = await request(app)
      .get("/api/reports/mtd?date=2025-02-15")
      .set("Authorization", `Bearer ${token}`);

    expect(response.body.data.startDate)
      .toBe("2025-02-01");

    expect(response.body.data.endDate)
      .toBe("2025-02-15");
  });

  it("should exclude readings after the selected MTD date", async () => {
    const response = await request(app)
      .get("/api/reports/mtd?date=2025-02-15")
      .set("Authorization", `Bearer ${token}`);

    const values = response.body.data.readings.map(
      (reading: { value: number }) => reading.value
    );

    expect(values).not.toContain(200);
  });

  it("should return the complete previous month", async () => {
    const response = await request(app)
      .get("/api/reports/monthly?date=2025-02-15")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.data.startDate)
      .toBe("2025-01-01");

    expect(response.body.data.endDate)
      .toBe("2025-01-31");

    expect(response.body.data.readings).toHaveLength(3);
  });

  it("should calculate correct monthly statistics", async () => {
    const response = await request(app)
      .get("/api/reports/monthly?date=2025-02-15")
      .set("Authorization", `Bearer ${token}`);

    expect(response.body.data.statistics).toEqual({
      min: 80,
      max: 160,
      average: 120,
      count: 3,
    });
  });

  it("should handle previous month across a year boundary", async () => {
    const response = await request(app)
      .get("/api/reports/monthly?date=2025-01-15")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.data.startDate)
      .toBe("2024-12-01");

    expect(response.body.data.endDate)
      .toBe("2024-12-31");

    expect(response.body.data.statistics.count).toBe(1);
    expect(response.body.data.statistics.average).toBe(110);
  });

  it("should handle February month boundaries", async () => {
    const response = await request(app)
      .get("/api/reports/monthly?date=2025-03-15")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.data.startDate)
      .toBe("2025-02-01");

    expect(response.body.data.endDate)
      .toBe("2025-02-28");

    expect(response.body.data.statistics.count).toBe(7);
  });

  it("should handle leap year February", async () => {
    const response = await request(app)
      .get("/api/reports/monthly?date=2024-03-15")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.data.startDate)
      .toBe("2024-02-01");

    expect(response.body.data.endDate)
      .toBe("2024-02-29");
  });

  it("should return an empty daily report", async () => {
    const response = await request(app)
      .get("/api/reports/daily?date=2025-02-05")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.data.isEmpty).toBe(true);
    expect(response.body.data.readings).toHaveLength(0);

    expect(response.body.data.statistics).toEqual({
      min: null,
      max: null,
      average: null,
      count: 0,
    });
  });

  it("should return an empty MTD report", async () => {
    const response = await request(app)
      .get("/api/reports/mtd?date=2025-04-15")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.data.isEmpty).toBe(true);
    expect(response.body.data.statistics.count).toBe(0);
  });

  it("should return an empty monthly report", async () => {
    const response = await request(app)
      .get("/api/reports/monthly?date=2025-05-15")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.data.isEmpty).toBe(true);
    expect(response.body.data.statistics.count).toBe(0);
  });

  it("should reject a missing report date", async () => {
    const response = await request(app)
      .get("/api/reports/daily")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(400);
  });

  it("should reject an invalid date format", async () => {
    const response = await request(app)
      .get("/api/reports/daily?date=15-02-2025")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(400);
  });

  it("should reject an invalid calendar date", async () => {
    const response = await request(app)
      .get("/api/reports/daily?date=2025-02-30")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(400);
  });

  it("should reject a future report date", async () => {
    const response = await request(app)
      .get("/api/reports/daily?date=2099-01-01")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(400);
  });

  it("should reject unauthenticated report requests", async () => {
    const response = await request(app)
      .get("/api/reports/daily?date=2025-02-15");

    expect(response.status).toBe(401);
  });

  it("should isolate daily reports between users", async () => {
    const response = await request(app)
      .get("/api/reports/daily?date=2025-02-15")
      .set("Authorization", `Bearer ${secondToken}`);

    expect(response.status).toBe(200);
    expect(response.body.data.isEmpty).toBe(true);
    expect(response.body.data.statistics.count).toBe(0);
  });

  it("should isolate MTD reports between users", async () => {
    const response = await request(app)
      .get("/api/reports/mtd?date=2025-02-15")
      .set("Authorization", `Bearer ${secondToken}`);

    expect(response.status).toBe(200);
    expect(response.body.data.statistics.count).toBe(0);
  });

  it("should isolate monthly reports between users", async () => {
    const response = await request(app)
      .get("/api/reports/monthly?date=2025-02-15")
      .set("Authorization", `Bearer ${secondToken}`);

    expect(response.status).toBe(200);
    expect(response.body.data.statistics.count).toBe(0);
  });
});
