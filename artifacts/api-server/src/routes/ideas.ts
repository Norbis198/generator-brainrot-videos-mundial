import { Router } from "express";
import { handleGenerateIdeas } from "../controllers/ideasController.js";

const router = Router();

router.post("/generate-ideas", handleGenerateIdeas);

export default router;
