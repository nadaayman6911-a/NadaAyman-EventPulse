require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const connectDB = require("./config/db");

const User = require("./models/user.model");
const Category = require("./models/category.model");
const Event = require("./models/event.model");
const Registration = require("./models/registration.model");
const Message = require("./models/message.model");

const seedDatabase = async () => {
  try {
    await connectDB();

    console.log("Clearing old data...");

    await Message.deleteMany({});
    await Registration.deleteMany({});
    await Event.deleteMany({});
    await Category.deleteMany({});
    await User.deleteMany({});

    console.log("Old data deleted.");

    // -------------------------
    // Create Admin
    // -------------------------

    const hashedPassword = await bcrypt.hash("Admin12345", 10);

    const admin = await User.create({
      name: "EventPulse Admin",
      email: "admin@eventpulse.com",
      password: hashedPassword,
      role: "admin"
    });

    console.log("Admin created.");

    // -------------------------
    // Create Categories
    // -------------------------

    const categories = await Category.insertMany([
      {
        name: "Music",
        description: "Music concerts and live performances"
      },
      {
        name: "Technology",
        description: "Technology conferences, workshops and events"
      },
      {
        name: "Sports",
        description: "Sports competitions and activities"
      }
    ]);

    console.log("Categories created.");

    const musicCategory = categories.find(
      (category) => category.name === "Music"
    );

    const technologyCategory = categories.find(
      (category) => category.name === "Technology"
    );

    const sportsCategory = categories.find(
      (category) => category.name === "Sports"
    );

    // -------------------------
    // Create Events
    // -------------------------

    const events = await Event.insertMany([
      {
        title: "Cairo Music Festival",
        description:
          "A live music festival featuring different artists and performances.",
        category: musicCategory._id,
        date: new Date("2026-10-15T18:00:00"),
        city: "Cairo",
        venue: "Cairo Festival City",
        capacity: 500,
        organizer: admin._id
      },

      {
        title: "Future Tech Conference",
        description:
          "A technology conference covering modern software and emerging technologies.",
        category: technologyCategory._id,
        date: new Date("2026-10-20T10:00:00"),
        city: "Cairo",
        venue: "Egypt International Exhibition Center",
        capacity: 300,
        organizer: admin._id
      },

      {
        title: "Football Championship",
        description:
          "A competitive football championship for local teams.",
        category: sportsCategory._id,
        date: new Date("2026-11-05T15:00:00"),
        city: "Giza",
        venue: "Giza Sports Club",
        capacity: 200,
        organizer: admin._id
      },

      {
        title: "Tech Workshop for Students",
        description:
          "An interactive workshop introducing students to backend development.",
        category: technologyCategory._id,
        date: new Date("2026-11-15T12:00:00"),
        city: "Giza",
        venue: "Innovation Hub",
        capacity: 100,
        organizer: admin._id
      }
    ]);

    console.log(`${events.length} events created.`);

    console.log("--------------------------------");
    console.log("Database seeded successfully!");
    console.log("--------------------------------");
    console.log("Admin login:");
    console.log("Email: admin@eventpulse.com");
    console.log("Password: Admin12345");
    console.log("--------------------------------");

    await mongoose.connection.close();

    process.exit(0);
  } catch (error) {
    console.error("Seed failed:", error);

    await mongoose.connection.close();

    process.exit(1);
  }
};

seedDatabase();