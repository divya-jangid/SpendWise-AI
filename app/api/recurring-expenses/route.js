
import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import connectDB from '@/lib/db';
import RecurringExpense from '@/models/recurringExpense';

export async function GET() {
    try {
        const session = await auth();

        if (!session?.user?.id) {
            return NextResponse.json(
                { success: false, message: 'Unauthorized' },
                { status: 401 }
            );
        }

        await connectDB();

        const recurringExpenses = await RecurringExpense.find({
            userId: session.user.id
        })
            .sort({ nextPaymentDate: 1 })
            .lean();

        return NextResponse.json({
            success: true,
            recurringExpenses
        });

    } catch (error) {
        console.error('Get Recurring Expenses Error:', error);

        return NextResponse.json(
            {
                success: false,
                message: 'Failed to fetch recurring expenses'
            },
            { status: 500 }
        );
    }
}


export async function POST(request) {
    try {
        const session = await auth();

        if (!session?.user?.id) {
            return NextResponse.json(
                { success: false, message: 'Unauthorized' },
                { status: 401 }
            );
        }

        await connectDB();

        const body = await request.json();

        const {
            title,
            amount,
            category,
            frequency,
            paymentType,
            amountType,
            startDate,
            nextPaymentDate,
            endDate
        } = body;

        if (
            !title ||
            amount === undefined ||
            !category ||
            !frequency ||
            !startDate ||
            !nextPaymentDate
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: 'Please provide all required fields'
                },
                { status: 400 }
            );
        }

        if (!Number.isFinite(Number(amount)) || Number(amount) < 1) {
            return NextResponse.json(
                { success: false, message: 'Invalid amount' },
                { status: 400 }
            );
        }

        const validDate = (date) =>
            date && !Number.isNaN(new Date(date).getTime());

        if (!validDate(startDate) || !validDate(nextPaymentDate)) {
            return NextResponse.json(
                { success: false, message: 'Invalid date' },
                { status: 400 }
            );
        }

        if (endDate && !validDate(endDate)) {
            return NextResponse.json(
                { success: false, message: 'Invalid end date' },
                { status: 400 }
            );
        }

        if (endDate && new Date(endDate) < new Date(startDate)) {
            return NextResponse.json(
                {
                    success: false,
                    message: 'End date cannot be before start date'
                },
                { status: 400 }
            );
        }

        const recurringExpense = await RecurringExpense.create({
            userId: session.user.id,
            title,
            amount: Number(amount),
            category,
            frequency,
            paymentType: paymentType || 'Manual',
            amountType: amountType || 'Fixed',
            startDate,
            nextPaymentDate,
            endDate: endDate || null
        });

        return NextResponse.json(
            {
                success: true,
                message: 'Recurring expense created successfully',
                recurringExpense
            },
            { status: 201 }
        );

    } catch (error) {
        console.error('Create Recurring Expense Error:', error);

        return NextResponse.json(
            {
                success: false,
                message: 'Failed to create recurring expense'
            },
            { status: 500 }
        );
    }
}
