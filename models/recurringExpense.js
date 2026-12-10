
import mongoose from 'mongoose';

const recurringExpenseSchema = new mongoose.Schema(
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

        frequency: {
            type: String,
            enum: ['Weekly', 'Monthly', 'Yearly'],
            required: true
        },

        paymentType: {
            type: String,
            enum: ['Manual', 'Auto-debit'],
            default: 'Manual'
        },

        amountType: {
            type: String,
            enum: ['Fixed', 'Variable'],
            default: 'Fixed'
        },

        startDate: {
            type: Date,
            required: true
        },

        nextPaymentDate: {
            type: Date,
            required: true
        },

        endDate: {
            type: Date,
            default: null
        },

        status: {
            type: String,
            enum: ['Active', 'Paused', 'Cancelled'],
            default: 'Active'
        }
    },
    { timestamps: true }
);

recurringExpenseSchema.index({
    userId: 1,
    nextPaymentDate: 1
});

const RecurringExpense =
    mongoose.models.RecurringExpense ||
    mongoose.model('RecurringExpense', recurringExpenseSchema);

export default RecurringExpense;
