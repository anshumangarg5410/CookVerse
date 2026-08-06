import { Router } from "express";
import { underDevEmail } from "../controllers/email.controller.js";

const router = Router();

router.post("/send", underDevEmail);

export default router;