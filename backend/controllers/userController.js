
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/UserModel.js';
import verifyMail from '../emailVerify/verifyEmail.js';
import { Session } from '../models/sessionModel.js';
import sendOtpMail from '../emailVerify/sendOtpMail.js';
import cloudinary from '../utils/cloudinary.js';




export const register = async (req,res)=>{
    try{
        const {firstName,lastName,email,password} = req.body;
        if(!firstName || !lastName || !email || !password){
            return res.status(400).json({message:"Please fill all the fields"});
        }
        const userExists = await User.findOne({email});
        if(userExists){
            if(!userExists.isVerified){
                const token = jwt.sign({id:userExists._id},process.env.JWT_SECRET_KEY, {expiresIn:"10m"});
                userExists.token = token;
                await userExists.save();
                await verifyMail(token,email);
                return res.status(200).json({message:"A new verification email has been sent."});
            }
            return res.status(400).json({message:"User already exists"});
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password,salt);

    

        

        const newUser = await User.create({
            firstName,
            lastName,
            email,
            password: hashedPassword,
            
        }); 

        const token = jwt.sign({id:newUser._id},process.env.JWT_SECRET_KEY, {expiresIn:"10m"});
        newUser.token = token;
        await newUser.save();
        await verifyMail(token,email);
          


        res.status(200).json({
            message:"Registration successful. Please verify your email.",
            _id:newUser._id,
            firstName:newUser.firstName,
            lastName:newUser.lastName,
            email:newUser.email,
           
        });
    }catch(error){
        res.status(400).json({
            message:error.message
        })
    }
}


export const verify = async(req,res)=>{
    try{
        const authHeader = req.headers.authorization
        if(!authHeader || !authHeader.startsWith("Bearer ")){
            return res.status(400).json({
                success:false,
                message:'Authorization token is missing or invalid'
            })
        }

        const token = authHeader.split(" ")[1];
        let decoded
        try{
            decoded = jwt.verify(token,process.env.JWT_SECRET_KEY);
        }catch(error){
            if(error.name === "TokenExpiredError"){
                return res.status(400).json({
                    success:false,
                    message:'Token expired'
                })
            }else{
                return res.status(400).json({
                    success:false,
                    message:'token verification failed'
                })
            }
        }

        const user = await User.findById(decoded.id)
        if(!user){
            return res.status(400).json({
                success:false,
                message:"User not found"
            })
        }
        user.token=null
        user.isVerified = true
        await user.save()
        return res.status(200).json({
            success:true,
            message:"Email verified successfully"
        })

           
        
        
    }catch(error){
        res.status(500).json({
            success:false,
            message:error.message
        })
    }


}


export const reVerify = async(req,res)=>{
    try{
        const {email} = req.body;
        const user = await User.findOne({email})
        if(!user){
            return res.status(400).json({
                success:false,
                message:"User not found"
            })
        }

        const token = jwt.sign({id:user._id},process.env.JWT_SECRET_KEY,{expiresIn:"10m"})
        user.token = token
        await user.save()
        await verifyMail(token,email)
        return res.status(200).json({
            success:true,
            message:"verification email sent again successfully",
            token:user.token
        })

    }catch(error){
        return res.status(500).json({
            success:false,
            message:error.message
        })

    }
}


export const login = async(req,res)=>{
    try{
       const {email, password} = req.body;
       if(!email || !password){
            return res.status(400).json({
                success:false,
                message:"Please fill all the fields"
            })
       }

       const exisitingUser = await User.findOne({email})
       if(!exisitingUser){
        return res.status(400).json({
            success:false,
            message:"User not exists"
        })
       }

       const isPasswordValid = await bcrypt.compare(password,exisitingUser.password)
       if(!isPasswordValid){
        return res.status(400).json({
            success:false,
            message:"Invalid password"
        })
       }  
       if(exisitingUser.isVerified === false){
        return res.status(400).json({
            success:false,
            message:"Please verify your email"
        })
       }

       const accessToken = jwt.sign({id:exisitingUser._id},process.env.JWT_SECRET_KEY,{expiresIn:"1h"})
       const refreshToken = jwt.sign({id:exisitingUser._id},process.env.JWT_SECRET_KEY,{expiresIn:"7d"})


       exisitingUser.isLoggedIn = true
       await exisitingUser.save()


       const existingSession = await Session.findOne({userId:exisitingUser._id})
       if(existingSession){
        await Session.findByIdAndDelete(existingSession._id)
       }
      

       await Session.create({
        userId:exisitingUser._id
       })

       return res.status(200).json({
        success:true,
        message:"Login successful welcome back!",
        user:exisitingUser,
        accessToken,
        refreshToken
       })


    }catch(error){
        return res.status(500).json({
            success:false,
            message:error.message
        })
    }
}



export const logout = async(req,res)=>{

    const userId = req.id;
    try{
       const userId = req.id;
       await Session.deleteMany({userId:userId});
       await User.findByIdAndUpdate(userId,{isLoggedIn:false});
       return res.status(200).json({
        success:true,
        message:"Logout successful"
       })
    }catch(error){
        return res.status(500).json({
            success:false,
            message:error.message
        })
    }

}


export const forgotPassword = async(req,res)=>{

    try{
        const {email} = req.body;
        const user = await User.findOne({email})
        if(!user){
            return res.status(400).json({
                success:false,
                message:"User not found"
            })
        }

        const otp = Math.floor(100000 + Math.random()*900000).toString()
        const otpExpiry =  Date.now() + 10*60*1000
        user.otp = otp
        user.otpExpiry = otpExpiry
        await user.save();
        await sendOtpMail(otp,email)

        return res.status(200).json({
            success:true,
            message:"OTP sent to your email",
            otp:otp

        })
    }catch(error){
        return res.status(500).json({
            success:false,
            message:error.message
        })
    }

}

export const verifyOtp = async(req,res)=>{
    try{

        const {otp} = req.body;
        const email = req.params.email;

        if(!otp){
            return res.status(400).json({
                success:false,
                message:"Please provide otp"
            })
        }

        const user = await User.findOne({email})
        if(!user){
            return res.status(400).json({
                success:false,
                message:"User not found"
            })
        }

        if(!user.otp || !user.otpExpiry){
            return res.status(400).json({
                success:false,
                message:"Otp not generated"
            })
        }

    

        if(user.otpExpiry < new Date()){
            return res.status(400).json({
                success:false,
                message:"Otp expired please generate new otp"
            })
        }

            if(user.otp !== otp){
            return res.status(400).json({
                success:false,
                message:"Invalid otp"
            })
        }


        user.otp = null
        user.otpExpiry = null
        await user.save();
        return res.status(200).json({
            success:true,
            message:"Otp verified successfully"
        })

    }catch(error){
        return res.status(500).json({
            success:false,
            message:error.message
        })
    }
}



export const resetPassword = async(req,res)=>{
    try{
        const {newPassword, confirmPassword} = req.body;
        const email = req.params.email;
        const user = await User.findOne({email})
        if(!user){
            return res.status(400).json({
                success:false,
                message:"User not found"
            })
        }

        if(newPassword !== confirmPassword){
            return res.status(400).json({
                success:false,
                message:"Passwords do not match"
            })
        }

        const hashedPassword = await bcrypt.hash(newPassword,10)
        user.password = hashedPassword
        await user.save();
        return res.status(200).json({
            success:true,
            message:"Password reset successfully"
        })



    }catch(error){
        return res.status(500).json({
            success:false,
            message:error.message
        })
    }




}


export const updateProfile = async (req, res) => {
    try {
        const allowedFields = ["firstName", "lastName", "phoneNo", "address", "city", "zipCode", "profilePicUrl"];
        const updates = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) updates[field] = req.body[field];
        }

        if (!updates.firstName?.trim() || !updates.lastName?.trim()) {
            return res.status(400).json({ success: false, message: "First name and last name are required" });
        }

        const user = await User.findByIdAndUpdate(req.id, updates, { new: true, runValidators: true });
        if (!user) return res.status(404).json({ success: false, message: "User not found" });

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            user: {
                _id: user._id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                role: user.role,
                isVerified: user.isVerified,
                phoneNo: user.phoneNo,
                address: user.address,
                city: user.city,
                zipCode: user.zipCode,
                profilePicUrl: user.profilePicUrl,
            },
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

export const getAllUsers = async(_,res)=>{
    try{

        const users = await User.find()
        return res.status(200).json({
            success:true,
            users
        })

    }catch(error){
        return res.status(500).json({
            success:false,
            message:error.message
        })
    }
}


export const getUserById = async(req,res)=>{
    try{
        const {userId} = req.params;
        const user = await User.findById(userId);
        if(!user){
            return res.status(404).json({
                success:false,
                message:"User not found"
            })
        }
        return res.status(200).json({
            success:true,
            user
        })

    }catch(error){
        return res.status(500).json({
            success:false,
            message:error.message
        })
    }
}


export const updateUser = async(req,res)=>{
    try{
        const userId = req.params.id;
        const loggedInUser = req.user;
        const {firstName, lastName, phoneNo, address, city, zipCode} = req.body;

        if(loggedInUser._id.toString() !== userId && loggedInUser.role !== "admin"){
            return res.status(403).json({
                success:false,
                message:"You are not authorized to update this user"
            })
        }

        let user = await User.findById(userId);
        if(!user){
            return res.status(404).json({
                success:false,
                message:"User not found"
            })
        }

        let profilePicUrl = user.profilePicUrl;
        let profilePicPublicId = user.profilePicPublicId;

        if(req.file){
            let result;
            try {
                result = await new Promise((resolve, reject) => {
                    const stream = cloudinary.uploader.upload_stream({ folder: 'profile_pics', resource_type: 'image' }, (error, uploadResult) => {
                        if (error) reject(error);
                        else resolve(uploadResult);
                    });
                    stream.end(req.file.buffer);
                });
            } catch (uploadError) {
                console.error('Cloudinary profile image upload failed:', {
                    name: uploadError.name,
                    message: uploadError.message,
                    http_code: uploadError.http_code,
                    details: uploadError.error,
                    responseBody: uploadError.response?.body,
                    responseHeaders: uploadError.response?.headers,
                });
                return res.status(502).json({
                    success: false,
                    message: `Profile image upload failed: ${uploadError.message}`,
                });
            }

            if(profilePicPublicId) await cloudinary.uploader.destroy(profilePicPublicId);
            profilePicUrl = result.secure_url;
            profilePicPublicId = result.public_id;
        }

        if(firstName !== undefined) user.firstName = firstName;
        if(lastName !== undefined) user.lastName = lastName;
        if(phoneNo !== undefined) user.phoneNo = phoneNo;
        if(address !== undefined) user.address = address;
        if(city !== undefined) user.city = city;
        if(zipCode !== undefined) user.zipCode = zipCode;
        user.profilePicUrl = profilePicUrl;
        user.profilePicPublicId = profilePicPublicId;

        const updatedUser = await user.save();
        return res.status(200).json({
            success:true,
            message:"Profile updated successfully",
            user: {
                _id: updatedUser._id,
                firstName: updatedUser.firstName,
                lastName: updatedUser.lastName,
                email: updatedUser.email,
                phoneNo: updatedUser.phoneNo,
                address: updatedUser.address,
                city: updatedUser.city,
                zipCode: updatedUser.zipCode,
                profilePicUrl: updatedUser.profilePicUrl,
                role: updatedUser.role,
                isVerified: updatedUser.isVerified,
            }
        })

    }catch(e){
        console.error('updateUser failed:', e);
        return res.status(500).json({
            success:false,
            message:e.message
        })
    }
}

