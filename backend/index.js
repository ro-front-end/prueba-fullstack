const express = require("express");

const cors = require("cors");
const { PORT } = require("./utils/config");

const app = express();

app.use(express.json());

app.use(cors());

app.listen(PORT, () => {});
console.info(`Server running on ${PORT}`);
