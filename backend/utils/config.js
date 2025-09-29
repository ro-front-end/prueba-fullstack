require("dotenv").config();

PORT = process.env.PORT || 3001;

SECRET_AUTH = process.env.SECRET;

module.exports = { PORT };
