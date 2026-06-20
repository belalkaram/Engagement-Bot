import { describe, it, expect, beforeEach, afterAll } from "vitest";
import request from "supertest";
import app from "../../app";
import { truncateAll, seedComment } from "../helpers/db";

beforeEach(async () => {
  await truncateAll();
});

afterAll(async () => {
  await truncateAll();
});

describe("POST /api/comments", () => {
  it("creates a comment and auto-classifies intent", async () => {
    const res = await request(app).post("/api/comments").send({
      videoId: "vid_001",
      userId: "user_001",
      username: "testuser",
      text: "كام سعر الطقم ده؟",
    });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      id: expect.any(Number),
      videoId: "vid_001",
      userId: "user_001",
      username: "testuser",
      text: "كام سعر الطقم ده؟",
      intent: "buying",
      status: "pending",
      dmTriggered: true,
    });
    expect(res.body.confidence).toBeGreaterThan(0);
  });

  it("classifies engagement comment correctly", async () => {
    const res = await request(app).post("/api/comments").send({
      videoId: "vid_001",
      userId: "user_002",
      username: "user2",
      text: "حلو ❤️",
    });
    expect(res.status).toBe(201);
    expect(res.body.intent).toBe("engagement");
    expect(res.body.dmTriggered).toBe(false);
  });

  it("classifies question comment correctly", async () => {
    const res = await request(app).post("/api/comments").send({
      videoId: "vid_001",
      userId: "user_003",
      username: "user3",
      text: "ازاي اطلب منكم؟",
    });
    expect(res.status).toBe(201);
    expect(res.body.intent).toBe("question");
  });

  it("classifies negative comment correctly", async () => {
    const res = await request(app).post("/api/comments").send({
      videoId: "vid_001",
      userId: "user_004",
      username: "user4",
      text: "عندي مشكلة في الاوردر",
    });
    expect(res.status).toBe(201);
    expect(res.body.intent).toBe("negative");
    expect(res.body.dmTriggered).toBe(true);
  });

  it("returns 400 when required fields are missing", async () => {
    const res = await request(app).post("/api/comments").send({ videoId: "vid_001" });
    expect(res.status).toBe(400);
  });
});

describe("GET /api/comments", () => {
  it("returns empty array when no comments exist", async () => {
    const res = await request(app).get("/api/comments");
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it("returns all comments", async () => {
    await seedComment({ text: "تعليق 1" });
    await seedComment({ text: "تعليق 2" });
    const res = await request(app).get("/api/comments");
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
  });

  it("filters comments by intent", async () => {
    await seedComment({ intent: "buying" });
    await seedComment({ intent: "engagement" });
    await seedComment({ intent: "buying" });
    const res = await request(app).get("/api/comments?intent=buying");
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    res.body.forEach((c: { intent: string }) => expect(c.intent).toBe("buying"));
  });

  it("filters comments by status", async () => {
    await seedComment({ status: "pending" });
    await seedComment({ status: "handled" });
    const res = await request(app).get("/api/comments?status=pending");
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].status).toBe("pending");
  });
});

describe("GET /api/comments/:id", () => {
  it("returns a single comment by id", async () => {
    const comment = await seedComment({ username: "sara" });
    const res = await request(app).get(`/api/comments/${comment.id}`);
    expect(res.status).toBe(200);
    expect(res.body.id).toBe(comment.id);
    expect(res.body.username).toBe("sara");
  });

  it("returns 404 for non-existent comment", async () => {
    const res = await request(app).get("/api/comments/99999");
    expect(res.status).toBe(404);
  });
});

describe("POST /api/comments/:id/generate", () => {
  it("generates an agent action for a comment", async () => {
    const comment = await seedComment({ text: "كام سعر ده؟", intent: "buying" });
    const res = await request(app).post(`/api/comments/${comment.id}/generate`);
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      id: expect.any(Number),
      actionType: "comment_reply",
      commentId: comment.id,
      userId: comment.userId,
      intent: expect.any(String),
      confidence: expect.any(Number),
      sendDm: expect.any(Boolean),
      createdAt: expect.any(String),
    });
    expect(res.body.publicReply).toBeTruthy();
  });

  it("updates comment public_reply after generate", async () => {
    const comment = await seedComment({ text: "عايز التفاصيل" });
    await request(app).post(`/api/comments/${comment.id}/generate`);
    const updated = await request(app).get(`/api/comments/${comment.id}`);
    expect(updated.body.publicReply).toBeTruthy();
  });

  it("returns 404 for non-existent comment", async () => {
    const res = await request(app).post("/api/comments/99999/generate");
    expect(res.status).toBe(404);
  });
});

describe("POST /api/comments/:id/handle", () => {
  it("marks a comment as handled", async () => {
    const comment = await seedComment({ status: "pending" });
    const res = await request(app).post(`/api/comments/${comment.id}/handle`);
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("handled");
    expect(res.body.id).toBe(comment.id);
  });

  it("returns 404 for non-existent comment", async () => {
    const res = await request(app).post("/api/comments/99999/handle");
    expect(res.status).toBe(404);
  });
});
