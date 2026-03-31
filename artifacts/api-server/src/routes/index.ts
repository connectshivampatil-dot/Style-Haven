import { Router, type IRouter } from "express";
import healthRouter from "./health";
import productsRouter from "./products";
import ordersRouter from "./orders";
import adminRouter from "./admin";
import bannersRouter from "./banners";
import complaintsRouter from "./complaints";
import uploadRouter from "./upload";

const router: IRouter = Router();

router.use(healthRouter);
router.use(uploadRouter);
router.use(productsRouter);
router.use(ordersRouter);
router.use(adminRouter);
router.use(bannersRouter);
router.use(complaintsRouter);

export default router;
