import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware";
import {
  createReading,
  getReadings,
  getReadingById,
  updateReading,
  deleteReading,
} from "../controllers/reading.controller";

const router = Router();

router.use(authenticate);

router.post("/", createReading);
router.get("/", getReadings);
router.get("/:id", getReadingById);
router.patch("/:id", updateReading);
router.delete("/:id", deleteReading);

export default router;