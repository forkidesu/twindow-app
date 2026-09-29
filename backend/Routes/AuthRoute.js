import express from "express";
import { rateLimit } from "express-rate-limit";
import { Login, Logout, Signup, VerifyUser } from "../Controllers/AuthController.js";
import { verifyToken } from "../Middlewares/AuthMiddleware.js";

const router = express.Router();

// max 10 login/signup attempts per ip every 15 minutes
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Too many attempts, try again in a few minutes" },
});

router.post("/signup", authLimiter, Signup);
router.post("/login", authLimiter, Login);
router.post("/logout", Logout);
router.get("/verify", verifyToken, VerifyUser); 

export default router;