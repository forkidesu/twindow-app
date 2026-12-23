import cookieParser from 'cookie-parser';
import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import helmet from 'helmet';
import mongoose from 'mongoose';
import authRoute from './Routes/AuthRoute.js';
import FreeTimeRoute from './Routes/FreeTimeRoute.js';
import FriendRoute from './Routes/FriendRoute.js';
import userRoute from './Routes/UserRoute.js';
dotenv.config();


const app = express();
const PORT = process.env.PORT || 5000;
const uri = process.env.MONGODB_URI;
if (!process.env.TOKEN_KEY) {
  console.error("TOKEN_KEY is not set, see .env.example");
  process.exit(1);
}
// comma separated list of frontend urls allowed to call the api
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((url) => url.trim().replace(/\/$/, ""));

// hosts like render/railway sit behind a proxy, needed so rate limiting sees the real ip
app.set("trust proxy", 1);

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors({
  origin: allowedOrigins,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true,
}));

app.use(cookieParser());
app.use(express.json());
// express leaves body undefined when a request has none
app.use((req, res, next) => {
  req.body ??= {};
  next();
});
app.use("/api/auth", authRoute);
app.use("/api/user", userRoute);
app.use("/api/free-time", FreeTimeRoute);
app.use("/api", FriendRoute);

// malformed json/urls land here, the default handler would send a stack trace
app.use((err, req, res, next) => {
  if (!err.status) console.error(err);
  res.status(err.status || 500).json({ message: err.status ? "Invalid request" : "Server error" });
});

// Connect to MongoDB
async function connectDB() {
  try {
    await mongoose.connect(uri);
    console.log('Connected to MongoDB');

    app.listen(PORT, () => {
      console.log(`Backend running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Database connection error:', error);
    process.exit(1);
  }
}

connectDB();
