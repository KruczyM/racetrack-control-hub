const express = require("express");
const path = require("path");

const router = express.Router();

// go up from server/routes -> project root -> views
const viewsPath = path.join(__dirname, "..", "..", "views");

router.get("/", (req, res) => {
  res.sendFile(path.join(viewsPath, "index.html"));
});

router.get("/front-desk", (req, res) => {
  res.sendFile(path.join(viewsPath, "front-desk.html"));
});

router.get("/lap-line-tracker", (req, res) => {
  res.sendFile(path.join(viewsPath, "lap-line-tracker.html"));
});

router.get("/leaderboard", (req, res) => {
  res.sendFile(path.join(viewsPath, "leaderboard.html"));
});

router.get("/next-race", (req, res) => {
  res.sendFile(path.join(viewsPath, "next-race.html"));
});

router.get("/race-control", (req, res) => {
  res.sendFile(path.join(viewsPath, "race-control.html"));
});

router.get("/race-countdown", (req, res) => {
  res.sendFile(path.join(viewsPath, "race-countdown.html"));
});

router.get("/race-flags", (req, res) => {
  res.sendFile(path.join(viewsPath, "race-flags.html"));
});

module.exports = router;