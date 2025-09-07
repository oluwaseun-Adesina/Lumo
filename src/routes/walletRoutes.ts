import { Router } from "express";
import { createWallet, fundWallet, withdrawWallet, transferWallet, getWallets } from "../controllers/walletController";
import { validate } from "../middleware/validate";
import { protect } from "../middleware/auth";
import { createWalletSchema, fundWalletSchema, withdrawWalletSchema, transferWalletSchema } from "../validation/walletSchemas";

const router = Router();

router.get("/", protect, getWallets);
router.post("/", protect, validate(createWalletSchema), createWallet);
router.post("/fund", protect, validate(fundWalletSchema), fundWallet);
router.post("/withdraw", protect, validate(withdrawWalletSchema), withdrawWallet);
router.post("/transfer", protect, validate(transferWalletSchema), transferWallet);

export default router;