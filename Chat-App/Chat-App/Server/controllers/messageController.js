const messageModel = require("../model/messageModel");

module.exports.addMsg=async (req,res,next)=>{
try{
const {from,to,message}=req.body;
const data=await messageModel.create({
    message:{text:message},
    users:[from,to],
    sender:from,
})
if(data) return res.json({msg:"Successfully added data"});
return res.json({msg:"Failed to add data"});
}catch(ex){
    next(ex);
}


};
module.exports.getAllMsg=async(req,res,next)=>{
    try{
const {from,to}=req.body;
const messages=await messageModel.find({
    users:{
        $all:[from,to],
    }
}).sort({updatedAt:1})
const projectMessage=messages.map((msg)=>{
    return{
        fromSelf:msg.sender.toString()===from,
        message:msg.message.text,
    }})
res.json(projectMessage)
    }catch(ex){
        next(ex);
    }
};