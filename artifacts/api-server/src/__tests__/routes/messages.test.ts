import { describe, it, expect, beforeEach, afterAll } from "vitest";
import request from "supertest";
import app from "../../app";
import { truncateAll, seedMessage } from "../helpers/db";

beforeEach(async () => {
  await truncateAll();
});

afterAll(async () => {
  await truncateAll();
});

describe("POST /api/messages", () => {
  it("creates a DM and auto-classifies intent", async () => {
    const res = await request(app).post("/api/messages").send({
      userId: "user_dm_01",
      username: "dmuser1",
      text: "عايز اعرف سعر المنتج",
    });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      id: expect.any(Number),
      userId: "user_dm_01",
      username: "dmuser1",
      text: "عايز اعرف سعر المنتج",
      intent: "buying",
      status: "pending",
    });
    expect(res.body.confidence).toBeGreaterThan(0);
  });

  it("classifies question DM correctly", async () => {
    const res = await request(app).post("/api/messages").send({
      userId: "user_dm_02",
      username: "dmuser2",
      text: "ازاي اطلب من عندكم؟",
    });
    expect(res.status).toBe(201);
    expect(res.body.intent).toBe("question");
  });

  it("classifies support DM correctly", async () => {
    const res = await request(app).post("/api/messages").send({
      userId: "user_dm_03",
      username: "dmuser3",
      text: "عندي مشكلة في الشحن",
    });
    expect(res.status).toBe(201);
    expect(res.body.intent).toBe("support");
  });

  it("accepts optional fromCommentId", async () => {
    const res = await request(app).post("/api/messages").send({
      userId: "user_dm_04",
      username: "dmuser4",
      text: "سؤال بسيط",
      fromCommentId: null,
    });
    expect(res.status).toBe(201);
  });

  it("returns 400 when required fields are missing", async () => {
    const res = await request(app).post("/api/messages").send({ userId: "user_dm_05" });
    expect(res.status).toBe(400);
  });
});

describe("GET /api/messages", () => {
  it("returns empty array when no messages exist", async () => {
    const res = await request(app).get("/api/messages");
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it("returns all messages", async () => {
    await seedMessage();
    await seedMessage();
    const res = await request(app).get("/api/messages");
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
  });

  it("filters messages by status", async () => {
    await seedMessage({ status: "pending" });
    await seedMessage({ status: "replied" });
    await seedMessage({ status: "pending" });
    const res = await request(app).get("/api/messages?status=pending");
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    res.body.forEach((m: { status: string }) => expect(m.status).toBe("pending"));
  });
});

describe("GET /api/messages/:id", () => {
  it("returns a single message by id", async () => {
    const msg = await seedMessage({ username: "fatma" });
    const res = await request(app).get(`/api/messages/${msg.id}`);
    expect(res.status).toBe(200);
    expect(res.body.id).toBe(msg.id);
    expect(res.body.username).toBe("fatma");
  });

  it("returns 404 for non-existent message", async () => {
    const res = await request(app).get("/api/messages/99999");
    expect(res.status).toBe(404);
  });
});

describe("POST /api/messages/:id/reply", () => {
  it("generates an agent action for a DM", async () => {
    const msg = await seedMessage({ text: "عايز اعرف سعر المنتج", intent: "buying" });
    const res = await request(app).post(`/api/messages/${msg.id}/reply`);
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      id: expect.any(Number),
      actionType: "send_dm",
      messageId: msg.id,
      userId: msg.userId,
      sendDm: true,
      intent: expect.any(String),
      confidence: expect.any(Number),
      createdAt: expect.any(String),
    });
    expect(res.body.dmMessage).toBeTruthy();
  });

  it("updates message status to replied after generating reply", async () => {
    const msg = await seedMessage({ status: "pending" });
    await request(app).post(`/api/messages/${msg.id}/reply`);
    const updated = await request(app).get(`/api/messages/${msg.id}`);
    expect(updated.body.status).toBe("replied");
    expect(updated.body.replyText).toBeTruthy();
  });

  it("returns 404 for non-existent message", async () => {
    const res = await request(app).post("/api/messages/99999/reply");
    expect(res.status).toBe(404);
  });
});
