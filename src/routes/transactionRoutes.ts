import Router from 'express';
import { getTransactionById, getTransactions, downloadTransactionReport, downloadTransactionPdf } from '../controllers/transactionController';
import { validate } from '../middleware/validate';
import { protect } from '../middleware/auth';
import {getTransactionSchema} from '../validation/transactionSchema';

const router = Router();

router.get('/', protect, validate(getTransactionSchema), getTransactions);
router.get('/report/download', protect, downloadTransactionReport);
router.get('/:id', protect, getTransactionById);
router.get('/:id/pdf', protect, downloadTransactionPdf);

export default router;