const jwt = require("jsonwebtoken");
const User = require("../models/users");
const bcrypt = require("bcrypt");
const SECRET_AUTH = require("../utils/config");

const authRoutes = require("express").Router();

authRoutes.post("/login", async (req, res) => {
  try {
    // body
    const { identifier, password } = req.body;

    if (!identifier || !password)
      return res.status(400).json({ error: "Missing credentials" });

    // user
    const user = await User.findOne({
      $or: [{ username: identifier }, { email: identifier }],
    });

    if (!user) return res.status(401).json({ error: "User couldn't be found" });

    //password
    const passwordCorrect = await bcrypt.compare(password, user.passwordHash);

    if (!passwordCorrect)
      return res.status(400).json({ error: "invalid password" });

    // user for token
    const userForToken = {
      username: user.username,
      id: user._id,
    };

    // token sign
    const token = jwt.sign(userForToken, SECRET_AUTH, { expiresIn: 60 * 60 });

    res.status(201).json({
      token,
      username: user.username,
      email: user.email,
    });
  } catch (error) {
    return res.status(500).json({ error: "Server error" });
  }
});

authRoutes.post("/signin", async (req, res) => {
  try {
    const { username, email, password } = req.body;

    const existingUser = await User.findOne({
      $or: [{ username }, { email }],
    });

    if (existingUser)
      return res
        .status(409)
        .json({ error: "Username or email already exists" });

    const saltRounds = 10;

    const passwordHash = await bcrypt.hash(password, saltRounds);

    const newUser = new User({
      username,
      email,
      passwordHash: passwordHash,
    });

    const savedUser = await newUser.save();
    res.status(201).json(savedUser);
  } catch (error) {
    return res.status(500).json({ error: "server error" });
  }
});
