
import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { auth } from '@/auth';
import connectDB from '@/lib/db';
import RecurringExpense from '@/models/recurringExpense';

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

        if (recurringExpense.endDate && new Date(recurringExpense.endDate) < new Date(recurringExpense.startDate)) {
            return NextResponse.json(
                { success: false, message: 'End date cannot be before start date' },
                { status: 400 }
            );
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
            { success: false, message: 'Failed to update recurring expense' },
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

        const recurringExpense = await RecurringExpense.findOneAndDelete({
            _id: id,
            userId: session.user.id
        });

        if (!recurringExpense) {
            return NextResponse.json(
                { success: false, message: 'Recurring expense not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            message: 'Recurring expense deleted successfully'
        });

    } catch (error) {
        console.error('Delete Recurring Expense Error:', error);

        return NextResponse.json(
            { success: false, message: 'Failed to delete recurring expense' },
            { status: 500 }
        );
    }
}
