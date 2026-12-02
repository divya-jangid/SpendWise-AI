import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
    {
        name:{
            type:String,
            required:true,
            trim:true
        },
        email:{
            type:String,
            required:true,
            unique:true,
            lowercase:true,
            trim:true
        },
        password:{
            type:String,
            minlength:6,
            select:false
        },
        image:{
            type:String,
            default:''
        },
        
        provider:{
            type:String,
            enum:['credentials', 'google'],
            default:'credentials'
        },

        monthlyBudget:{
            type: Number,
            default:25000
        },

        currency:{
            type:String,
            default:'INR'
        },

      resetPasswordToken: {
      type: String,
      select: false
 },

      resetPasswordExpires: {
      type: Date,
       select: false
  },

    },
    { timestamps : true }
)

const User = mongoose.models.User || mongoose.model('User', userSchema);

export default User;

