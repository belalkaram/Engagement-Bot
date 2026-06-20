import { Router, type IRouter } from "express";
import healthRouter from "./health";
import accountRouter from "./account";
import commentsRouter from "./comments";
import messagesRouter from "./messages";
import actionsRouter from "./actions";
import statsRouter from "./stats";

const router: IRouter = Router();

router.use(healthRouter);
router.use(accountRouter);
router.use(commentsRouter);
router.use(messagesRouter);
router.use(actionsRouter);
router.use(statsRouter);

export default router;
