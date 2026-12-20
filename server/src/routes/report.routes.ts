import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware";
import {
  getDailyReport,
  getMTDReport,
  getMonthlyReport,
} from "../controllers/report.controller";

const router = Router();

router.use(authenticate);

router.get("/daily", getDailyReport);
router.get("/mtd", getMTDReport);
router.get("/monthly", getMonthlyReport);

export default router;