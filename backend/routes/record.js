import express from "express";
import {
  createRecord,
  getRecords,
  updateRecord,
  deleteRecord,
} from "../controllers/record.js";
import { isAuth } from "../middlewares/isAuth.js";
import { verifyCSRFToken } from "../config/csrfMiddleware.js";

const router = express.Router();

// all record routes require authentication
router.use(isAuth);

router.post("/records", verifyCSRFToken, createRecord);
router.get("/records", getRecords);
router.put("/records/:id", verifyCSRFToken, updateRecord);
router.delete("/records/:id", verifyCSRFToken, deleteRecord);

export default router;
