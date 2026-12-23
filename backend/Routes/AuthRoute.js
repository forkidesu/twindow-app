import express from "express";
import { rateLimit } from "express-rate-limit";
import { Login, Logout, Signup, VerifyUser } from "../Controllers/AuthController.js";
import { verifyToken } from "../Middlewares/AuthMiddleware.js";

const router = express.Router();

// max 10 signups and 10 failed logins per ip every 15 minutes
const limits = {
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Too many attempts, try again in a few minutes" },
};
const signupLimiter = rateLimit(limits);
const loginLimiter = rateLimit({ ...limits, skipSuccessfulRequests: true });

router.post("/signup", signupLimiter, Signup);
router.post("/login", loginLimiter, Login);
router.post("/logout", Logout);
router.get("/verify", verifyToken, VerifyUser); 

export default router;