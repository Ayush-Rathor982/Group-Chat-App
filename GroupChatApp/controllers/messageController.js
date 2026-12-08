
const ChatMessage = require("../models/chatMessage");
const Users = require("../models/Users");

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

        if (!Number.isInteger(receiverId) || receiverId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid receiver ID"
            });
        }

        const conversation = await ChatMessage.findAll({
            where: {
                [require("sequelize").Op.or]: [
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
            data: conversation
        });

    } catch (error) {
        console.error("Fetch messages error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

module.exports = {
    sendMessage,
    getMessages
};

