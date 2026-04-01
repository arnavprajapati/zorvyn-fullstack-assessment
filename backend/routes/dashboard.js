import express from "express";
import {
  getSummary,
  getCategoryTotals,
  getRecentActivity,
  getMonthlyTrends,
  getWeeklyTrends,
} from "../controllers/dashboard.js";
import { isAuth } from "../middlewares/isAuth.js";

const router = express.Router();

router.use(isAuth);

router.get("/dashboard/summary", getSummary);
router.get("/dashboard/category-totals", getCategoryTotals);
router.get("/dashboard/recent", getRecentActivity);
router.get("/dashboard/monthly-trends", getMonthlyTrends);
router.get("/dashboard/weekly-trends", getWeeklyTrends);

export default router;
