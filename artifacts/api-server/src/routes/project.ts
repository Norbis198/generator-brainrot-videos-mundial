import { Router } from "express";
import {
  handleGenerateProject,
  handleGetProjects,
  handleGetProject,
  handleDeleteProject,
} from "../controllers/projectController.js";

const router = Router();

router.post("/generate-project", handleGenerateProject);
router.get("/projects", handleGetProjects);
router.get("/projects/:id", handleGetProject);
router.delete("/projects/:id", handleDeleteProject);

export default router;
