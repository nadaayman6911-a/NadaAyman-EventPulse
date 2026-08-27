const mongoose = require("mongoose");

const Event = require("../models/event.model.js");
require("../models/category.model.js");
require("../models/user.model.js");

const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");

exports.getEvents = asyncHandler(async (req, res) => {
  const {
    category,
    city,
    startDate,
    endDate,
    page,
    limit,
    sortBy,
    order,
    search,
  } = req.query;

  const filter = {};

  if (category) {
    if (!mongoose.Types.ObjectId.isValid(category)) {
      throw new AppError("Invalid category ID", 400);
    }

    filter.category = new mongoose.Types.ObjectId(category);
  }

  if (city) {
    filter.city = city;
  }

  if (startDate || endDate) {
    filter.date = {};

    if (startDate) {
      const start = new Date(startDate);

      if (Number.isNaN(start.getTime())) {
        throw new AppError("Invalid startDate", 400);
      }

      filter.date.$gte = start;
    }

    if (endDate) {
      const end = new Date(endDate);

      if (Number.isNaN(end.getTime())) {
        throw new AppError("Invalid endDate", 400);
      }

      end.setHours(23, 59, 59, 999);
      filter.date.$lte = end;
    }
  }

  if (search) {
    const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    filter.$or = [
      {
        title: {
          $regex: escapedSearch,
          $options: "i",
        },
      },
      {
        description: {
          $regex: escapedSearch,
          $options: "i",
        },
      },
    ];
  }

  const pageNum = Math.max(parseInt(page, 10) || 1, 1);

  const limitNum = Math.min(
    Math.max(parseInt(limit, 10) || 10, 1),
    100
  );

  const skip = (pageNum - 1) * limitNum;

  const allowedSortFields = ["date", "registrations"];

  const sortField = allowedSortFields.includes(sortBy)
    ? sortBy
    : "date";

  const sortDirection = order === "desc" ? -1 : 1;

  const total = await Event.countDocuments(filter);

  let data;

  if (sortField === "registrations") {
    const pipeline = [
      {
        $match: filter,
      },
      {
        $lookup: {
          from: "registrations",
          localField: "_id",
          foreignField: "event",
          as: "eventRegistrations",
        },
      },
      {
        $addFields: {
          registrations: {
            $size: "$eventRegistrations",
          },
        },
      },
      {
        $sort: {
          registrations: sortDirection,
          _id: 1,
        },
      },
      {
        $skip: skip,
      },
      {
        $limit: limitNum,
      },
      {
        $lookup: {
          from: "categories",
          localField: "category",
          foreignField: "_id",
          as: "category",
        },
      },
      {
        $unwind: {
          path: "$category",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "organizer",
          foreignField: "_id",
          as: "organizer",
        },
      },
      {
        $unwind: {
          path: "$organizer",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $project: {
          eventRegistrations: 0,
          "organizer.password": 0,
        },
      },
    ];

    data = await Event.aggregate(pipeline);
  } else {
    const sort = {
      [sortField]: sortDirection,
      _id: 1,
    };

    data = await Event.find(filter)
      .populate("category")
      .populate("organizer", "-password")
      .sort(sort)
      .skip(skip)
      .limit(limitNum);
  }

  const totalPages = Math.ceil(total / limitNum);

  res.status(200).json({
    status: "success",
    total,
    page: pageNum,
    limit: limitNum,
    totalPages,
    data,
  });
});

exports.getEventById = asyncHandler(async (req, res, next) => {
  const event = await Event.findById(req.params.id)
    .populate("category")
    .populate("organizer", "-password");

  if (!event) {
    return next(new AppError("Event not found", 404));
  }

  res.status(200).json({
    status: "success",
    data: event,
  });
});

exports.createEvent = asyncHandler(async (req, res) => {
  const {
    title,
    description,
    category,
    date,
    city,
    venue,
    capacity,
  } = req.body;

  const event = await Event.create({
    title,
    description,
    category,
    date,
    city,
    venue,
    capacity,
    organizer: req.user.userId,
  });

  await event.populate("category");
  await event.populate("organizer", "-password");

  res.status(201).json({
    status: "success",
    data: event,
  });
});

exports.updateEvent = asyncHandler(async (req, res, next) => {
  const allowedFields = [
    "title",
    "description",
    "category",
    "date",
    "city",
    "venue",
    "capacity",
  ];

  const updateData = {};

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      updateData[field] = req.body[field];
    }
  }

  if (updateData.category) {
    if (!mongoose.Types.ObjectId.isValid(updateData.category)) {
      throw new AppError("Invalid category ID", 400);
    }
  }

  const event = await Event.findByIdAndUpdate(
    req.params.id,
    updateData,
    {
      new: true,
      runValidators: true,
    }
  )
    .populate("category")
    .populate("organizer", "-password");

  if (!event) {
    return next(new AppError("Event not found", 404));
  }

  res.status(200).json({
    status: "success",
    data: event,
  });
});

exports.deleteEvent = asyncHandler(async (req, res, next) => {
  const event = await Event.findByIdAndDelete(req.params.id);

  if (!event) {
    return next(new AppError("Event not found", 404));
  }

  res.status(204).send();
});
