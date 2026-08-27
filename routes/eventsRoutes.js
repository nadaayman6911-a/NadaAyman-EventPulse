const router = require("express").Router();

const {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
} = require("../controllers/events.controller");

const requireAuth = require("../middleware/requireAuth");
const requireRole = require("../middleware/requireRole");

router.get("/", getEvents);

router.get("/:id", getEventById);

router.post(
  "/",
  requireAuth,
  requireRole("admin"),
  createEvent
);

router.patch(
  "/:id",
  requireAuth,
  requireRole("admin"),
  updateEvent
);

router.delete(
  "/:id",
  requireAuth,
  requireRole("admin"),
  deleteEvent
);

module.exports = router;
