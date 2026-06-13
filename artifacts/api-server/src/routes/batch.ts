import { Router } from "express";
import { handleGenerateBatch } from "../controllers/batchController.js";

const router = Router();

router.post("/generate-batch", handleGenerateBatch);

export default router;
