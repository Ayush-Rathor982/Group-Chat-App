const Users = require("../../models/Users");
const ChatMessage = require("../../models/chatMessage");

module.exports = (io, socket, senderId) =>{
    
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
                message: message.trim(),
                messageType: "text"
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
}