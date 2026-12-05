import { Request, Response } from "express";

const RefreshToken = (req: Request, res: Response) => {
  try {
    const refreshToken = req.cookies["refresh_token"];
    return res.status(200).json({ success: true, token: refreshToken });
  } catch (error) {
    res.status(500).json({ success: false });
  }
};

export default RefreshToken
