import { Router } from "express";
import { handleGenerateCalendar } from "../controllers/calendarController.js";

const router = Router();

router.post("/generate-calendar", handleGenerateCalendar);

export default router;
