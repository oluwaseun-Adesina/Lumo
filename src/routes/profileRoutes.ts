import { Router } from "express";
import { getProfile, updateProfile } from "../controllers/profileController";
import { protect } from "../middleware/auth";

const router = Router();

router.use(protect);
router.get("/me", getProfile);
router.patch("/me", updateProfile);

export default router;
