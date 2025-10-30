import User from "../model/userModel.js";
import jwt from "jsonwebtoken";

// توليد JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "30d" });
};


// تسجيل مستخدم جديد مع تأكيد كلمة السر
export const registerUser = async (req, res) => {
  console.log('REQ BODY:', req.body);
  const { email, password, confirmPassword } = req.body;

  // التحقق من وجود الحقول
  if (!email || !password || !confirmPassword) {
    return res.status(400).json({ message: "Please provide email, password and confirmPassword" });
  }

  // التحقق من تطابق كلمة السر
  if (password !== confirmPassword) {
    return res.status(400).json({ message: "Passwords do not match" });
  }

  const userExists = await User.findOne({ email });
  if (userExists) {
    return res.status(400).json({ message: "User already exists" });
  }

  const user = await User.create({ email, password });

  res.status(201).json({
    _id: user._id,
    email: user.email,
    token: generateToken(user._id),
  });
};

// تسجيل دخول مستخدم
export const loginUser = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Please provide email and password" });
  }

  const user = await User.findOne({ email });
  if (user && (await user.matchPassword(password))) {
    res.json({
      _id: user._id,
      email: user.email,
      token: generateToken(user._id),
    });
  } else {
    res.status(401).json({ message: "Invalid email or password" });
  }
};
