const router = require('express').Router();
const Payment = require('../models/PaymentMethodSchema');
const protect = require('../middleware/AuthMiddleware');

// GET all payment methods for the authenticated user
router.get('/', protect, async (req, res) => {
    try {
        const payments = await Payment.find({ user: req.user._id });
        res.status(200).json({ success: true, payments });
    } catch (err) {
        console.error('GET PAYMENTS ERROR:', err);
        res.status(500).json({ message: 'Error retrieving payment methods', error: err.message, success: false });
    }
});

// GET all payments across all users (Admin Panel with filters)
router.get('/admin/all', protect, async (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Forbidden: Admin access only', success: false });
    }
    
    try {
        const { username, paymentType, bankName, ifscCode, paytmNumber, upiId, paypalEmail, usdtAddress } = req.query;
        
        let query = {};
        
        // Build database query based on search & filter parameters
        if (paymentType) query.paymentType = paymentType;
        if (paytmNumber) query.paytmNumber = new RegExp(paytmNumber, 'i');
        if (upiId) query.upiid = new RegExp(upiId, 'i');
        if (paypalEmail) query.paypalEmail = new RegExp(paypalEmail, 'i');
        if (usdtAddress) query.usdtAddress = new RegExp(usdtAddress, 'i');
        
        if (bankName) query['bankFields.bankName'] = new RegExp(bankName, 'i');
        if (ifscCode) query['bankFields.ifscCode'] = new RegExp(ifscCode, 'i');

        // Populate User info (name, email)
        let payments = await Payment.find(query).populate('user', 'name email role');

        // Filter in-memory by username if specified
        if (username) {
            payments = payments.filter(p => p.user && p.user.name.toLowerCase().includes(username.toLowerCase()));
        }

        res.status(200).json({ success: true, payments });
    } catch (err) {
        console.error('ADMIN GET PAYMENTS ERROR:', err);
        res.status(500).json({ message: 'Error fetching payment data', error: err.message, success: false });
    }
});

// POST save a new payment method for the authenticated user
router.post('/pay', protect, async (req, res) => {
    const { paymentType, bankFields, paytmNumber, upiid, paypalEmail, usdtAddress } = req.body;
    try {
        const newPaymentMethod = new Payment({
            user: req.user._id,
            paymentType,
            bankFields,
            paytmNumber,
            upiid,
            paypalEmail,
            usdtAddress
        });
        const savedPaymentMethod = await newPaymentMethod.save();
        res.status(200).json({ success: true, payment: savedPaymentMethod });
    } catch (err) {
        console.error('ADD PAYMENT ERROR:', err);
        res.status(500).json({ message: 'Error saving payment method', error: err.message, success: false });
    }
});

// PUT update an existing payment method
router.put('/:id', protect, async (req, res) => {
    try {
        const updated = await Payment.findOneAndUpdate(
            { _id: req.params.id, user: req.user._id },
            { $set: req.body },
            { new: true }
        );
        if (!updated) {
            return res.status(404).json({ message: 'Payment method not found', success: false });
        }
        res.status(200).json({ success: true, payment: updated });
    } catch (err) {
        console.error('UPDATE PAYMENT ERROR:', err);
        res.status(500).json({ message: 'Error updating payment method', error: err.message, success: false });
    }
});

// DELETE remove a payment method
router.delete('/:id', protect, async (req, res) => {
    try {
        const deleted = await Payment.findOneAndDelete({ _id: req.params.id, user: req.user._id });
        if (!deleted) {
            return res.status(404).json({ message: 'Payment method not found', success: false });
        }
        res.status(200).json({ message: 'Payment method removed successfully', success: true });
    } catch (err) {
        console.error('DELETE PAYMENT ERROR:', err);
        res.status(500).json({ message: 'Error removing payment method', error: err.message, success: false });
    }
});

module.exports = router;