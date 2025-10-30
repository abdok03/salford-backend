import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = mongoose.Schema(
  {
    name: { type: String, default: "User" }, // ← أضف الاسم
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    avatarUrl: { type: String, default: "/uploads/default.png" } // ← أضف الصورة
  },
  { timestamps: true }
);

// تشفير كلمة السر كما كان سابقًا
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// ⚡ لتجنب OverwriteModelError عند إعادة التشغيل
const User = mongoose.models.User || mongoose.model("User", userSchema);

export default User;
