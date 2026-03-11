const express = require("express");
const path = require("path");

const router = express.Router();

// go up from server/routes -> project root -> views
const viewsPath = path.join(__dirname, "..", "..", "views");

router.get("/", (req, res) => {
  res.sendFile(path.join(viewsPath, "front-desk.html"));
});

router.get("/race-flags", (req, res) => {
  res.sendFile(path.join(viewsPath, "race-flags.html"));
});

module.exports = router;