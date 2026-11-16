import { Router } from "express";
import requireAuth from "../middleware/auth.middleware.js";
import {
  validate,
  validateQuery,
  validateParams,
} from "../middleware/validate.middleware.js";
import {
  getFoodLogQuerySchema,
  addFoodLogItemBodySchema,
  updateFoodLogItemBodySchema,
  itemIdParamsSchema,
  deleteFoodLogQuerySchema,
} from "../validators/foodLog.validator.js";
import {
  getDailyLog,
  addFoodLogItem,
  updateFoodLogItem,
  deleteFoodLogItem,
  getTrends,
} from "../controllers/foodLog.controller.js";

const router = Router();

// Require authentication for all food log routes
router.use(requireAuth);

router.get("/", validateQuery(getFoodLogQuerySchema), getDailyLog);
router.post("/item", validate(addFoodLogItemBodySchema), addFoodLogItem);
router.put(
  "/item/:itemId",
  validateParams(itemIdParamsSchema),
  validate(updateFoodLogItemBodySchema),
  updateFoodLogItem
);
router.delete(
  "/item/:itemId",
  validateParams(itemIdParamsSchema),
  validateQuery(deleteFoodLogQuerySchema),
  deleteFoodLogItem
);
router.get("/trends", getTrends);

export default router;
