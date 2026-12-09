require("dotenv").config();

const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");

const Users = require("../models/Users");
const ChatMessage = require("../models/chatMessage");

let io;

const initializeSocket = (server) => {

    io = new Server(server,{
        cors:{
            origin: process.env.NODE_ENV === "production" ? false : ["http://localhost:3000","http://localhost:5500"]
        }
    });

    // Authenticate socket using JWT
    io.use((socket, next) => {
        try {
            const token = socket.handshake.auth.token;

            if (!token) {
                return next(new Error("Authentication token required"));
            }

            const decoded = jwt.verify(
                token,
                process.env.mySecretKey
            );

            const userId = Number(decoded.userId);

            if (!Number.isInteger(userId) || userId <= 0) {
                return next(new Error("Invalid user ID"));
            }

            socket.userId = userId;

            next();

        } catch (error) {
            console.error("Socket authentication error:", error.message);
            next(new Error("Invalid or expired token"));
        }
    });


    // Handle new connections
    io.on("connection", (socket) => {

        const senderId = socket.userId;

        // Join user's private room
        socket.join(String(senderId));

        console.log(`User ${senderId} connected`);
        console.log("Socket ID:", socket.id);


        // ========================================
        // SEND MESSAGE THROUGH SOCKET
        // ========================================

        socket.on("send_message", async (data, callback) => {

            try {

                const receiverId = Number(data?.receiverId);
                const message = data?.message;

                // Validate message
                if (
                    !Number.isInteger(receiverId) ||
                    receiverId <= 0 ||
                    typeof message !== "string" ||
                    !message.trim()
                ) {
                    return callback?.({
                        success: false,
                        message: "Valid receiver ID and message are required"
                    });
                }

                if (receiverId === senderId) {
                    return callback?.({
                        success: false,
                        message: "You cannot message yourself"
                    });
                }

                // Check receiver
                const receiver = await Users.findByPk(receiverId);

                if (!receiver) {
                    return callback?.({
                        success: false,
                        message: "Receiver not found"
                    });
                }

                // Save message in database
                const savedMessage = await ChatMessage.create({
                    senderId: senderId,
                    receiverId: receiverId,
                    message: message.trim()
                });

                const messageData = savedMessage.toJSON();

                // Send to receiver's connected devices
                io.to(String(receiverId)).emit(
                    "new_message",
                    messageData
                );

                // Send to sender's connected devices
                io.to(String(senderId)).emit(
                    "new_message",
                    messageData
                );

                // Acknowledge successful database save
                callback?.({
                    success: true,
                    message: "Message sent successfully",
                    data: messageData
                });

            } catch (error) {

                console.error("Socket send message error:", error);

                callback?.({
                    success: false,
                    message: "Unable to send message"
                });
            }
        });


        // Handle disconnect
        socket.on("disconnect", (reason) => {
            console.log(`User ${senderId} disconnected:`, reason);
        });

    });

    return io;
};


const getIO = () => {
    if (!io) {
        throw new Error("Socket.IO is not initialized");
    }

    return io;
};


module.exports = {
    initializeSocket,
    getIO
};





