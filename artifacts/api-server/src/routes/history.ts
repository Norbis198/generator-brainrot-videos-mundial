import { Router } from "express";
import { handleGetHistory, handleClearHistory } from "../controllers/historyController.js";

const router = Router();

router.get("/history", handleGetHistory);
router.delete("/history", handleClearHistory);

export default router;
