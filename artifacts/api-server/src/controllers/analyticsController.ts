import { type Request, type Response } from "express";
import { getAnalytics } from "../services/analyticsService.js";

export async function handleGetAnalytics(_req: Request, res: Response): Promise<void> {
  const data = getAnalytics();
  res.json(data);
}
