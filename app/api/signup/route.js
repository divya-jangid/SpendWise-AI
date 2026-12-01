import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';

import connectDB from '../../../lib/db';

import User from '../../../models/user';

export async function POST(request){
    try{
        await connectDB();

        const {name, email, password } = await request.json();
          
            // Check required fields
        if(!name || !email || !password){
            return NextResponse.json(
                { message:'All Fields are required' },
                {status: 400 }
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
            email: email.trim().toLowerCase()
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