import { describe, it, expect, beforeEach, afterAll } from "vitest";
import request from "supertest";
import app from "../../app";
import { truncateAll } from "../helpers/db";

beforeEach(async () => {
  await truncateAll();
});

afterAll(async () => {
  await truncateAll();
});

describe("GET /api/account", () => {
  it("creates and returns a default account when none exists", async () => {
    const res = await request(app).get("/api/account");
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      id: expect.any(Number),
      accountName: expect.any(String),
      tone: expect.any(String),
      conversionGoal: expect.any(String),
      createdAt: expect.any(String),
      updatedAt: expect.any(String),
    });
  });

  it("returns existing account on subsequent calls", async () => {
    const first = await request(app).get("/api/account");
    const second = await request(app).get("/api/account");
    expect(first.body.id).toBe(second.body.id);
  });
});

describe("PUT /api/account", () => {
  it("creates account if none exists", async () => {
    const payload = {
      accountName: "Fashion Store",
      niche: "Fashion",
      tone: "sales",
      language: "Arabic",
      businessInfo: "Top fashion store in Cairo",
      faqData: "Q: Do you ship? A: Yes",
      conversionGoal: "sales",
    };
    const res = await request(app).put("/api/account").send(payload);
    expect(res.status).toBe(200);
    expect(res.body.accountName).toBe("Fashion Store");
    expect(res.body.tone).toBe("sales");
    expect(res.body.conversionGoal).toBe("sales");
  });

  it("updates existing account", async () => {
    await request(app).put("/api/account").send({
      accountName: "Old Name",
      niche: "Tech",
      tone: "friendly",
      language: "Arabic",
      businessInfo: "",
      faqData: "",
      conversionGoal: "engagement",
    });
    const res = await request(app).put("/api/account").send({
      accountName: "New Name",
      niche: "Fashion",
      tone: "luxury",
      language: "Arabic",
      businessInfo: "Updated info",
      faqData: "Updated FAQ",
      conversionGoal: "leads",
    });
    expect(res.status).toBe(200);
    expect(res.body.accountName).toBe("New Name");
    expect(res.body.tone).toBe("luxury");
  });

  it("returns 400 for invalid tone", async () => {
    const res = await request(app).put("/api/account").send({
      accountName: "Test",
      niche: "Test",
      tone: "invalid_tone",
      language: "Arabic",
      businessInfo: "",
      faqData: "",
      conversionGoal: "sales",
    });
    expect(res.status).toBe(400);
  });

  it("returns 400 for invalid conversionGoal", async () => {
    const res = await request(app).put("/api/account").send({
      accountName: "Test",
      niche: "Test",
      tone: "friendly",
      language: "Arabic",
      businessInfo: "",
      faqData: "",
      conversionGoal: "invalid_goal",
    });
    expect(res.status).toBe(400);
  });

  it("returns 400 when required fields are missing", async () => {
    const res = await request(app).put("/api/account").send({ accountName: "Only Name" });
    expect(res.status).toBe(400);
  });
});
