import { Router } from "express";
import {
  handleCreateVideoJob,
  handleListVideoJobs,
  handleGetVideoJob,
  handleDeleteVideoJob,
} from "../controllers/videoJobsController.js";

const router = Router();

router.post("/video-jobs", (req, res) => { void handleCreateVideoJob(req, res); });
router.get("/video-jobs", (req, res) => { void handleListVideoJobs(req, res); });
router.get("/video-jobs/:id", (req, res) => { void handleGetVideoJob(req, res); });
router.delete("/video-jobs/:id", (req, res) => { void handleDeleteVideoJob(req, res); });

export default router;
