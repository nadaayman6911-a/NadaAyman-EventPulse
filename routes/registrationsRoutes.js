const router = require("express").Router();

const {
  registerForEvent,
  getMyRegistrations,
  cancelRegistration,
} = require("../controllers/registrations.controller");

const requireAuth = require("../middleware/requireAuth");

router.use(requireAuth);

router.post("/", registerForEvent);
router.get("/my", getMyRegistrations);
router.delete("/:id", cancelRegistration);

module.exports = router;