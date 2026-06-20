import { describe, it, expect } from "vitest";
import {
  classifyCommentIntent,
  classifyDmIntent,
  generateCommentAction,
  generateDmAction,
} from "../lib/intentEngine";

describe("classifyCommentIntent", () => {
  describe("buying intent", () => {
    it("detects Arabic buying keyword سعر", () => {
      const result = classifyCommentIntent("كام سعر الطقم ده؟");
      expect(result.intent).toBe("buying");
      expect(result.confidence).toBeGreaterThanOrEqual(0.9);
    });

    it("detects Arabic buying keyword عايز", () => {
      const result = classifyCommentIntent("عايز اشتري الحاجة دي");
      expect(result.intent).toBe("buying");
    });

    it("detects Arabic buying keyword ممكن", () => {
      const result = classifyCommentIntent("ممكن تبعتلي التفاصيل؟");
      expect(result.intent).toBe("buying");
    });

    it("detects English buying keyword price", () => {
      const result = classifyCommentIntent("what is the price?");
      expect(result.intent).toBe("buying");
    });

    it("detects English buying keyword buy", () => {
      const result = classifyCommentIntent("I want to buy this");
      expect(result.intent).toBe("buying");
    });

    it("buying intent triggers DM in generateCommentAction", () => {
      const action = generateCommentAction({ id: 1, userId: "u1", username: "user1", text: "كام سعر ده؟" });
      expect(action.sendDm).toBe(true);
      expect(action.dmMessage).toBeTruthy();
    });
  });

  describe("negative intent", () => {
    it("detects Arabic negative keyword مشكلة", () => {
      const result = classifyCommentIntent("عندي مشكلة في الاوردر");
      expect(result.intent).toBe("negative");
      expect(result.confidence).toBeGreaterThanOrEqual(0.85);
    });

    it("detects English negative keyword scam", () => {
      const result = classifyCommentIntent("this is a scam");
      expect(result.intent).toBe("negative");
    });

    it("detects English negative keyword bad", () => {
      const result = classifyCommentIntent("very bad quality");
      expect(result.intent).toBe("negative");
    });

    it("negative intent triggers DM in generateCommentAction", () => {
      const action = generateCommentAction({ id: 1, userId: "u1", username: "user1", text: "مشكلة في التوصيل" });
      expect(action.sendDm).toBe(true);
    });
  });

  describe("viral intent", () => {
    it("detects laughing emoji", () => {
      const result = classifyCommentIntent("😂😂😂 موتتتني");
      expect(result.intent).toBe("viral");
      expect(result.confidence).toBeGreaterThanOrEqual(0.8);
    });

    it("detects fire emoji", () => {
      const result = classifyCommentIntent("ده 🔥 جداً");
      expect(result.intent).toBe("viral");
    });

    it("detects lol keyword", () => {
      const result = classifyCommentIntent("lol this is too funny");
      expect(result.intent).toBe("viral");
    });

    it("viral intent does NOT trigger DM", () => {
      const action = generateCommentAction({ id: 1, userId: "u1", username: "user1", text: "😂😂 جامد" });
      expect(action.sendDm).toBe(false);
    });
  });

  describe("question intent", () => {
    it("detects question mark ؟", () => {
      const result = classifyCommentIntent("بتوصلوا فين؟");
      expect(result.intent).toBe("question");
      expect(result.confidence).toBeGreaterThanOrEqual(0.8);
    });

    it("detects Arabic keyword ازاي", () => {
      const result = classifyCommentIntent("ازاي اطلب من عندكم");
      expect(result.intent).toBe("question");
    });

    it("detects English keyword how", () => {
      const result = classifyCommentIntent("how does this work?");
      expect(result.intent).toBe("question");
    });

    it("question intent does NOT trigger DM", () => {
      const action = generateCommentAction({ id: 1, userId: "u1", username: "user1", text: "ازاي اطلب؟" });
      expect(action.sendDm).toBe(false);
    });
  });

  describe("engagement intent", () => {
    it("classifies short praise as engagement", () => {
      const result = classifyCommentIntent("حلو ❤️");
      expect(result.intent).toBe("engagement");
      expect(result.confidence).toBeGreaterThanOrEqual(0.7);
    });

    it("classifies very short text as engagement", () => {
      const result = classifyCommentIntent("تسلم");
      expect(result.intent).toBe("engagement");
    });
  });

  describe("unknown intent", () => {
    it("classifies long unmatched text as unknown", () => {
      const result = classifyCommentIntent("هذا محتوى طويل جداً لا يحتوي على أي كلمات مفتاحية محددة بالمرة");
      expect(result.intent).toBe("unknown");
      expect(result.confidence).toBe(0.5);
    });
  });
});

describe("classifyDmIntent", () => {
  it("detects buying intent from سعر", () => {
    const result = classifyDmIntent("عايز اعرف سعر المنتج");
    expect(result.intent).toBe("buying");
    expect(result.confidence).toBeGreaterThanOrEqual(0.9);
  });

  it("detects question intent from ازاي", () => {
    const result = classifyDmIntent("ازاي اطلب من عندكم؟");
    expect(result.intent).toBe("question");
    expect(result.confidence).toBeGreaterThanOrEqual(0.8);
  });

  it("detects support intent from مشكلة", () => {
    const result = classifyDmIntent("عندي مشكلة في الاوردر رقم 123");
    expect(result.intent).toBe("support");
    expect(result.confidence).toBeGreaterThanOrEqual(0.85);
  });

  it("returns unknown for unmatched text", () => {
    const result = classifyDmIntent("مرحبا بكم جميعاً في هذا المكان الجميل");
    expect(result.intent).toBe("unknown");
    expect(result.confidence).toBe(0.5);
  });
});

describe("generateCommentAction", () => {
  const comment = { id: 42, userId: "u42", username: "testuser", text: "كام سعر ده؟" };

  it("returns correct action shape", () => {
    const action = generateCommentAction(comment);
    expect(action).toMatchObject({
      actionType: "comment_reply",
      commentId: 42,
      messageId: null,
      userId: "u42",
      username: "testuser",
    });
  });

  it("always returns a non-empty publicReply", () => {
    const action = generateCommentAction(comment);
    expect(action.publicReply).toBeTruthy();
    expect(typeof action.publicReply).toBe("string");
  });

  it("confidence is between 0 and 1", () => {
    const action = generateCommentAction(comment);
    expect(action.confidence).toBeGreaterThan(0);
    expect(action.confidence).toBeLessThanOrEqual(1);
  });
});

describe("generateDmAction", () => {
  const message = { id: 7, userId: "u7", username: "dmuser", text: "عايز اشتري" };

  it("returns correct action shape", () => {
    const action = generateDmAction(message);
    expect(action).toMatchObject({
      actionType: "send_dm",
      commentId: null,
      messageId: 7,
      userId: "u7",
      username: "dmuser",
      publicReply: null,
      sendDm: true,
    });
  });

  it("always returns a non-empty dmMessage", () => {
    const action = generateDmAction(message);
    expect(action.dmMessage).toBeTruthy();
    expect(typeof action.dmMessage).toBe("string");
  });

  it("confidence is between 0 and 1", () => {
    const action = generateDmAction(message);
    expect(action.confidence).toBeGreaterThan(0);
    expect(action.confidence).toBeLessThanOrEqual(1);
  });
});
