const express=require("express");
const cors=require("cors");
const mongoose=require("mongoose");
const app=express();
const userRoutes=require('./routes/userRoutes')
const messageRoute=require('./routes/messageRoute')
const socket=require("socket.io")
require("dotenv").config();
require("dotenv").config();
app.use(cors());
app.use(express.json());
app.use("/api/auth",userRoutes);
app.use('/api/messages',messageRoute)
mongoose.connect(process.env.MONGO_URL).then(()=>{console.log("DB is connected successfully")})
const server=app.listen(process.env.PORT,()=>{
    console.log("server is running on PORT 5000");
})
const io = require("socket.io")(server, {
    cors: {
        origin: ["http://localhost:3000", "http://localhost:3001"],
        credentials: true,
    },
});

global.onlineUsers = new Map();

io.on("connection", (socket) => {
    console.log("A user connected:", socket.id);
    global.chatSocket = socket;
    socket.on("add-user", (userId) => {
        onlineUsers.set(userId, socket.id);
        console.log("Online Users:", onlineUsers);
    });


    socket.on("send-msg", (data) => {
        const sendUserSocket = onlineUsers.get(data.to);
        if (sendUserSocket) {
            socket.to(sendUserSocket).emit("msg-receive", {
                message: data.message,
                from: data.from,
                messageId: data.messageId, 
            });
        }
    });

    socket.on("message-seen", (data) => {
        const senderSocket = onlineUsers.get(data.from);
        if (senderSocket) {
            socket.to(senderSocket).emit("msg-seen", {
                messageId: data.messageId,
                to: data.to,
            });
        }
    });

    socket.on("disconnect", () => {
        for (let [userId, id] of onlineUsers.entries()) {
            if (id === socket.id) {
                onlineUsers.delete(userId);
                console.log(`User ${userId} disconnected`);
                break;
            }
        }
    });
    socket.on("check-online",(userId,callback)=>{
        const isOnline = onlineUsers.has(userId)
        callback(isOnline);
    });
    socket.on("typing", ({ to, from }) => {
    const receiverSocket = onlineUsers.get(to);
    if (receiverSocket) {
        socket.to(receiverSocket).emit("typing", { from });
    }
    });

socket.on("stop-typing", ({ to, from }) => {
    const receiverSocket = onlineUsers.get(to);
    if (receiverSocket) {
        socket.to(receiverSocket).emit("stop-typing", { from });
    }
    });
});
