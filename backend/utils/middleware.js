const jwt = require("jsonwebtoken");
const User = require("../models/users");
const SECRET_AUTH = require("../utils/config");

const tokenExtractor = (req, res, next) => {
  // request authorization
  const authorization = req.get("authorization");

  //check if authorization is true,lower case and see if it starts with bearer
  if (authorization && authorization.toLowerCase().startsWith("bearer ")) {
    req.token = authorization.substring(7);
  } else {
    req.token = null;
  }
  //next
  next();
};

const userExtractor = async (req, res, next) => {
  // request token
  const token = req.token;

  // if not token handle error
  if (!token) return res.status(401).json("token missing or invalid");

  // decodedtoken with jwt veirfy 2 argumebts token and secret
  try {
    const decodedToken = jwt.verify(token, SECRET_AUTH);
    // edge case for invalid token with decodedToken.id
    if (!decodedToken.id)
      return res.status(401).json({ error: "token invalid" });

    // get user by id with decodedToken.id
    const user = await User.findById(decodedToken.id);
    if (!user) return res.status(401).json({ error: "user not found" });

    // request user
    req.user = user;

    // next
    next();
  } catch (error) {
    return res.status(401).json({ error: "token invalid" });
  }
};

module.exports = { tokenExtractor, userExtractor };
