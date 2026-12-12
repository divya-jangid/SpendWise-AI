
import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import connectDB from '@/lib/db';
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

        const payments = await RecurringPayment.find({
            userId: session.user.id
        })
            .sort({ dueDate: 1 })
            .populate('recurringExpenseId', 'title category frequency status')
            .lean();

        return NextResponse.json({
            success: true,
            payments
        });

    } catch (error) {
        console.error('Recurring Payments GET Error:', error);

        return NextResponse.json(
            {
                success: false,
                message: 'Failed to fetch recurring payments'
            },
            { status: 500 }
        );
    }
}


