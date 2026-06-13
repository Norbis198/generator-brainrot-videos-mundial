import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import generateRouter from "./generate.js";
import historyRouter from "./history.js";
import batchRouter from "./batch.js";
import ideasRouter from "./ideas.js";
import calendarRouter from "./calendar.js";
import projectRouter from "./project.js";
import analyticsRouter from "./analytics.js";
import videoJobsRouter from "./videoJobs.js";
import scheduleRouter from "./schedule.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use(generateRouter);
router.use(historyRouter);
router.use(batchRouter);
router.use(ideasRouter);
router.use(calendarRouter);
router.use(projectRouter);
router.use(analyticsRouter);
router.use(videoJobsRouter);
router.use(scheduleRouter);

export default router;
