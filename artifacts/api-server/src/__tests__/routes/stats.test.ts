import { describe, it, expect, beforeEach, afterAll } from "vitest";
import request from "supertest";
import app from "../../app";
import { truncateAll, seedComment, seedMessage } from "../helpers/db";

beforeEach(async () => {
  await truncateAll();
});

afterAll(async () => {
  await truncateAll();
});

describe("GET /api/stats", () => {
  it("returns zero stats when DB is empty", async () => {
    const res = await request(app).get("/api/stats");
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      totalComments: 0,
      totalMessages: 0,
      totalActions: 0,
      pendingComments: 0,
      pendingMessages: 0,
      conversionRate: 0,
      dmTriggerRate: 0,
      todayActivity: [],
    });
    expect(res.body.intentBreakdown).toMatchObject({
      engagement: 0,
      question: 0,
      buying: 0,
      negative: 0,
      viral: 0,
      unknown: 0,
    });
  });

  it("counts totalComments correctly", async () => {
    await seedComment();
    await seedComment();
    await seedComment();
    const res = await request(app).get("/api/stats");
    expect(res.status).toBe(200);
    expect(res.body.totalComments).toBe(3);
  });

  it("counts totalMessages correctly", async () => {
    await seedMessage();
    await seedMessage();
    const res = await request(app).get("/api/stats");
    expect(res.status).toBe(200);
    expect(res.body.totalMessages).toBe(2);
  });

  it("counts pendingComments correctly", async () => {
    await seedComment({ status: "pending" });
    await seedComment({ status: "handled" });
    await seedComment({ status: "pending" });
    const res = await request(app).get("/api/stats");
    expect(res.status).toBe(200);
    expect(res.body.pendingComments).toBe(2);
  });

  it("counts pendingMessages correctly", async () => {
    await seedMessage({ status: "pending" });
    await seedMessage({ status: "replied" });
    const res = await request(app).get("/api/stats");
    expect(res.status).toBe(200);
    expect(res.body.pendingMessages).toBe(1);
  });

  it("counts intentBreakdown correctly", async () => {
    await seedComment({ intent: "buying" });
    await seedComment({ intent: "buying" });
    await seedComment({ intent: "question" });
    await seedComment({ intent: "negative" });
    const res = await request(app).get("/api/stats");
    expect(res.status).toBe(200);
    expect(res.body.intentBreakdown.buying).toBe(2);
    expect(res.body.intentBreakdown.question).toBe(1);
    expect(res.body.intentBreakdown.negative).toBe(1);
    expect(res.body.intentBreakdown.engagement).toBe(0);
  });

  it("calculates dmTriggerRate correctly", async () => {
    await seedComment({ dmTriggered: true });
    await seedComment({ dmTriggered: true });
    await seedComment({ dmTriggered: false });
    await seedComment({ dmTriggered: false });
    const res = await request(app).get("/api/stats");
    expect(res.status).toBe(200);
    expect(res.body.dmTriggerRate).toBeCloseTo(0.5, 2);
  });

  it("calculates conversionRate correctly", async () => {
    await seedComment({ status: "handled" });
    await seedComment({ status: "handled" });
    await seedComment({ status: "pending" });
    await seedComment({ status: "pending" });
    const res = await request(app).get("/api/stats");
    expect(res.status).toBe(200);
    expect(res.body.conversionRate).toBeCloseTo(0.5, 2);
  });

  it("counts totalActions after generating replies", async () => {
    const c = await seedComment({ text: "كام سعر ده؟" });
    const m = await seedMessage({ text: "عايز اشتري" });
    await request(app).post(`/api/comments/${c.id}/generate`);
    await request(app).post(`/api/messages/${m.id}/reply`);
    const res = await request(app).get("/api/stats");
    expect(res.status).toBe(200);
    expect(res.body.totalActions).toBe(2);
  });

  it("response has all required fields", async () => {
    const res = await request(app).get("/api/stats");
    expect(res.status).toBe(200);
    const keys = ["totalComments", "totalMessages", "totalActions", "pendingComments", "pendingMessages", "intentBreakdown", "conversionRate", "dmTriggerRate", "todayActivity"];
    keys.forEach(key => expect(res.body).toHaveProperty(key));
  });
});
