require("dotenv").config();

const express = require("express");
const morgan = require("morgan");

const app = express();

app.use(express.json());

app.use(express.urlencoded({ extended: true }));

app.use(morgan("dev"));

app.get("/", (req, res) => {
  res.status(200).json({
    message: "Welcome to EventPulse API"
  });
});

module.exports = app;