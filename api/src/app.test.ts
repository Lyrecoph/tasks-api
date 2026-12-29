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
  it("returns 400 when title is not a string", async () => {
    const before = await request(app).get("/tasks");

    const res = await request(app).post("/tasks").send({ title: 42 });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "title must be a string" });

    const after = await request(app).get("/tasks");
    expect(after.body).toHaveLength(before.body.length);
  });

  // comportement 5
  it("returns 400 when the body is missing", async () => {
    const before = await request(app).get("/tasks");

    const res = await request(app).post("/tasks");

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Request body is required" });

    const after = await request(app).get("/tasks");
    expect(after.body).toHaveLength(before.body.length);
  });

  // comportement 6
  it("returns 201 with done set to false when only the title is sent", async () => {
    const before = await request(app).get("/tasks");

    const res = await request(app).post("/tasks").send({ title: "Buy milk" });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ title: "Buy milk", done: false });
    expect(typeof res.body.id).toBe("number");

    const after = await request(app).get("/tasks");
    expect(after.body).toHaveLength(before.body.length + 1);
  });

  // comportement 7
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

  // comportement 8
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

  // comportement 9
  it("returns 400 when the title contains only spaces", async () => {
    const before = await request(app).get("/tasks");

    const res = await request(app).post("/tasks").send({ title: " " });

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

describe("PATCH /tasks/:id", () => {
  async function createSampleTask() {
    const res = await request(app)
      .post("/tasks")
      .send({ title: "Buy milk", done: false, dueDate: "2026-12-31" });
    expect(res.status).toBe(201);
    return res.body;
  }

  it("returns 400 when id is invalid", async () => {
    const res = await request(app).patch("/tasks/abc").send({ done: true });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Invalid task id" });
  });

  it("returns 404 when task does not exist with a valid body", async () => {
    const res = await request(app).patch("/tasks/999").send({ done: true });

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: "Task not found" });
  });

  it("returns 400 when request body is missing", async () => {
    const task = await createSampleTask();

    const res = await request(app).patch(`/tasks/${task.id}`);

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Request body is required" });

    const current = await request(app).get(`/tasks/${task.id}`);
    expect(current.body).toEqual(task);
  });

  it("returns 400 when body is empty", async () => {
    const task = await createSampleTask();

    const res = await request(app).patch(`/tasks/${task.id}`).send({});

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "No fields to update" });

    const current = await request(app).get(`/tasks/${task.id}`);
    expect(current.body).toEqual(task);
  });

  it("returns 400 when title is not a string", async () => {
    const task = await createSampleTask();

    const res = await request(app)
      .patch(`/tasks/${task.id}`)
      .send({ title: 42 });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "title must be a string" });

    const current = await request(app).get(`/tasks/${task.id}`);
    expect(current.body).toEqual(task);
  });

  it("returns 400 when title is empty or spaces only", async () => {
    const task = await createSampleTask();

    for (const title of ["", "   "]) {
      const res = await request(app).patch(`/tasks/${task.id}`).send({ title });
      expect(res.status).toBe(400);
      expect(res.body).toEqual({ error: "Title is required" });
    }

    const current = await request(app).get(`/tasks/${task.id}`);
    expect(current.body).toEqual(task);
  });

  it("returns 400 when done is a string", async () => {
    const task = await createSampleTask();

    const res = await request(app)
      .patch(`/tasks/${task.id}`)
      .send({ done: "true" });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "done must be a boolean" });

    const current = await request(app).get(`/tasks/${task.id}`);
    expect(current.body).toEqual(task);
  });

  it("returns 400 when dueDate is invalid", async () => {
    const task = await createSampleTask();

    const res = await request(app)
      .patch(`/tasks/${task.id}`)
      .send({ dueDate: "not-a-date" });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Invalid dueDate" });

    const current = await request(app).get(`/tasks/${task.id}`);
    expect(current.body).toEqual(task);
  });

  it("returns 400 on unknown field without changing id", async () => {
    const task = await createSampleTask();

    const res = await request(app).patch(`/tasks/${task.id}`).send({ id: 999 });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Unknown field" });

    const current = await request(app).get(`/tasks/${task.id}`);
    expect(current.body.id).toBe(task.id);
    expect(current.body).toEqual(task);
  });

  it("returns 200 with updated done while keeping other fields unchanged", async () => {
    const task = await createSampleTask();

    const res = await request(app)
      .patch(`/tasks/${task.id}`)
      .send({ done: true });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ...task, done: true });
  });

  it("returns 200 and trims title whitespace", async () => {
    const task = await createSampleTask();

    const res = await request(app)
      .patch(`/tasks/${task.id}`)
      .send({ title: "  Buy milk  " });

    expect(res.status).toBe(200);
    expect(res.body.title).toBe("Buy milk");
  });
});