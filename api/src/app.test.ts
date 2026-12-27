import request from "supertest";
import { describe, expect, it } from "vitest";
import { app } from "./app.js";


describe("POST /tasks", () => {
  // comportement 1
  it("returns 201 with the created task when all fields are valid", async () => {
    const before = await request(app).get("/tasks");

    const res = await request(app)
      .post("/tasks")
      .send({ title: "Buy milk", done: false, dueDate: "2026-12-31" });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ title: "Buy milk", done: false });
    expect(typeof res.body.id).toBe("number");

    const after = await request(app).get("/tasks");
    expect(after.body).toHaveLength(before.body.length + 1);
  });

  // comportement 2
  it("returns 400 when title is an empty string", async () => {
    const before = await request(app).get("/tasks");

    const res = await request(app).post("/tasks").send({ title: "" });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Title is required" });

    const after = await request(app).get("/tasks");
    expect(after.body).toHaveLength(before.body.length);
  });

  // comportement 3
  it("returns 400 when the title is missing", async () => {
    const before = await request(app).get("/tasks");

    const res = await request(app).post("/tasks").send({ done: false, dueDate: "2026-12-31" });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Title is required" });

    const after = await request(app).get("/tasks");
    expect(after.body).toHaveLength(before.body.length);
  });

  // comportement 4
  it("returns 400 when the body is missing", async () => {
    const before = await request(app).get("/tasks");

    const res = await request(app).post("/tasks");

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Request body is required" });

    const after = await request(app).get("/tasks");
    expect(after.body).toHaveLength(before.body.length);
  });

  // comportement 5
  it("returns 201 with done set to false when only the title is sent", async () => {
    const before = await request(app).get("/tasks");

    const res = await request(app)
      .post("/tasks")
      .send({ title: "Buy milk" });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ title: "Buy milk", done: false });
    expect(typeof res.body.id).toBe("number");

    const after = await request(app).get("/tasks");
    expect(after.body).toHaveLength(before.body.length + 1);
  });

  // comportement 6
  it("returns 400 when done is a string instead of a boolean", async () => {
    const before = await request(app).get("/tasks");

    const res = await request(app)
      .post("/tasks")
      .send({ title: "Buy milk", done: "false" });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "done must be a boolean" });

    const after = await request(app).get("/tasks");
    expect(after.body).toHaveLength(before.body.length);
  });

  // comportement 7
  it("returns 400 when dueDate is not a valid date", async () => {
    const before = await request(app).get("/tasks");

    const res = await request(app)
      .post("/tasks")
      .send({ title: "Buy milk", done: false, dueDate: "not-a-date" });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Invalid dueDate" });

    const after = await request(app).get("/tasks");
    expect(after.body).toHaveLength(before.body.length);
  });  

  // comportement 8
  it("returns 400 when the title contains only spaces", async () => {
    const before = await request(app).get("/tasks");

    const res = await request(app)
      .post("/tasks")
      .send({ title: " " });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Title is required" });

    const after = await request(app).get("/tasks");
    expect(after.body).toHaveLength(before.body.length);
  });  
});

describe("CORS", () => {
  const allowedOrigin = "http://localhost:5173";

  it("allows the Vite dev origin to read responses", async () => {
    const res = await request(app).get("/health").set("Origin", allowedOrigin);

    expect(res.headers["access-control-allow-origin"]).toBe(allowedOrigin);
  });

  it("does not allow an unknown origin", async () => {
    const res = await request(app)
      .get("/health")
      .set("Origin", "http://evil.example");

    expect(res.headers["access-control-allow-origin"]).toBeUndefined();
  });

  it("answers the preflight request of a JSON POST from the Vite dev origin", async () => {
    const res = await request(app)
      .options("/tasks")
      .set("Origin", allowedOrigin)
      .set("Access-Control-Request-Method", "POST")
      .set("Access-Control-Request-Headers", "content-type");

    expect(res.status).toBe(204);
    expect(res.headers["access-control-allow-origin"]).toBe(allowedOrigin);
    expect(res.headers["access-control-allow-methods"]).toContain("POST");
  });
});