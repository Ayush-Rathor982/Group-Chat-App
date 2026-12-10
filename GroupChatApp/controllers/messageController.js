
// const ChatMessage = require("../models/chatMessage");
// const Users = require("../models/Users");
// const { Op } = require("sequelize");



// const sendMessage = async (req, res) => {
//     try {
//         const senderId = req.user.userId;

//         const { receiverId, message } = req.body;

//         if (!receiverId || !message || !message.trim()) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Receiver ID and message are required"
//             });
//         }

//         if (Number(receiverId) === Number(senderId)) {
//             return res.status(400).json({
//                 success: false,
//                 message: "You cannot send a message to yourself"
//             });
//         }

//         const receiver = await Users.findByPk(receiverId);

//         if (!receiver) {
//             return res.status(404).json({
//                 success: false,
//                 message: "Receiver not found"
//             });
//         }

//         const savedMessage = await ChatMessage.create({
//             senderId,
//             receiverId,
//             message: message.trim()
//         });


//         return res.status(201).json({
//             success: true,
//             message: "Message sent successfully",
//             data: savedMessage
//         });

//     } catch (error) {
//         console.error("Send message error:", error);

//         return res.status(500).json({
//             success: false,
//             message: "Internal server error"
//         });
//     }
// };





// const getMessages = async (req, res) => {
//     try {
//         const senderId = req.user.userId;
//         const receiverId = Number(req.params.receiverId);

//         const messages = await ChatMessage.findAll({
//             where: {
//                 [Op.or]: [
//                     {
//                         senderId: senderId,
//                         receiverId: receiverId
//                     },
//                     {
//                         senderId: receiverId,
//                         receiverId: senderId
//                     }
//                 ]
//             },
//             order: [["createdAt", "ASC"]]
//         });

//         return res.status(200).json({
//             success: true,
//             data: messages
//         });

//     } catch (error) {
//         console.error("Get messages error:", error);

//         return res.status(500).json({
//             success: false,
//             message: "Unable to fetch messages"
//         });
//     }
// };



// module.exports = {
//     sendMessage,
//     getMessages,
// };









const ChatMessage = require("../models/chatMessage");
const Users = require("../models/Users");
const { Op } = require("sequelize");

const { GetObjectCommand } = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");

const s3 = require("../utils/s3");

// Send a text message
const sendMessage = async (req, res) => {
    try {
        const senderId = req.user.userId;

        const { receiverId, message } = req.body;

        if (!receiverId || typeof message !== "string" || !message.trim()) {
            return res.status(400).json({
                success: false,
                message: "Receiver ID and message are required"
            });
        }

        if (!Number.isInteger(Number(receiverId)) || Number(receiverId) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid receiver ID"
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
            message: message.trim(),
            messageType: "text"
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


// Get private conversation messages
const getMessages = async (req, res) => {
    try {
        const senderId = Number(req.user.userId);
        const receiverId = Number(req.params.receiverId);

        if (!Number.isInteger(receiverId) || receiverId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid receiver ID"
            });
        }

        const messages = await ChatMessage.findAll({
            where: {
                [Op.or]: [
                    {
                        senderId,
                        receiverId
                    },
                    {
                        senderId: receiverId,
                        receiverId: senderId
                    }
                ]
            },
            order: [["createdAt", "ASC"]]
        });

        // Generate fresh S3 URLs for media messages
        const formattedMessages = await Promise.all(
            messages.map(async (msg) => {

                const messageData = msg.toJSON();

                if (messageData.mediaKey) {
                    const command = new GetObjectCommand({
                        Bucket: process.env.AWS_BUCKET_NAME,
                        Key: messageData.mediaKey
                    });

                    messageData.mediaUrl = await getSignedUrl(
                        s3,
                        command,
                        { expiresIn: 3600 }
                    );
                }

                return messageData;
            })
        );

        return res.status(200).json({
            success: true,
            data: formattedMessages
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
