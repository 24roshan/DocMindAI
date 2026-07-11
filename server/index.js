import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import uploadRoute from "./routes/upload.js";
import queryRoute from "./routes/query.js";

dotenv.config();
const app = express();
const allowedOrigins = [
  "http://localhost:5173",
  "https://doc-mind-ai-kappa.vercel.app",
  "https://doc-mind-7hn6hduik-24roshans-projects.vercel.app",
];

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
    methods: ["GET", "POST", "OPTIONS"],
  }),
);
app.use(express.json());
const PORT = process.env.PORT || 5000;
app.get("/api/health", (req, res) => res.json({ status: "okk" }));
app.use("/api/upload", uploadRoute);
app.use("/api/query", queryRoute);
app.listen(PORT, () => {
  console.log(`DOCMIND-AI server is running on http://localhost:${PORT}`);
});
