const userModel = require("../models/user.model");
const jwt = require("jsonwebtoken");
const cookieParser = require("cookie-parser");
const bcrypt = require("bcryptjs");

async function userRegister(req, res) {
  const { username, email, password, role = "user" } = req.body;

  const isUserExists = await userModel.findOne({
    $or: [{ username: username }, { email: email }],
  });

  if (isUserExists) {
    return res.status(409).json({ message: "User already exists" });
  }

  const hash = await bcrypt.hash(password, 10);

  const newUser = await userModel.create({
    username,
    email,
    password: hash,
    role,
  });

  const token = jwt.sign(
    { username: newUser.username, role: newUser.role },
    process.env.JWT_SECRET,
  );

  res.cookie("token", token);
  res.status(201).json({ message: "User registered successfully", newUser });
}

async function userLogin(req, res) {
  const { username, email, password } = req.body;

  const isUser = await userModel.findOne({
    $or: [{ username: username }, { email: email }],
  });

  if (!isUser) {
    return res.status(409).json({ message: "Inavalid credentials" });
  }

  const isPasswordValid = await bcrypt.compare(password, isUser.password);

  if (!isPasswordValid) {
    return res.status(409).json({ message: "Inavalid Password" });
  }

  const token = jwt.sign(
    { id: isUser._id, role: isUser.role },
    process.env.JWT_SECRET,
  );

  res.cookie("token", token);

  // console.log(token);

  res
    .status(200)
    .json({ message: "User logged in successfully", isUser, token });
}

module.exports = { userRegister, userLogin };
