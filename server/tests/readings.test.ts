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
  name: "Reading Test User",
  email: "reading-test@example.com",
  password: "Test@12345",
};

const secondUser = {
  name: "Second Test User",
  email: "reading-second@example.com",
  password: "Test@12345",
};

const testDate = "2025-01-15";

let token = "";
let secondToken = "";
let readingId = "";

const reading = {
  date: testDate,
  slot: "MORNING_FASTING",
  value: 105,
};

describe("Glucose Readings API", () => {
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

  it("should create a glucose reading", async () => {
    const response = await request(app)
      .post("/api/readings")
      .set("Authorization", `Bearer ${token}`)
      .send(reading);

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.value).toBe(105);
    expect(response.body.data.slot)
      .toBe("MORNING_FASTING");

    readingId = response.body.data.id;

    expect(readingId).toBeTruthy();
  });

  it("should retrieve all user readings", async () => {
    const response = await request(app)
      .get("/api/readings")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(1);
    expect(response.body.data[0].id).toBe(readingId);
  });

  it("should retrieve a reading by ID", async () => {
    const response = await request(app)
      .get(`/api/readings/${readingId}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.data.id).toBe(readingId);
  });

  it("should update a glucose reading", async () => {
    const response = await request(app)
      .patch(`/api/readings/${readingId}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ value: 115 });

    expect(response.status).toBe(200);
    expect(response.body.data.value).toBe(115);
  });

  it("should reject duplicate meal slots", async () => {
    const response = await request(app)
      .post("/api/readings")
      .set("Authorization", `Bearer ${token}`)
      .send(reading);

    expect(response.status).toBe(409);
  });

  it("should reject glucose below 40", async () => {
    const response = await request(app)
      .post("/api/readings")
      .set("Authorization", `Bearer ${token}`)
      .send({ ...reading, value: 39 });

    expect(response.status).toBe(400);
  });

  it("should reject glucose above 600", async () => {
    const response = await request(app)
      .post("/api/readings")
      .set("Authorization", `Bearer ${token}`)
      .send({ ...reading, value: 601 });

    expect(response.status).toBe(400);
  });

  it("should reject decimal glucose values", async () => {
    const response = await request(app)
      .post("/api/readings")
      .set("Authorization", `Bearer ${token}`)
      .send({ ...reading, value: 105.5 });

    expect(response.status).toBe(400);
  });

  it("should reject future dates", async () => {
    const response = await request(app)
      .post("/api/readings")
      .set("Authorization", `Bearer ${token}`)
      .send({
        ...reading,
        date: "2099-01-01",
      });

    expect(response.status).toBe(400);
  });

  it("should reject invalid calendar dates", async () => {
    const response = await request(app)
      .post("/api/readings")
      .set("Authorization", `Bearer ${token}`)
      .send({
        ...reading,
        date: "2025-02-30",
      });

    expect(response.status).toBe(400);
  });

  it("should reject invalid meal slots", async () => {
    const response = await request(app)
      .post("/api/readings")
      .set("Authorization", `Bearer ${token}`)
      .send({
        ...reading,
        slot: "INVALID_SLOT",
      });

    expect(response.status).toBe(400);
  });

  it("should reject missing required fields", async () => {
    const response = await request(app)
      .post("/api/readings")
      .set("Authorization", `Bearer ${token}`)
      .send({
        date: testDate,
        slot: "AFTER_BREAKFAST",
      });

    expect(response.status).toBe(400);
  });

  it("should reject invalid updates", async () => {
    const response = await request(app)
      .patch(`/api/readings/${readingId}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ value: 700 });

    expect(response.status).toBe(400);
  });

  it("should reject an empty update", async () => {
    const response = await request(app)
      .patch(`/api/readings/${readingId}`)
      .set("Authorization", `Bearer ${token}`)
      .send({});

    expect(response.status).toBe(400);
  });

  it("should reject invalid reading IDs", async () => {
    const response = await request(app)
      .get("/api/readings/invalid-id")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(400);
  });

  it("should reject unauthenticated requests", async () => {
    const response = await request(app)
      .get("/api/readings");

    expect(response.status).toBe(401);
  });

  it("should allow four different meal slots per day", async () => {
    const slots = [
      "AFTER_BREAKFAST",
      "AFTER_LUNCH",
      "AFTER_DINNER",
    ];

    for (const slot of slots) {
      const response = await request(app)
        .post("/api/readings")
        .set("Authorization", `Bearer ${token}`)
        .send({
          date: testDate,
          slot,
          value: 130,
        });

      expect(response.status).toBe(201);
    }

    const response = await request(app)
      .get("/api/readings")
      .set("Authorization", `Bearer ${token}`);

    expect(response.body.data).toHaveLength(4);
  });

  it("should prevent a fifth reading for the same day", async () => {
    const response = await request(app)
      .post("/api/readings")
      .set("Authorization", `Bearer ${token}`)
      .send({
        date: testDate,
        slot: "AFTER_DINNER",
        value: 140,
      });

    expect(response.status).toBe(409);
  });

  it("should reject updates causing duplicate slots", async () => {
    const response = await request(app)
      .patch(`/api/readings/${readingId}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ slot: "AFTER_BREAKFAST" });

    expect(response.status).toBe(409);
  });

  it("should paginate readings correctly", async () => {
    const response = await request(app)
      .get("/api/readings?page=1&limit=2")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(2);
    expect(response.body.pagination.total).toBe(4);
    expect(response.body.pagination.totalPages).toBe(2);
    expect(response.body.pagination.hasNextPage).toBe(true);
  });

  it("should retrieve the second page", async () => {
    const response = await request(app)
      .get("/api/readings?page=2&limit=2")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(2);
    expect(response.body.pagination.hasNextPage).toBe(false);
    expect(response.body.pagination.hasPreviousPage).toBe(true);
  });

  it("should reject invalid pagination", async () => {
    const response = await request(app)
      .get("/api/readings?page=0&limit=2")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(400);
  });

  it("should reject an excessive page limit", async () => {
    const response = await request(app)
      .get("/api/readings?page=1&limit=101")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(400);
  });

  it("should isolate readings between users", async () => {
    const response = await request(app)
      .get("/api/readings")
      .set("Authorization", `Bearer ${secondToken}`);

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(0);
  });

  it("should prevent reading another user's data", async () => {
    const response = await request(app)
      .get(`/api/readings/${readingId}`)
      .set("Authorization", `Bearer ${secondToken}`);

    expect(response.status).toBe(404);
  });

  it("should prevent updating another user's data", async () => {
    const response = await request(app)
      .patch(`/api/readings/${readingId}`)
      .set("Authorization", `Bearer ${secondToken}`)
      .send({ value: 200 });

    expect(response.status).toBe(404);
  });

  it("should prevent deleting another user's data", async () => {
    const response = await request(app)
      .delete(`/api/readings/${readingId}`)
      .set("Authorization", `Bearer ${secondToken}`);

    expect(response.status).toBe(404);
  });

  it("should allow the owner to delete a reading", async () => {
    const response = await request(app)
      .delete(`/api/readings/${readingId}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
  });

  it("should return 404 for a deleted reading", async () => {
    const response = await request(app)
      .get(`/api/readings/${readingId}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(404);
  });

  it("should return updated count after deletion", async () => {
    const response = await request(app)
      .get("/api/readings")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(3);
    expect(response.body.pagination.total).toBe(3);
  });
});
