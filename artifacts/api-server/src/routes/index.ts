import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import generateRouter from "./generate.js";
import historyRouter from "./history.js";
import batchRouter from "./batch.js";
import ideasRouter from "./ideas.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use(generateRouter);
router.use(historyRouter);
router.use(batchRouter);
router.use(ideasRouter);

export default router;
