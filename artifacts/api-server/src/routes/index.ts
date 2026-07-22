import { Router, type IRouter } from "express";
import healthRouter from "./health";
import profilesRouter from "./profiles";
import opportunitiesRouter from "./opportunities";
import conversationsRouter from "./conversations";
import milestonesRouter from "./milestones";
import communityRouter from "./community";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(profilesRouter);
router.use(opportunitiesRouter);
router.use(conversationsRouter);
router.use(milestonesRouter);
router.use(communityRouter);
router.use(dashboardRouter);

export default router;
