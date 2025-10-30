import express from "express";
import { Course } from "../model/Course.js";

const router = express.Router();

// ✅ جلب كل الفئات
router.get("/categories", async (req, res) => {
  try {
    const categories = await Course.distinct("category");
    res.json(categories);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ جلب الكورسات الترند
router.get("/trending", async (req, res) => {
  try {
    const trending = await Course.find({ isTrending: true });
    res.json(trending);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ جلب كل الكورسات
router.get("/", async (req, res) => {
  try {
    const courses = await Course.find();
    res.json(courses);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
