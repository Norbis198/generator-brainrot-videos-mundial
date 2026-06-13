import { Router } from "express";
import { handleGetAnalytics } from "../controllers/analyticsController.js";

const router = Router();

router.get("/analytics", handleGetAnalytics);

export default router;
