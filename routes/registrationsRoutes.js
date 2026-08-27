const router = require("express").Router();
const { body, param } = require("express-validator");

const {
  registerForEvent,
  getMyRegistrations,
  cancelRegistration,
} = require("../controllers/registrations.controller");

const requireAuth = require("../middleware/requireAuth");
const validate = require("../middleware/validate");

router.use(requireAuth);

router.post(
  "/",
  [body("event").isMongoId().withMessage("A valid event ID is required")],
  validate,
  registerForEvent
);

router.get("/my", getMyRegistrations);

router.delete(
  "/:id",
  [param("id").isMongoId().withMessage("Invalid registration ID")],
  validate,
  cancelRegistration
);

module.exports = router;