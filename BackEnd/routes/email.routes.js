import { Router } from "express";
import { underDevEmail } from "../controllers/email.controller.js";
import { checkEmail } from "../controllers/emailVerify.controller.js";

const router = Router();

router.post("/send", underDevEmail);
router.post("/verify", checkEmail);

export default router;