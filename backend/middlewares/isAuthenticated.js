import jwt from 'jsonwebtoken';
import User from '../models/UserModel.js';


export const isAuthenticated = async (req, res, next)=>{
    try{
    const authHeader = req.headers.authorization;
    if(!authHeader || !authHeader.startsWith("Bearer ")){
        return res.status(401).json({message:"Unauthorized"});
    }

    const token = authHeader.split(" ")[1];
    let decoded;

    try{
        decoded = jwt.verify(token, process.env.JWT_SECRET_KEY)
    } catch(error){
        if(error.name === "TokenExpiredError"){
            return res.status(401).json({message:"Token expired"});
        }
        return res.status(401).json({message:" access toke is missing  or Invalid token"});
     
    }

    const user = await User.findById(decoded.id);
    if(!user){
        return res.status(401).json({message:"User not found"});
    }
    req.user = user;
    req.id = user._id;
    next(); 
    } catch(error){
        return res.status(401).json({message:"Invalid token"});
    }

}


export const isAdmin = async(req,res,next)=>{
    if(req.user && req.user.role === 'admin'){
           next()

    }
    else{
        return res.status(403).json({
            message:"Access denied: admins only"
        })
    }
     
}