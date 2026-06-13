import { type Request, type Response } from "express";
import { getHistory, clearHistory } from "../services/storageService.js";

export function handleGetHistory(req: Request, res: Response): void {
  const history = getHistory();
  res.json(history);
}

export function handleClearHistory(req: Request, res: Response): void {
  clearHistory();
  res.json({ success: true, message: "History cleared successfully." });
}
