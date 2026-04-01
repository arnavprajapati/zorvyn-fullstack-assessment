import express from "express";
import {
  createRecord,
  getRecords,
  updateRecord,
  deleteRecord,
} from "../controllers/record.js";
import { isAuth, authorizeRoles } from "../middlewares/isAuth.js";
import { verifyCSRFToken } from "../config/csrfMiddleware.js";

const router = express.Router();

router.use(isAuth);

router.get("/records", authorizeRoles("analyst", "admin"), getRecords);

router.post("/records", authorizeRoles("admin"), verifyCSRFToken, createRecord);
router.put("/records/:id", authorizeRoles("admin"), verifyCSRFToken, updateRecord);
router.delete("/records/:id", authorizeRoles("admin"), verifyCSRFToken, deleteRecord);

export default router;
