
import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import connectDB from '@/lib/db';
import RecurringExpense from '@/models/recurringExpense';
import RecurringPayment from '@/models/recurringPayment';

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
    let createdRecurringExpense = null;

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

        // Required fields validation
        if (
            !title?.trim() ||
            amount === undefined ||
            amount === null ||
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

        // Amount validation
        if (!Number.isFinite(Number(amount)) || Number(amount) < 1) {
            return NextResponse.json(
                { success: false, message: 'Invalid amount' },
                { status: 400 }
            );
        }

        // Category validation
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

        if (!validCategories.includes(category)) {
            return NextResponse.json(
                { success: false, message: 'Invalid category' },
                { status: 400 }
            );
        }

        // Frequency validation
        if (!['Weekly', 'Monthly', 'Yearly'].includes(frequency)) {
            return NextResponse.json(
                { success: false, message: 'Invalid frequency' },
                { status: 400 }
            );
        }

        // Payment type validation
        const finalPaymentType = paymentType || 'Manual';

        if (!['Manual', 'Auto-debit'].includes(finalPaymentType)) {
            return NextResponse.json(
                { success: false, message: 'Invalid payment type' },
                { status: 400 }
            );
        }

        // Amount type validation
        const finalAmountType = amountType || 'Fixed';

        if (!['Fixed', 'Variable'].includes(finalAmountType)) {
            return NextResponse.json(
                { success: false, message: 'Invalid amount type' },
                { status: 400 }
            );
        }

        // Date validation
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

        // Next payment cannot be before start date
        if (new Date(nextPaymentDate) < new Date(startDate)) {
            return NextResponse.json(
                {
                    success: false,
                    message: 'Next payment date cannot be before start date'
                },
                { status: 400 }
            );
        }

        // End date validation
        if (endDate && new Date(endDate) < new Date(startDate)) {
            return NextResponse.json(
                {
                    success: false,
                    message: 'End date cannot be before start date'
                },
                { status: 400 }
            );
        }

        if (endDate && new Date(nextPaymentDate) > new Date(endDate)) {
            return NextResponse.json(
                {
                    success: false,
                    message: 'Next payment date cannot be after end date'
                },
                { status: 400 }
            );
        }

        // 1. Create recurring schedule
        createdRecurringExpense = await RecurringExpense.create({
            userId: session.user.id,
            title: title.trim(),
            amount: Number(amount),
            category,
            frequency,
            paymentType: finalPaymentType,
            amountType: finalAmountType,
            startDate,
            nextPaymentDate,
            endDate: endDate || null
        });

        // 2. Create its first Pending payment
        const firstPayment = await RecurringPayment.create({
            userId: session.user.id,
            recurringExpenseId: createdRecurringExpense._id,
            dueDate: nextPaymentDate,
            amount: Number(amount),
            status: 'Pending'
        });

        return NextResponse.json(
            {
                success: true,
                message: 'Recurring expense and first payment created successfully',
                recurringExpense: createdRecurringExpense,
                payment: firstPayment
            },
            { status: 201 }
        );

    } catch (error) {
        console.error('Create Recurring Expense Error:', error);

        // Cleanup if first payment creation fails
        if (createdRecurringExpense) {
            try {
                await RecurringExpense.deleteOne({
                    _id: createdRecurringExpense._id,
                    userId: session.user.id
                });
            } catch (cleanupError) {
                console.error(
                    'Recurring Expense Cleanup Error:',
                    cleanupError
                );
            }
        }

        return NextResponse.json(
            {
                success: false,
                message: 'Failed to create recurring expense'
            },
            { status: 500 }
        );
    }
}
