import { Router, type IRouter } from "express";
import { desc } from "drizzle-orm";
import { db, actionsTable } from "@workspace/db";
import { ListActionsResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/actions", async (_req, res): Promise<void> => {
  const rows = await db.select().from(actionsTable).orderBy(desc(actionsTable.createdAt));
  res.json(ListActionsResponse.parse(rows));
});

export default router;
