import dotenv from "dotenv";

const result = dotenv.config({
  path: ".env.test",
  override: true,
});

if (result.error) {
  throw new Error("Test environment file is missing.");
}

const databaseUrl = process.env.DATABASE_URL;

if (
  process.env.NODE_ENV !== "test" ||
  !databaseUrl ||
  new URL(databaseUrl).pathname !== "/sweety_test_db"
) {
  throw new Error(
    "Tests must only run against sweety_test_db."
  );
}