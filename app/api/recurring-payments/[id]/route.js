
import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { auth } from '@/auth';
import connectDB from '@/lib/db';
import RecurringPayment from '@/models/recurringPayment';
import RecurringExpense from '@/models/recurringExpense';
import Expense from '@/models/expense';

// Calculate next payment date
const getNextPaymentDate = (currentDate, frequency) => {
    const nextDate = new Date(currentDate);
    const originalDay = nextDate.getUTCDate();

    if (frequency === 'Weekly') {
        nextDate.setUTCDate(nextDate.getUTCDate() + 7);
    } else if (frequency === 'Monthly') {
        nextDate.setUTCDate(1);
        nextDate.setUTCMonth(nextDate.getUTCMonth() + 1);

        const lastDay = new Date(
            Date.UTC(
                nextDate.getUTCFullYear(),
                nextDate.getUTCMonth() + 1,
                0
            )
        ).getUTCDate();

        nextDate.setUTCDate(Math.min(originalDay, lastDay));
    } else if (frequency === 'Yearly') {
        nextDate.setUTCDate(1);
        nextDate.setUTCFullYear(nextDate.getUTCFullYear() + 1);

        const lastDay = new Date(
            Date.UTC(
                nextDate.getUTCFullYear(),
                nextDate.getUTCMonth() + 1,
                0
            )
        ).getUTCDate();

        nextDate.setUTCDate(Math.min(originalDay, lastDay));
    }

    return nextDate;
};

// Mark payment as paid
export async function PATCH(request, { params }) {
    const session = await mongoose.startSession();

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

        if (!mongoose.isValidObjectId(id)) {
            return NextResponse.json(
                { success: false, message: 'Invalid payment ID' },
                { status: 400 }
            );
        }

        const body = await request.json();
        const userId = authSession.user.id;

        // Penalty is optional; default is 0
        const penalty = body.penalty === undefined
            ? 0
            : Number(body.penalty);

        if (!Number.isFinite(penalty) || penalty < 0) {
            return NextResponse.json(
                { success: false, message: 'Please enter a valid penalty amount' },
                { status: 400 }
            );
        }

        let result;

        await session.withTransaction(async () => {
            const payment = await RecurringPayment.findOne({
                _id: id,
                userId
            }).session(session);

            if (!payment) {
                throw new Error('Payment not found');
            }

            if (payment.status !== 'Pending') {
                throw new Error('Payment is already processed');
            }

            const recurringExpense = await RecurringExpense.findOne({
                _id: payment.recurringExpenseId,
                userId
            }).session(session);

            if (!recurringExpense) {
                throw new Error('Recurring expense not found');
            }

            let actualAmount = payment.amount;

            if (recurringExpense.amountType === 'Variable') {
                actualAmount = Number(body.amount);

                if (!Number.isFinite(actualAmount) || actualAmount < 1) {
                    throw new Error('Please enter a valid payment amount');
                }
            }

            // Bill amount + penalty
            const totalPaid = actualAmount + penalty;

            // Prevent duplicate payment processing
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
                        paidDate: new Date()
                    }
                },
                {
                    new: true,
                    session
                }
            );

            if (!updatedPayment) {
                throw new Error('Payment is already processed');
            }

            // Create normal expense with total paid amount
            const [expense] = await Expense.create(
                [
                    {
                        userId,
                        title: recurringExpense.title,
                        amount: totalPaid,
                        category: recurringExpense.category,
                        date: updatedPayment.paidDate,
                        notes: penalty > 0
                            ? `Recurring payment. Bill: ₹${actualAmount}, Penalty: ₹${penalty}`
                            : 'Recurring payment'
                    }
                ],
                { session }
            );

            // Link expense with payment record
            updatedPayment.expenseId = expense._id;
            await updatedPayment.save({ session });

            // Calculate next payment date
            const nextPaymentDate = getNextPaymentDate(
                payment.dueDate,
                recurringExpense.frequency
            );

            // Update recurring expense schedule
            const updatedRecurringExpense =
                await RecurringExpense.findOneAndUpdate(
                    {
                        _id: recurringExpense._id,
                        userId,
                        nextPaymentDate: payment.dueDate
                    },
                    {
                        $set: { nextPaymentDate }
                    },
                    {
                        new: true,
                        session
                    }
                );

            if (!updatedRecurringExpense) {
                throw new Error('Recurring schedule could not be updated');
            }

            // Create next pending payment automatically
            if (
                updatedRecurringExpense.status === 'Active' &&
                (
                    !updatedRecurringExpense.endDate ||
                    nextPaymentDate <= updatedRecurringExpense.endDate
                )
            ) {
                await RecurringPayment.updateOne(
                    {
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
                        session
                    }
                );
            }

            result = {
                payment: updatedPayment,
                expense,
                totalPaid,
                nextPaymentDate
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
                      message === 'Please enter a valid penalty amount'
                        ? 400
                        : 500;

        return NextResponse.json(
            { success: false, message },
            { status }
        );

    } finally {
        await session.endSession();
    }
}
