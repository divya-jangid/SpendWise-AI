
import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { auth } from '@/auth';
import connectDB from '@/lib/db';
import RecurringExpense from '@/models/recurringExpense';
import RecurringPayment from '@/models/recurringPayment';

// UPDATE RECURRING EXPENSE
export async function PUT(request, { params }) {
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

        const recurringExpense = await RecurringExpense.findOne({
            _id: id,
            userId: session.user.id
        });

        if (!recurringExpense) {
            return NextResponse.json(
                { success: false, message: 'Recurring expense not found' },
                { status: 404 }
            );
        }

        const body = await request.json();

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

        if (
            recurringExpense.endDate &&
            new Date(recurringExpense.endDate) <
            new Date(recurringExpense.startDate)
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: 'End date cannot be before start date'
                },
                { status: 400 }
            );
        }

        // Update only the matching Pending payment.
        // Paid payment history will remain unchanged.
        if (
            body.nextPaymentDate !== undefined ||
            body.amount !== undefined
        ) {

           const pendingPayment = await RecurringPayment.findOne({
            recurringExpenseId: recurringExpense._id,
             userId: session.user.id,
           status: 'Pending'
          });

            if (pendingPayment) {
                const newDueDate = new Date(
                    recurringExpense.nextPaymentDate
                );

                const existingPayment = await RecurringPayment.findOne({
                    recurringExpenseId: recurringExpense._id,
                    userId: session.user.id,
                    dueDate: newDueDate,
                    status: 'Pending',
                    _id: { $ne: pendingPayment._id }
                });

                if (existingPayment) {
                    return NextResponse.json(
                        {
                            success: false,
                            message: 'A pending payment already exists for this date'
                        },
                        { status: 409 }
                    );
                }

                pendingPayment.dueDate = newDueDate;
                pendingPayment.amount = recurringExpense.amount;

                await pendingPayment.save();
            }
        }

        await recurringExpense.save();

        return NextResponse.json({
            success: true,
            message: 'Recurring expense updated successfully',
            recurringExpense
        });

    } catch (error) {
        console.error('Update Recurring Expense Error:', error);

        return NextResponse.json(
            {
                success: false,
                message: 'Failed to update recurring expense'
            },
            { status: 500 }
        );
    }
}


// DELETE RECURRING EXPENSE
export async function DELETE(request, { params }) {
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

        const recurringExpense = await RecurringExpense.findOne({
            _id: id,
            userId: session.user.id
        });

        if (!recurringExpense) {
            return NextResponse.json(
                { success: false, message: 'Recurring expense not found' },
                { status: 404 }
            );
        }

        // Delete only unpaid pending payments.
        // Paid payment history will remain محفوظ.
        await RecurringPayment.deleteMany({
            recurringExpenseId: recurringExpense._id,
            userId: session.user.id,
            status: 'Pending'
        });

        // Delete recurring schedule
        await RecurringExpense.deleteOne({
            _id: recurringExpense._id,
            userId: session.user.id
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
                message: 'Failed to delete recurring expense'
            },
            { status: 500 }
        );
    }
}

