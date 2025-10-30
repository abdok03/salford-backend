import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import User from "../model/userModel.js";
const router = express.Router();
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => cb(null, `${req.params.id}-${Date.now()}${path.extname(file.originalname)}`)
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith("image/")) cb(null, true);
  else cb(new Error("Only image files allowed"), false);
};

const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 }, fileFilter });

// GET بيانات المستخدم
router.get("/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password").lean();
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// PUT تحديث بيانات المستخدم + رفع صورة
router.put("/:id", upload.single("avatar"), async (req, res) => {
  try {
    const { name, email } = req.body;
    const updates = {};
    if (name) updates.name = name;
    if (email) updates.email = email;

    const user = await User.findById(req.params.id);
    if (!user) {
      if (req.file) fs.unlinkSync(req.file.path);
      return res.status(404).json({ message: "User not found" });
    }

    if (req.file) {
      // امسح الصورة القديمة إذا موجودة
      if (user.avatarUrl && user.avatarUrl.startsWith("/uploads/")) {
        const oldPath = user.avatarUrl.replace(/^\//, "");
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }
      updates.avatarUrl = `/uploads/${req.file.filename}`;
    }

    Object.assign(user, updates);
    await user.save();

    const userResponse = user.toObject();
    delete userResponse.password; // لا نرسل كلمة السر
    res.json({ message: "Profile updated", user: userResponse });
  } catch (err) {
    console.error(err);
    if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
    if (err instanceof multer.MulterError) return res.status(400).json({ message: err.message });
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
