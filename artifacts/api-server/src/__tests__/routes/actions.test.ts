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

describe("GET /api/actions", () => {
  it("returns empty array when no actions exist", async () => {
    const res = await request(app).get("/api/actions");
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it("returns actions after comment reply generation", async () => {
    const comment = await seedComment({ text: "كام سعر ده؟" });
    await request(app).post(`/api/comments/${comment.id}/generate`);
    const res = await request(app).get("/api/actions");
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
  });

  it("returns actions after DM reply generation", async () => {
    const msg = await seedMessage({ text: "عايز اشتري" });
    await request(app).post(`/api/messages/${msg.id}/reply`);
    const res = await request(app).get("/api/actions");
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
  });

  it("accumulates actions from multiple generates", async () => {
    const c1 = await seedComment({ text: "كام سعر ده؟" });
    const c2 = await seedComment({ text: "مشكلة في الشحن" });
    const m1 = await seedMessage({ text: "عايز اشتري" });
    await request(app).post(`/api/comments/${c1.id}/generate`);
    await request(app).post(`/api/comments/${c2.id}/generate`);
    await request(app).post(`/api/messages/${m1.id}/reply`);
    const res = await request(app).get("/api/actions");
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(3);
  });

  it("returns actions in descending order by createdAt", async () => {
    const c1 = await seedComment({ text: "كام سعر ده؟" });
    const c2 = await seedComment({ text: "عايز تفاصيل" });
    await request(app).post(`/api/comments/${c1.id}/generate`);
    await request(app).post(`/api/comments/${c2.id}/generate`);
    const res = await request(app).get("/api/actions");
    expect(res.status).toBe(200);
    expect(res.body.length).toBeGreaterThanOrEqual(2);
    const dates = res.body.map((a: { createdAt: string }) => new Date(a.createdAt).getTime());
    for (let i = 1; i < dates.length; i++) {
      expect(dates[i - 1]).toBeGreaterThanOrEqual(dates[i]);
    }
  });

  it("action shape matches expected contract", async () => {
    const comment = await seedComment({ text: "عايز اشتري" });
    await request(app).post(`/api/comments/${comment.id}/generate`);
    const res = await request(app).get("/api/actions");
    const action = res.body[0];
    expect(action).toMatchObject({
      id: expect.any(Number),
      actionType: expect.any(String),
      userId: expect.any(String),
      username: expect.any(String),
      intent: expect.any(String),
      confidence: expect.any(Number),
      sendDm: expect.any(Boolean),
      createdAt: expect.any(String),
    });
  });
});
