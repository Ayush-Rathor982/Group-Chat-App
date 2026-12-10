require("dotenv").config();
const { Server } = require("socket.io");
const socketAuth = require('./middleware')
const personalChatHandler = require('./handlers/personalChat');

const GroupMember = require("../models/groups/GroupMember");
const GroupMessage = require("../models/groups/GroupMessage");
const ChatGroup = require("../models/groups/ChatGroup");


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







        // ========================================
        // JOIN GROUP
        // ========================================

        socket.on("join_group", async ({ groupId } = {}, callback) => {
            try {
                groupId = Number(groupId);

                if (!Number.isInteger(groupId) || groupId <= 0) {
                    return callback?.({
                        success: false,
                        message: "Invalid group ID"
                    });
                }

                // Verify that this user is a group member
                const membership = await GroupMember.findOne({
                    where: {
                        groupId,
                        userId: socket.userId
                    }
                });

                if (!membership) {
                    return callback?.({
                        success: false,
                        message: "You are not a member of this group"
                    });
                }

                socket.join(`group_${groupId}`);

                callback?.({
                    success: true,
                    message: "Joined group successfully"
                });

            } catch (error) {
                console.error("Join group error:", error);

                callback?.({
                    success: false,
                    message: "Unable to join group"
                });
            }
        });


        // ========================================
        // SEND GROUP MESSAGE
        // ========================================

        socket.on("send_group_message", async (data, callback) => {
            try {
                const groupId = Number(data?.groupId);
                const message = data?.message;

                if (
                    !Number.isInteger(groupId) ||
                    groupId <= 0 ||
                    typeof message !== "string" ||
                    !message.trim()
                ) {
                    return callback?.({
                        success: false,
                        message: "Valid group ID and message are required"
                    });
                }

                // Verify membership for every message
                const membership = await GroupMember.findOne({
                    where: {
                        groupId,
                        userId: socket.userId
                    }
                });

                if (!membership) {
                    return callback?.({
                        success: false,
                        message: "You are not a member of this group"
                    });
                }

                const group = await ChatGroup.findByPk(groupId);

                if (!group) {
                    return callback?.({
                        success: false,
                        message: "Group not found"
                    });
                }

                // Persist message
                const savedMessage = await GroupMessage.create({
                    groupId,
                    senderId: socket.userId,
                    message: message.trim()
                });

                const messageData = savedMessage.toJSON();

                // Broadcast only to this group's members
                io.to(`group_${groupId}`).emit(
                    "new_group_message",
                    messageData
                );

                callback?.({
                    success: true,
                    message: "Group message sent successfully",
                    data: messageData
                });

            } catch (error) {
                console.error("Group message error:", error);

                callback?.({
                    success: false,
                    message: "Unable to send group message"
                });
            }
        });











        // Handle disconnect
        socket.on("disconnect", (reason) => {
            console.log(`User ${senderId} disconnected:`, reason);
        });

    });

return io;
}