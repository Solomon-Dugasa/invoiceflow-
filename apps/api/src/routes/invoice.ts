import {Router} from 'express';

import {
    createInvoice,
    getInvoices,
    getInvoice,
    downloadInvoicePdf,
    updateInvoice,
    deleteInvoice,
    sendInvoice,
    updateInvoiceStatus
} from '../controllers/invoiceController';

import {authenticate, authorize} from '../middleware/authMiddleware';

const router = Router();

router.use(authenticate);

// ─────────────────────────────────────────────────────
// INVOICE ROUTES
// ─────────────────────────────────────────────────────    
router.get('/', getInvoices); // GET  /api/invoices     → list all invoices (all roles)
router.post('/', authorize('OWNER', 'ACCOUNTANT'), createInvoice); // POST /api/invoices     → create invoice (owner + accountant only)
router.get('/:id/pdf', downloadInvoicePdf); // GET  /api/invoices/:id/pdf → download PDF (all roles)
router.get('/:id', getInvoice); // GET  /api/invoices/:id → get one invoice (all roles)
router.put('/:id', authorize('OWNER', 'ACCOUNTANT'), updateInvoice); // PUT  /api/invoices/:id → update invoice (owner + accountant only)
router.delete('/:id', authorize('OWNER', 'ACCOUNTANT'), deleteInvoice);
router.patch('/:id/send', authorize('OWNER', 'ACCOUNTANT'), sendInvoice); // PATCH /api/invoices/:id/send → send invoice (owner + accountant only)
router.patch('/:id/status', authorize('OWNER', 'ACCOUNTANT'), updateInvoiceStatus); // PATCH /api/invoices/:id/status → update invoice status (owner + accountant only)

export default router;