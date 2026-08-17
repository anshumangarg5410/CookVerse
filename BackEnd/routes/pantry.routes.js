import { Router } from "express";
import { verifyJWT } from "../middleware/auth.middleware.js";
import {
  getPantry,
  addPantryItem,
  updateStock,
  deletePantryItem,
} from "../controllers/pantry.controller.js";

const router = Router();

router.use(verifyJWT);

router.route("/").get(getPantry).post(addPantryItem);
router.route("/:id/stock").patch(updateStock);
router.route("/:id").delete(deletePantryItem);

export default router;
