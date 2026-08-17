import { Router } from "express";
import { verifyJWT } from "../middleware/auth.middleware.js";
import { logScan, getHistory } from "../controllers/scanner.controller.js";

const router = Router();

router.use(verifyJWT);

router.route("/").post(logScan).get(getHistory);

export default router;
