import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import mongoose from "mongoose";
import userRoutes from "./router/userRoutes.js";
import { connectDB } from "./config/db.js";
import courseRoutes from "./router/courseRoutes.js";
import profileRoutes from "./router/profile.js"; 

dotenv.config();
const app = express();

app.use(express.json());
app.use(cors());
connectDB();

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.log("❌ MongoDB Connection Error:", err));

app.use("/uploads", express.static("uploads")); // ← خدمة ملفات الصور

app.get("/", (req, res) => {
  res.send("🚀 API is running...");
});

app.use("/api/users", userRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/profile", profileRoutes); 
app.use("/uploads", express.static("uploads")); // خدمة ملفات الصور
app.use("/api/profile", profileRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, "0.0.0.0", () => console.log(`Server running on port ${PORT}`));
