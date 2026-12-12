
import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { auth } from '@/auth';
import connectDB from '@/lib/db';
import RecurringExpense from '@/models/recurringExpense';
import RecurringPayment from '@/models/recurringPayment';

const validCategories = [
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
];

const validDate = (date) =>
    date && !Number.isNaN(new Date(date).getTime());

const validateRecurringExpense = (expense) => {
    if (!expense.title?.trim()) {
        throw new Error('Title is required');
    }

    if (
        !Number.isFinite(Number(expense.amount)) ||
        Number(expense.amount) < 1
    ) {
        throw new Error('Invalid amount');
    }

    if (!validCategories.includes(expense.category)) {
        throw new Error('Invalid category');
    }

    if (!['Weekly', 'Monthly', 'Yearly'].includes(expense.frequency)) {
        throw new Error('Invalid frequency');
    }

    if (!['Manual', 'Auto-debit'].includes(expense.paymentType)) {
        throw new Error('Invalid payment type');
    }

    if (!['Fixed', 'Variable'].includes(expense.amountType)) {
        throw new Error('Invalid amount type');
    }

    if (!['Active', 'Paused', 'Cancelled'].includes(expense.status)) {
        throw new Error('Invalid status');
    }

    if (
        !validDate(expense.startDate) ||
        !validDate(expense.nextPaymentDate)
    ) {
        throw new Error('Invalid date');
    }

    if (
        new Date(expense.nextPaymentDate) <
        new Date(expense.startDate)
    ) {
        throw new Error('Next payment date cannot be before start date');
    }

    if (expense.endDate && !validDate(expense.endDate)) {
        throw new Error('Invalid end date');
    }

    if (
        expense.endDate &&
        new Date(expense.endDate) < new Date(expense.startDate)
    ) {
        throw new Error('End date cannot be before start date');
    }

    if (
        expense.endDate &&
        new Date(expense.nextPaymentDate) >
        new Date(expense.endDate)
    ) {
        throw new Error('Next payment date cannot be after end date');
    }
};

const getErrorStatus = (error) => {
    const validationErrors = [
        'Title is required',
        'Invalid amount',
        'Invalid category',
        'Invalid frequency',
        'Invalid payment type',
        'Invalid amount type',
        'Invalid status',
        'Invalid date',
        'Invalid end date',
        'Next payment date cannot be before start date',
        'End date cannot be before start date',
        'Next payment date cannot be after end date'
    ];

    if (error.message === 'Recurring expense not found') {
        return 404;
    }

    if (validationErrors.includes(error.message)) {
        return 400;
    }

    if (error.name === 'ValidationError' || error.name === 'CastError') {
        return 400;
    }

    if (error.code === 11000) {
        return 409;
    }

    return 500;
};


// UPDATE RECURRING EXPENSE
export async function PUT(request, { params }) {
    let dbSession;

    try {
        const session = await auth();

        if (!session?.user?.id) {
            return NextResponse.json(
                { success: false, message: 'Unauthorized' },
                { status: 401 }
            );
        }

        await connectDB();

        const { id } = await params;

        if (!mongoose.isValidObjectId(id)) {
            return NextResponse.json(
                { success: false, message: 'Invalid recurring expense ID' },
                { status: 400 }
            );
        }

        const body = await request.json();

        if (!body || typeof body !== 'object' || Array.isArray(body)) {
            return NextResponse.json(
                { success: false, message: 'Invalid request body' },
                { status: 400 }
            );
        }

        const userId = session.user.id;

        dbSession = await mongoose.startSession();

        let updatedRecurringExpense;

        await dbSession.withTransaction(async () => {
            const recurringExpense = await RecurringExpense.findOne({
                _id: id,
                userId
            }).session(dbSession);

            if (!recurringExpense) {
                throw new Error('Recurring expense not found');
            }

            const allowedFields = [
                'title',
                'amount',
                'category',
                'frequency',
                'paymentType',
                'amountType',
                'startDate',
                'nextPaymentDate',
                'endDate',
                'status'
            ];

            allowedFields.forEach((field) => {
                if (body[field] !== undefined) {
                    recurringExpense[field] = body[field];
                }
            });

            // Normalize values
            recurringExpense.title = recurringExpense.title.trim();
            recurringExpense.amount = Number(recurringExpense.amount);

            // Validate all schedule fields
            validateRecurringExpense(recurringExpense);

            // Save updated schedule
            await recurringExpense.save({ session: dbSession });

            // Find existing Pending Payment
            const pendingPayment = await RecurringPayment.findOne({
                recurringExpenseId: recurringExpense._id,
                userId,
                status: 'Pending'
            }).session(dbSession);

            if (pendingPayment) {
                // Sync pending payment with updated schedule
                pendingPayment.dueDate = recurringExpense.nextPaymentDate;
                pendingPayment.amount = recurringExpense.amount;

                await pendingPayment.save({ session: dbSession });

            } else if (recurringExpense.status === 'Active') {
                // Create payment if schedule is resumed
                await RecurringPayment.create(
                    [
                        {
                            userId,
                            recurringExpenseId: recurringExpense._id,
                            dueDate: recurringExpense.nextPaymentDate,
                            amount: recurringExpense.amount,
                            penalty: 0,
                            status: 'Pending'
                        }
                    ],
                    { session: dbSession }
                );
            }

            updatedRecurringExpense = recurringExpense;
        });

        return NextResponse.json({
            success: true,
            message: 'Recurring expense updated successfully',
            recurringExpense: updatedRecurringExpense
        });

    } catch (error) {
        console.error('Update Recurring Expense Error:', error);

        return NextResponse.json(
            {
                success: false,
                message: error.message || 'Failed to update recurring expense'
            },
            { status: getErrorStatus(error) }
        );

    } finally {
        if (dbSession) {
            await dbSession.endSession();
        }
    }
}


// DELETE RECURRING EXPENSE
export async function DELETE(request, { params }) {
    let dbSession;

    try {
        const session = await auth();

        if (!session?.user?.id) {
            return NextResponse.json(
                { success: false, message: 'Unauthorized' },
                { status: 401 }
            );
        }

        await connectDB();

        const { id } = await params;

        if (!mongoose.isValidObjectId(id)) {
            return NextResponse.json(
                { success: false, message: 'Invalid recurring expense ID' },
                { status: 400 }
            );
        }

        dbSession = await mongoose.startSession();

        await dbSession.withTransaction(async () => {
            const recurringExpense = await RecurringExpense.findOne({
                _id: id,
                userId: session.user.id
            }).session(dbSession);

            if (!recurringExpense) {
                throw new Error('Recurring expense not found');
            }

            // Delete only Pending payments.
            // Paid history and linked expenses remain preserved.
            await RecurringPayment.deleteMany({
                recurringExpenseId: recurringExpense._id,
                userId: session.user.id,
                status: 'Pending'
            }).session(dbSession);

            // Delete recurring schedule
            await RecurringExpense.deleteOne({
                _id: recurringExpense._id,
                userId: session.user.id
            }).session(dbSession);
        });

        return NextResponse.json({
            success: true,
            message: 'Recurring expense and pending payments deleted successfully'
        });

    } catch (error) {
        console.error('Delete Recurring Expense Error:', error);

        return NextResponse.json(
            {
                success: false,
                message: error.message || 'Failed to delete recurring expense'
            },
            { status: getErrorStatus(error) }
        );

    } finally {
        if (dbSession) {
            await dbSession.endSession();
        }
    }
}
