import { Router, type IRouter } from "express";
import { db, accountTable } from "@workspace/db";
import { UpdateAccountBody, UpdateAccountResponse, GetAccountResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/account", async (req, res): Promise<void> => {
  const rows = await db.select().from(accountTable).limit(1);
  if (rows.length === 0) {
    const [created] = await db.insert(accountTable).values({
      accountName: "My TikTok Account",
      niche: "General",
      tone: "friendly",
      language: "Arabic",
      businessInfo: "",
      faqData: "",
      conversionGoal: "engagement",
    }).returning();
    res.json(GetAccountResponse.parse(created));
    return;
  }
  res.json(GetAccountResponse.parse(rows[0]));
});

router.put("/account", async (req, res): Promise<void> => {
  const parsed = UpdateAccountBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const rows = await db.select().from(accountTable).limit(1);
  let result;
  if (rows.length === 0) {
    const [created] = await db.insert(accountTable).values({
      ...parsed.data,
      updatedAt: new Date(),
    }).returning();
    result = created;
  } else {
    const [updated] = await db.update(accountTable)
      .set({ ...parsed.data, updatedAt: new Date() })
      .returning();
    result = updated;
  }
  res.json(UpdateAccountResponse.parse(result));
});

export default router;
