import { describe, it, expect, afterAll } from "vitest";
import prisma from "../src/config/prisma";

describe("Testing environment", () => {
  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("should use test environment", () => {
    expect(process.env.NODE_ENV).toBe("test");
  });

  it("should use separate test database", () => {
    const url = new URL(process.env.DATABASE_URL!);

    expect(url.pathname).toBe("/sweety_test_db");
  });

  it("should connect to test database", async () => {
    const result = await prisma.$queryRaw<
      { database: string }[]
    >`SELECT current_database() AS database`;

    expect(result[0].database).toBe("sweety_test_db");
  });
});
