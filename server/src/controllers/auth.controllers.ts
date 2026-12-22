import type { Request, Response } from "express";

export const checkAuth = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }
  res.status(200).json(req.user);
};
