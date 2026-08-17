import { Router } from "express";
import { verifyJWT } from "../middleware/auth.middleware.js";
import {
  getVault,
  saveRecipeToVault,
  toggleFavorite,
  removeFromVault,
} from "../controllers/vault.controller.js";

const router = Router();

router.use(verifyJWT); // Protect all vault routes

router.route("/").get(getVault).post(saveRecipeToVault);
router.route("/:id/favorite").patch(toggleFavorite);
router.route("/:id").delete(removeFromVault);

export default router;
