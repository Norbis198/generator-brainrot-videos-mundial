import { Router } from "express";
import {
  handleAddScheduleItem,
  handleListScheduleItems,
  handleGetScheduleItem,
  handleUpdateScheduleItem,
  handleDeleteScheduleItem,
  handleExportIcs,
  handleExportCsv,
} from "../controllers/scheduleController.js";

const router = Router();

router.post("/schedule", (req, res) => { void handleAddScheduleItem(req, res); });
router.get("/schedule", (req, res) => { void handleListScheduleItems(req, res); });
router.get("/schedule/:id", (req, res) => { void handleGetScheduleItem(req, res); });
router.patch("/schedule/:id", (req, res) => { void handleUpdateScheduleItem(req, res); });
router.delete("/schedule/:id", (req, res) => { void handleDeleteScheduleItem(req, res); });
router.get("/export/schedule.ics", (req, res) => { void handleExportIcs(req, res); });
router.get("/export/schedule.csv", (req, res) => { void handleExportCsv(req, res); });

export default router;
