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
  it("returns 400 when done is a string instead of a booleant", async () => {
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
  it("returns 400 when dueDate is a invalid instead of a date", async () => {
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