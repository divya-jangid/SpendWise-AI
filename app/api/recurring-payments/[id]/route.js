
import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { auth } from '@/auth';
import connectDB from '@/lib/db';
import RecurringPayment from '@/models/recurringPayment';
import RecurringExpense from '@/models/recurringExpense';
import Expense from '@/models/expense';

// Calculate next payment date while preserving original billing day
const getNextPaymentDate = (
    currentDate,
    frequency,
    billingDay,
    billingMonth
) => {
    const nextDate = new Date(currentDate);

    if (Number.isNaN(nextDate.getTime())) {
        throw new Error('Invalid payment due date');
    }

    if (frequency === 'Weekly') {
        nextDate.setUTCDate(nextDate.getUTCDate() + 7);
        return nextDate;
    }

    if (frequency === 'Monthly') {
        nextDate.setUTCDate(1);
        nextDate.setUTCMonth(nextDate.getUTCMonth() + 1);

        const lastDay = new Date(
            Date.UTC(
                nextDate.getUTCFullYear(),
                nextDate.getUTCMonth() + 1,
                0
            )
        ).getUTCDate();

        nextDate.setUTCDate(Math.min(billingDay, lastDay));
        return nextDate;
    }

    if (frequency === 'Yearly') {
        const nextYear = nextDate.getUTCFullYear() + 1;

        const lastDay = new Date(
            Date.UTC(nextYear, billingMonth + 1, 0)
        ).getUTCDate();

        return new Date(
            Date.UTC(
                nextYear,
                billingMonth,
                Math.min(billingDay, lastDay),
                nextDate.getUTCHours(),
                nextDate.getUTCMinutes(),
                nextDate.getUTCSeconds(),
                nextDate.getUTCMilliseconds()
            )
        );
    }

    throw new Error('Invalid recurring frequency');
};


// MARK PAYMENT AS PAID
export async function PATCH(request, { params }) {
    let dbSession;

    try {
        const authSession = await auth();

        if (!authSession?.user?.id) {
            return NextResponse.json(
                { success: false, message: 'Unauthorized' },
                { status: 401 }
            );
        }

        await connectDB();

        const { id } = await params;
        const userId = authSession.user.id;

        if (!mongoose.isValidObjectId(id)) {
            return NextResponse.json(
                { success: false, message: 'Invalid payment ID' },
                { status: 400 }
            );
        }

        // Parse and validate request body
        let body;

        try {
            body = await request.json();
        } catch {
            return NextResponse.json(
                { success: false, message: 'Invalid request body' },
                { status: 400 }
            );
        }

        if (
            !body ||
            typeof body !== 'object' ||
            Array.isArray(body)
        ) {
            return NextResponse.json(
                { success: false, message: 'Invalid request body' },
                { status: 400 }
            );
        }

        // Validate penalty
        const penalty = body.penalty === undefined
            ? 0
            : Number(body.penalty);

        if (!Number.isFinite(penalty) || penalty < 0) {
            return NextResponse.json(
                {
                    success: false,
                    message: 'Please enter a valid penalty amount'
                },
                { status: 400 }
            );
        }

        dbSession = await mongoose.startSession();

        let result;

        await dbSession.withTransaction(async () => {

            // Find only pending payment belonging to logged-in user
            const payment = await RecurringPayment.findOne({
                _id: id,
                userId,
                status: 'Pending'
            }).session(dbSession);

            if (!payment) {
                const existingPayment = await RecurringPayment.findOne({
                    _id: id,
                    userId
                }).session(dbSession);

                if (!existingPayment) {
                    throw new Error('Payment not found');
                }

                throw new Error('Payment is already processed');
            }

            // Find associated recurring schedule
            const recurringExpense = await RecurringExpense.findOne({
                _id: payment.recurringExpenseId,
                userId
            }).session(dbSession);

            if (!recurringExpense) {
                throw new Error('Recurring expense not found');
            }

            // Validate stored payment amount
            const scheduledAmount = Number(payment.amount);

            if (
                !Number.isFinite(scheduledAmount) ||
                scheduledAmount < 1
            ) {
                throw new Error('Invalid payment amount');
            }

            // Calculate actual bill amount
            let actualAmount = scheduledAmount;

            if (recurringExpense.amountType === 'Variable') {
                actualAmount = Number(body.amount);

                if (
                    !Number.isFinite(actualAmount) ||
                    actualAmount < 1
                ) {
                    throw new Error('Please enter a valid payment amount');
                }
            }

            const totalPaid = actualAmount + penalty;
            const paidDate = new Date();

            // Mark payment as Paid only if it is still Pending
            const updatedPayment = await RecurringPayment.findOneAndUpdate(
                {
                    _id: id,
                    userId,
                    status: 'Pending'
                },
                {
                    $set: {
                        amount: actualAmount,
                        penalty,
                        status: 'Paid',
                        paidDate
                    }
                },
                {
                    new: true,
                    runValidators: true,
                    session: dbSession
                }
            );

            if (!updatedPayment) {
                throw new Error('Payment is already processed');
            }

            // Create normal expense for dashboard and expense tracking
            const [expense] = await Expense.create(
                [
                    {
                        userId,
                        title: recurringExpense.title,
                        amount: totalPaid,
                        category: recurringExpense.category,
                        date: paidDate,
                        notes: penalty > 0
                            ? `Recurring payment. Bill: ₹${actualAmount}, Penalty: ₹${penalty}`
                            : 'Recurring payment'
                    }
                ],
                { session: dbSession }
            );

            // Link generated expense to recurring payment
            updatedPayment.expenseId = expense._id;

            await updatedPayment.save({
                session: dbSession
            });

            // Preserve original billing day and month
            const billingDate = new Date(recurringExpense.startDate);

            if (Number.isNaN(billingDate.getTime())) {
                throw new Error('Invalid recurring start date');
            }

            const billingDay = billingDate.getUTCDate();
            const billingMonth = billingDate.getUTCMonth();

            // Calculate next occurrence
            const nextPaymentDate = getNextPaymentDate(
                payment.dueDate,
                recurringExpense.frequency,
                billingDay,
                billingMonth
            );

            // Update schedule's next payment date
            const updatedRecurringExpense =
                await RecurringExpense.findOneAndUpdate(
                    {
                        _id: recurringExpense._id,
                        userId
                    },
                    {
                        $set: {
                            nextPaymentDate
                        }
                    },
                    {
                        new: true,
                        runValidators: true,
                        session: dbSession
                    }
                );

            if (!updatedRecurringExpense) {
                throw new Error('Recurring schedule could not be updated');
            }

            // Generate next payment only for Active schedules
            const shouldGenerateNextPayment =
                updatedRecurringExpense.status === 'Active' &&
                (
                    !updatedRecurringExpense.endDate ||
                    nextPaymentDate <= updatedRecurringExpense.endDate
                );

            if (shouldGenerateNextPayment) {
                await RecurringPayment.updateOne(
                    {
                        userId,
                        recurringExpenseId: recurringExpense._id,
                        dueDate: nextPaymentDate
                    },
                    {
                        $setOnInsert: {
                            userId,
                            recurringExpenseId: recurringExpense._id,
                            dueDate: nextPaymentDate,
                            amount: updatedRecurringExpense.amount,
                            penalty: 0,
                            status: 'Pending'
                        }
                    },
                    {
                        upsert: true,
                        session: dbSession,
                        setDefaultsOnInsert: true
                    }
                );
            }

            result = {
                payment: updatedPayment,
                expense,
                totalPaid,
                nextPaymentDate: shouldGenerateNextPayment
                    ? nextPaymentDate
                    : null
            };
        });

        return NextResponse.json({
            success: true,
            message: 'Payment marked as paid successfully',
            ...result
        });

    } catch (error) {
        console.error('Mark Payment Paid Error:', error);

        const message = error.message || 'Failed to process payment';

        const status =
            message === 'Payment not found' ||
            message === 'Recurring expense not found'
                ? 404
                : message === 'Payment is already processed'
                    ? 409
                    : message === 'Please enter a valid payment amount' ||
                      message === 'Please enter a valid penalty amount' ||
                      message === 'Invalid payment amount' ||
                      message === 'Invalid recurring frequency' ||
                      message === 'Invalid recurring start date' ||
                      message === 'Invalid payment due date'
                        ? 400
                        : 500;

        return NextResponse.json(
            { success: false, message },
            { status }
        );

    } finally {
        if (dbSession) {
            await dbSession.endSession();
        }
    }
}
