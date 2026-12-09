require("dotenv").config();
const { Server } = require("socket.io");
const socketAuth = require('./middleware')
const personalChatHandler = require('./handlers/personalChat');


module.exports = (server) => {
    const io = new Server(server,{
        cors:{
            origin: process.env.NODE_ENV === "production" ? false : ["http://localhost:3000","http://localhost:5500"]
        }
    });
    
    // Authenticate socket using JWT
    socketAuth(io);


    io.on("connection", (socket) => {

        const senderId = socket.userId;

        // Join user's private room
        socket.join(String(senderId));

        console.log(`User ${senderId} connected`);
        console.log("Socket ID:", socket.id);


        // ========================================
        // SEND MESSAGE THROUGH SOCKET
        // ========================================

        personalChatHandler(io, socket, senderId);

        // Handle disconnect
        socket.on("disconnect", (reason) => {
            console.log(`User ${senderId} disconnected:`, reason);
        });

    });
}