const router = require("express").Router();
const { body, param } = require("express-validator");

const {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
} = require("../controllers/events.controller");

const requireAuth = require("../middleware/requireAuth");
const requireRole = require("../middleware/requireRole");
const validate = require("../middleware/validate");

/**
 * @swagger
 * /api/events:
 *   get:
 *     summary: List events with optional filtering, pagination, sorting, and search
 *     tags: [Events]
 *     parameters:
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *       - in: query
 *         name: city
 *         schema:
 *           type: string
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: A paginated list of events
 */
router.get("/", getEvents);

/**
 * @swagger
 * /api/events/{id}:
 *   get:
 *     summary: Get a single event by ID
 *     tags: [Events]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Event found
 *       404:
 *         description: Event not found
 */
router.get("/:id", getEventById);

/**
 * @swagger
 * /api/events:
 *   post:
 *     summary: Create a new event (admin only)
 *     tags: [Events]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               category:
 *                 type: string
 *               date:
 *                 type: string
 *               city:
 *                 type: string
 *               venue:
 *                 type: string
 *               capacity:
 *                 type: number
 *             example:
 *               title: Cairo Music Festival
 *               description: A live music festival
 *               category: 64f000000000000000000001
 *               date: 2026-10-15T18:00:00
 *               city: Cairo
 *               venue: Cairo Festival City
 *               capacity: 500
 *     responses:
 *       201:
 *         description: Event created
 *       401:
 *         description: No token provided
 *       403:
 *         description: Not an admin
 *       422:
 *         description: Validation error
 */
router.post(
  "/",
  requireAuth,
  requireRole("admin"),
  [
    body("title").notEmpty().withMessage("Title is required"),
    body("category").isMongoId().withMessage("Category must be a valid ID"),
    body("date").isISO8601().withMessage("Date must be a valid date"),
    body("capacity")
      .isInt({ min: 1 })
      .withMessage("Capacity must be a positive number"),
  ],
  validate,
  createEvent
);

/**
 * @swagger
 * /api/events/{id}:
 *   patch:
 *     summary: Update an event (admin only)
 *     tags: [Events]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             example:
 *               capacity: 600
 *     responses:
 *       200:
 *         description: Event updated
 *       401:
 *         description: No token provided
 *       403:
 *         description: Not an admin
 *       404:
 *         description: Event not found
 *       422:
 *         description: Validation error
 */
router.patch(
  "/:id",
  requireAuth,
  requireRole("admin"),
  [
    param("id").isMongoId().withMessage("Invalid event ID"),
    body("title").optional().notEmpty().withMessage("Title cannot be empty"),
    body("category")
      .optional()
      .isMongoId()
      .withMessage("Category must be a valid ID"),
    body("date")
      .optional()
      .isISO8601()
      .withMessage("Date must be a valid date"),
    body("capacity")
      .optional()
      .isInt({ min: 1 })
      .withMessage("Capacity must be a positive number"),
  ],
  validate,
  updateEvent
);

/**
 * @swagger
 * /api/events/{id}:
 *   delete:
 *     summary: Delete an event (admin only)
 *     tags: [Events]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       204:
 *         description: Event deleted
 *       401:
 *         description: No token provided
 *       403:
 *         description: Not an admin
 *       404:
 *         description: Event not found
 */
router.delete(
  "/:id",
  requireAuth,
  requireRole("admin"),
  [param("id").isMongoId().withMessage("Invalid event ID")],
  validate,
  deleteEvent
);

module.exports = router;