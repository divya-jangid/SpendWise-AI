
import mongoose from 'mongoose';

const expenseSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },

        title: {
            type: String,
            required: true,
            trim: true
        },

        amount: {
            type: Number,
            required: true,
            min: 1
        },

        category: {
            type: String,
            required: true,
            enum: [
                'Food',
                'Groceries',
                'Transport',
                'Shopping',
                'Bills',
                'Health',
                'Education',
                'Entertainment',
                'Rent',
                'Travel',
                'Other'
            ]
        },

        paymentMethod: {
            type: String,
            enum: ['Cash', 'UPI', 'Card', 'Net Banking', 'Other'],
            default: 'UPI'
        },

        date: {
            type: Date,
            default: Date.now
        },

        notes: {
            type: String,
            trim: true,
            default: ''
        },

        isAiScanned: {
            type: Boolean,
            default: false
        }
    },
    { timestamps: true }
);

expenseSchema.index({ userId: 1, date: -1 });

const Expense = mongoose.models.Expense ||
    mongoose.model('Expense', expenseSchema);

export default Expense;
