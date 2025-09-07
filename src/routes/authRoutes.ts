import { Router } from "express";
import { signupSchema, loginSchema } from "../validation/authSchemas";
import { validate } from "../middleware/validate";
import { signup, login, logout, resetPassword, forgotPassword} from '../controllers/authController'

const router = Router();

router.post("/signup", validate(signupSchema), signup);
// router.post("/signup", signup);

router.post("/login", validate(loginSchema), login);
// router.post("/login", login);

router.post("/logout", logout);

router.post("/forgot-password", forgotPassword);

router.post("/reset-password", resetPassword);

export default router;
