import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import uploadRoute from "./routes/upload.js";
import queryRoute from "./routes/query.js";

dotenv.config();
const app = express();
app.use(
  cors({
    origin: [
      "https://doc-mind-ai-kappa.vercel.app",
      "https://doc-mind-7hn6hduik-24roshans-projects.vercel.app",
      "http://localhost:5173",
    ],
    methods: ["GET", "POST"],
    credentials: true,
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
