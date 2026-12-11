
import mongoose from 'mongoose';

const recurringPaymentSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },

        recurringExpenseId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'RecurringExpense',
            required: true
        },

        dueDate: {
            type: Date,
            required: true
        },

        amount: {
            type: Number,
            required: true,
            min: 1
        },

        // Late payment penalty
        penalty: {
            type: Number,
            default: 0,
            min: 0
        },

        status: {
            type: String,
            enum: ['Pending', 'Paid', 'Failed'],
            default: 'Pending'
        },

        paidDate: {
            type: Date,
            default: null
        },

        expenseId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Expense',
            default: null
        }
    },
    { timestamps: true }
);

// One payment record per recurring expense cycle
recurringPaymentSchema.index(
    { recurringExpenseId: 1, dueDate: 1 },
    { unique: true }
);

recurringPaymentSchema.index({ userId: 1, dueDate: 1 });

const RecurringPayment =
    mongoose.models.RecurringPayment ||
    mongoose.model('RecurringPayment', recurringPaymentSchema);

export default RecurringPayment;
