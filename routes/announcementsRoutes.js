const router = require("express").Router();

const {
  postAnnouncement,
  getAnnouncements,
} = require("../controllers/announcements.controller");

const requireAuth = require("../middleware/requireAuth");
const requireRole = require("../middleware/requireRole");

router.post(
  "/",
  requireAuth,
  requireRole("admin"),
  postAnnouncement
);

router.get("/:eventId", getAnnouncements);

module.exports = router;