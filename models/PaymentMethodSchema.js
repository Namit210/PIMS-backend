const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const bankDetailsSchema = new Schema({
    ifscCode: { type: String, required: true, trim: true, uppercase: true },
    branchName: { type: String, required: true, trim: true },
    bankName: { type: String, required: true, trim: true },
    accountNumber: { type: String, required: true, trim: true },
    accountHolderName: { type: String, required: true, trim: true }
}, { _id: false });

const paymentMethodSchema = new Schema(
    {
        user:{
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        paymentType:{
            type: String,
            required: true,
            enum: ['Bank', 'Paytm','UPI', 'PayPal','USDT']
        },
        bankFields:{
            type: bankDetailsSchema,
            required: function() {
                return this.paymentType === 'Bank';
            }
        },
        paytmNumber:{
            type: String,
            required: function() {
                return this.paymentType === 'Paytm';
            }
        },
        upiid:{
            type:String,
            required: function() {
                return this.paymentType === 'UPI';
            }
        },
        paypalEmail:{
            type:String,
            required: function() {
                return this.paymentType === 'PayPal';
            }
        },
        usdtAddress:{
            type:String,
            required: function() {
                return this.paymentType === 'USDT';
            }
        }

    },
    {timestamps:true}
);

module.exports = mongoose.model('PaymentMethod', paymentMethodSchema);