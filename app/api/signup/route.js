import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import connectDB from '../../../lib/db';
import User from '../../../models/user';

import { isDisposable } from 'detect-disposable-email';

export async function POST(request){
    console.log("SIGNUP API HIT");

    try{
        console.log("TEST 1:", isDisposable("test@mailinator.com"));
console.log("TEST 2:", isDisposable("test@gmail.com"));
console.log("TEST 3:", isDisposable("jelly@12gmail.com"));
        await connectDB();

        const {name, email, password } = await request.json();
          
            // Check required fields
        if(!name || !email || !password){
            return NextResponse.json(
                { message:'All Fields are required' },
                {status: 400 }
            );
        }

        const normalizedEmail = email.trim().toLowerCase()

        console.log("Disposable check:", isDisposable(normalizedEmail));

          // Check disposable email
        if (isDisposable(normalizedEmail)) {
            return NextResponse.json(
                {
                    success: false,
                    message: 'Disposable email addresses are not allowed. Please use a valid email address.'
                },
                { status: 400 }
            );
        }


            // Validate password
            if(password.length < 6){
                return NextResponse.json(
                    { message: 'Password must be at least 6 character'},
                    { status : 400 }               
                )
            }

          // Check existing user
         const existingUser = await User.findOne({
            email: normalizedEmail
         })

          if (existingUser) {
            return NextResponse.json(
                { message: 'Email already registered' },
                { status: 409 }
            );
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await User.create({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            password: hashedPassword,
            provider : 'credentials'
        })

        return NextResponse.json({
            message:'Account created successfully',
            user:{
                id: newUser._id,
                name: newUser.name,
                email: newUser.email
            }
        }, {status: 201 }
        )
    }
    catch(error){
        console.log('Signup Error:', error);

        return NextResponse.json(
            { message: 'Something went wrong' },
            { status: 500 }
        );
    }
 }