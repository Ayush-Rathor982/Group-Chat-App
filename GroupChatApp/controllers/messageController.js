
const ChatMessage = require("../models/chatMessage");
const Users = require("../models/Users");
const { Op } = require("sequelize");
// const { sendToUser } = require("../utils/websocket");
const { getIO } = require("../utils/socket");



const sendMessage = async (req, res) => {
    try {
        const senderId = req.user.userId;

        const { receiverId, message } = req.body;

        if (!receiverId || !message || !message.trim()) {
            return res.status(400).json({
                success: false,
                message: "Receiver ID and message are required"
            });
        }

        if (Number(receiverId) === Number(senderId)) {
            return res.status(400).json({
                success: false,
                message: "You cannot send a message to yourself"
            });
        }

        const receiver = await Users.findByPk(receiverId);

        if (!receiver) {
            return res.status(404).json({
                success: false,
                message: "Receiver not found"
            });
        }

        const savedMessage = await ChatMessage.create({
            senderId,
            receiverId,
            message: message.trim()
        });


        // // Prepare message data
        // const messageData = savedMessage.toJSON();

        // // Notify sender
        // sendToUser(senderId, {
        //     type: "new_message",
        //     data: messageData
        // });

        // // Notify receiver
        // sendToUser(receiverId, {
        //     type: "new_message",
        //     data: messageData
        // });

        const messageData = savedMessage.toJSON();

        // Get Socket.IO instance
        const io = getIO();

        // Notify receiver
        io.to(String(receiverId)).emit(
            "new_message",
            messageData
        );

        // Notify sender (including other open tabs/devices)
        io.to(String(senderId)).emit(
            "new_message",
            messageData
        );

        return res.status(201).json({
            success: true,
            message: "Message sent successfully",
            data: savedMessage
        });

    } catch (error) {
        console.error("Send message error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};





const getMessages = async (req, res) => {
    try {
        const senderId = req.user.userId;
        const receiverId = Number(req.params.receiverId);

        const messages = await ChatMessage.findAll({
            where: {
                [Op.or]: [
                    {
                        senderId: senderId,
                        receiverId: receiverId
                    },
                    {
                        senderId: receiverId,
                        receiverId: senderId
                    }
                ]
            },
            order: [["createdAt", "ASC"]]
        });

        return res.status(200).json({
            success: true,
            data: messages
        });

    } catch (error) {
        console.error("Get messages error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch messages"
        });
    }
};

module.exports = {
    sendMessage,
    getMessages
};

