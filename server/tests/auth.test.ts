import {
  describe,
  it,
  expect,
  beforeAll,
  afterAll,
} from "vitest";
import request from "supertest";
import bcrypt from "bcrypt";
import app from "../src/app";
import prisma from "../src/config/prisma";

const testUser = {
  name: "Test User",
  email: "auth-test@example.com",
  password: "Test@12345",
};

let token = "";

describe("Authentication API", () => {
  beforeAll(async () => {
    await prisma.user.deleteMany({
      where: { email: testUser.email },
    });
  });

  afterAll(async () => {
    await prisma.user.deleteMany({
      where: { email: testUser.email },
    });

    await prisma.$disconnect();
  });

  it("should register a new user", async () => {
    const response = await request(app)
      .post("/api/auth/signup")
      .send(testUser);

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.user.email)
      .toBe(testUser.email);
    expect(response.body.data.token).toBeTruthy();
    expect(response.body.data.user.password)
      .toBeUndefined();
  });

  it("should store a hashed password", async () => {
    const user = await prisma.user.findUnique({
      where: { email: testUser.email },
    });

    expect(user).not.toBeNull();
    expect(user!.password).not.toBe(testUser.password);

    const matches = await bcrypt.compare(
      testUser.password,
      user!.password
    );

    expect(matches).toBe(true);
  });

  it("should reject duplicate registration", async () => {
    const response = await request(app)
      .post("/api/auth/signup")
      .send(testUser);

    expect(response.status).toBe(409);
    expect(response.body.success).toBe(false);
  });

  it("should reject an invalid email", async () => {
    const response = await request(app)
      .post("/api/auth/signup")
      .send({
        ...testUser,
        email: "invalid-email",
      });

    expect(response.status).toBe(400);
  });

  it("should reject a short password", async () => {
    const response = await request(app)
      .post("/api/auth/signup")
      .send({
        ...testUser,
        email: "short-password@example.com",
        password: "123",
      });

    expect(response.status).toBe(400);
  });

  it("should reject missing required fields", async () => {
    const response = await request(app)
      .post("/api/auth/signup")
      .send({});

    expect(response.status).toBe(400);
  });

  it("should login with valid credentials", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: testUser.email,
        password: testUser.password,
      });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.token).toBeTruthy();

    token = response.body.data.token;
  });

  it("should reject an incorrect password", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: testUser.email,
        password: "Wrong@12345",
      });

    expect(response.status).toBe(401);
  });

  it("should reject an unregistered email", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "nonexistent@example.com",
        password: testUser.password,
      });

    expect(response.status).toBe(401);
  });

  it("should return the authenticated user profile", async () => {
    const response = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.email).toBe(testUser.email);
    expect(response.body.data.password).toBeUndefined();
  });

  it("should reject requests without a token", async () => {
    const response = await request(app)
      .get("/api/auth/me");

    expect(response.status).toBe(401);
  });

  it("should reject an invalid token", async () => {
    const response = await request(app)
      .get("/api/auth/me")
      .set("Authorization", "Bearer invalid-token");

    expect(response.status).toBe(401);
  });
});
