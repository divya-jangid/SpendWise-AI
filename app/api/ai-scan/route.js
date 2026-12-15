
import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { scanReceipt } from '@/lib/gemini';

const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

export async function POST(request) {
    try {
        // 1. Check user authentication
        const session = await auth();

        if (!session?.user?.id) {
            return NextResponse.json(
                {
                    success: false,
                    message: 'Please login first'
                },
                { status: 401 }
            );
        }

        // 2. Receive uploaded receipt
        const formData = await request.formData();
        const file = formData.get('receipt');

        if (!file || typeof file === 'string') {
            return NextResponse.json(
                {
                    success: false,
                    message: 'Please upload a receipt image'
                },
                { status: 400 }
            );
        }

        // 3. Validate image type
        if (!allowedTypes.includes(file.type)) {
            return NextResponse.json(
                {
                    success: false,
                    message: 'Only JPG, PNG and WEBP images are allowed'
                },
                { status: 400 }
            );
        }

        // 4. Validate image size
        if (file.size === 0 || file.size > MAX_FILE_SIZE) {
            return NextResponse.json(
                {
                    success: false,
                    message: 'Image must be between 1 byte and 5 MB'
                },
                { status: 400 }
            );
        }

        // 5. Convert image to Base64
        const buffer = Buffer.from(await file.arrayBuffer());
        const imageBase64 = buffer.toString('base64');

        // 6. Scan receipt using Gemini AI
        const result = await scanReceipt({
            imageBase64,
            mimeType: file.type
        });

        console.log('AI Receipt Scan Result:', result);

        // 7. Validate extracted response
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

        if (
            !result ||
            typeof result.title !== 'string' ||
            !result.title.trim() ||
            typeof result.amount !== 'number' ||
            !Number.isFinite(result.amount) ||
            result.amount <= 0 ||
            !validCategories.includes(result.category) ||
           (
             result.date !== null &&
         (
              typeof result.date !== 'string' ||
              !/^\d{4}-\d{2}-\d{2}$/.test(result.date)
          )
      )
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: 'Could not extract valid expense details. Please enter them manually.'
                },
                { status: 422 }
            );
        }

        return NextResponse.json(
            {
                success: true,
                message: 'Receipt scanned successfully',
                expense: result
            },
            { status: 200 }
        );

    } catch (error) {
        console.error('AI Receipt Scan Error:', error);

        return NextResponse.json(
            {
                success: false,
                message: 'Receipt scanning failed. Please try again or enter details manually.'
            },
            { status: 500 }
        );
    }
}
