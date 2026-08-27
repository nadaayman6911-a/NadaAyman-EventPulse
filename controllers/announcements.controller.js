const Event = require("../models/event.model.js");
const Message = require("../models/message.model.js");

const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");

exports.postAnnouncement = asyncHandler(async (req, res, next) => {
  const { eventId, text } = req.body;

  if (!eventId || !text) {
    return next(new AppError("eventId and text are required", 400));
  }

  const event = await Event.findById(eventId);

  if (!event) {
    return next(new AppError("Event not found", 404));
  }

  const message = await Message.create({
    event: eventId,
    sender: req.user.userId,
    text,
  });

  await message.populate("sender", "-password");

  const io = req.app.get("io");
  io.to(eventId).emit("announcement", message);

  res.status(201).json({
    status: "success",
    data: message,
  });
});

exports.getAnnouncements = asyncHandler(async (req, res, next) => {
  const { eventId } = req.params;

  const messages = await Message.find({ event: eventId })
    .populate("sender", "-password")
    .sort({ createdAt: 1 });

  res.status(200).json({
    status: "success",
    total: messages.length,
    data: messages,
  });
});