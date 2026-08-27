const request = require("supertest");
const mongoose = require("mongoose");

const app = require("../../app");
const connectDB = require("../../config/db");

let adminToken;

beforeAll(async () => {
  await connectDB();

  const res = await request(app).post("/api/auth/login").send({
    email: "admin@eventpulse.com",
    password: "Admin12345",
  });

  adminToken = res.body.token;
});

afterAll(async () => {
  await mongoose.connection.close();
});

describe("Events API", () => {
  it("GET /api/events returns 200 and an array of events", async () => {
    const res = await request(app).get("/api/events");

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it("POST /api/events without a token returns 401", async () => {
    const res = await request(app).post("/api/events").send({
      title: "Test Event",
    });

    expect(res.statusCode).toBe(401);
  });

  it("POST /api/events with missing required fields returns 422", async () => {
    const res = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({});

    expect(res.statusCode).toBe(422);
  });
});