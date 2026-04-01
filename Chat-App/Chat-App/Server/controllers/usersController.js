const User=require("../model/userModel")
const bcrypt=require("bcrypt")
const mongoose = require("mongoose")
module.exports.login=async (req,res,next)=>{
    try{
        const {username,password}=req.body;
        const usernameCheck=await User.findOne({username});
        if(!usernameCheck){
            return res.json({msg:"User is not registered",status:false})
        }
        const passwordCheck=await bcrypt.compare(password,usernameCheck.password)
        if(!passwordCheck){
            return res.json({msg:"password and username is incorrect",status:false});
        }
        delete usernameCheck.password;
        return res.json({status:true,usernameCheck})
    }catch(e){
        next(e);
    }
    }
module.exports.register=async (req,res,next)=>{
try{
    const {username,email,password}=req.body;
    const usernameCheck=await User.findOne({username})
    if(usernameCheck){
        return res.json({msg:"username is already registered",status:false})
    }
    const emailCheck=await User.findOne({email});
    if(emailCheck){
        return res.json({msg:"email is already registered",status:false});
    }
    const hashpassword=await bcrypt.hash(password,10);
    const user=await User.create({
        username,
        email,
        password:hashpassword
    })
    delete user.password;
    return res.json({status:true,user})
}catch(e){
next(e);
}
}
module.exports.setAvatar=async(req,res,next)=>{
    try{

        const user_id=req.params.id;
        const avatarImage=req.body.image;
        const userData=await User.findByIdAndUpdate(user_id,{
            isAvatarImageSet:true,
            avatarImage
        })
        return res.json({isSet:userData.isAvatarImageSet,image:userData.avatarImage})
    }catch(err){
        next(err);
    }
}
module.exports.getAllData=async(req,res,next)=>{
    try{
        console.log(req.params.id)
        const users=await User.find().select("email username avatarImage _id");
        const filteredData = users.filter(u=>u._id.toString() !== req.params.id);
        console.log(filteredData);
        return res.json(filteredData)

    }catch(err){
        next(err);
    }
}
