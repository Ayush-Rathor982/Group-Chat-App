const {
    PutObjectCommand,
    GetObjectCommand
} = require("@aws-sdk/client-s3");

const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");

const { randomUUID } = require("crypto");
const path = require("path");

const s3 = require("../utils/s3");

const Users = require("../models/Users");
const ChatMessage = require("../models/chatMessage");

const ChatGroup = require("../models/groups/ChatGroup");
const GroupMember = require("../models/groups/GroupMember");
const GroupMessage = require("../models/groups/GroupMessage");


// ========================================
// UPLOAD MEDIA
// ========================================

exports.uploadMedia = async (req, res) => {

    try {

        const senderId = Number(req.user.userId);

        const { chatType, receiverId, groupId, caption = "" } = req.body;

        const file = req.file;

        // Validate file
        if (!file) {
            return res.status(400).json({
                success: false,
                message: "Please select a file"
            });
        }

        // Validate supported file types
        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/gif",
            "image/webp",
            "video/mp4",
            "application/pdf",
            "text/plain"
        ];

        if (!allowedTypes.includes(file.mimetype)) {
            return res.status(400).json({
                success: false,
                message: "Unsupported file type"
            });
        }

        let messageType = "document";

        if (file.mimetype.startsWith("image/")) {
            messageType = "image";
        } else if (file.mimetype.startsWith("video/")) {
            messageType = "video";
        }

        // Validate chat destination
        if (!["private", "group"].includes(chatType)) {
            return res.status(400).json({
                success: false,
                message: "Invalid chat type"
            });
        }

        let savedMessage;
        let destinationRooms = [];

        // ========================================
        // PRIVATE CHAT VALIDATION
        // ========================================

        if (chatType === "private") {

            const receiver = Number(receiverId);

            if (!Number.isInteger(receiver) || receiver <= 0) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid receiver ID"
                });
            }

            const user = await Users.findByPk(receiver);

            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: "Receiver not found"
                });
            }

            destinationRooms = [
                String(senderId),
                String(receiver)
            ];

        }

        // ========================================
        // GROUP CHAT VALIDATION
        // ========================================

        if (chatType === "group") {

            const group = Number(groupId);

            if (!Number.isInteger(group) || group <= 0) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid group ID"
                });
            }

            const membership = await GroupMember.findOne({
                where: {
                    groupId: group,
                    userId: senderId
                }
            });

            if (!membership) {
                return res.status(403).json({
                    success: false,
                    message: "You are not a member of this group"
                });
            }

            destinationRooms = [
                `group_${group}`
            ];

        }

        // ========================================
        // UPLOAD FILE TO S3
        // ========================================

        const extension = path.extname(file.originalname);

        const fileName = `${randomUUID()}${extension}`;

        const key = `chat-media/${fileName}`;

        await s3.send(new PutObjectCommand({

            Bucket: process.env.AWS_BUCKET_NAME,

            Key: key,

            Body: file.buffer,

            ContentType: file.mimetype,

            ContentDisposition: "inline"

        }));

        console.log(`File uploaded to S3 with key: ${key}`);

        // ========================================
        // SAVE MESSAGE IN DATABASE
        // ========================================

        // const messageData = {

        //     senderId,

        //     message: caption,

        //     messageType,

        //     mediaKey: key,

        //     originalName: file.originalname,

        //     mimeType: file.mimetype

        // };

        // if (chatType === "private") {

        //     savedMessage = await ChatMessage.create({

        //         ...messageData,

        //         receiverId: Number(receiverId)

        //     });

        // } else {

        //     savedMessage = await GroupMessage.create({

        //         ...messageData,

        //         groupId: Number(groupId)

        //     });

        // }

        // ========================================
        // GENERATE TEMPORARY MEDIA URL
        // ========================================

        // const mediaUrl = await getSignedUrl(
        //     s3,
        //     new GetObjectCommand({
        //         Bucket: process.env.AWS_BUCKET_NAME,
        //         Key: key
        //     }),
        //     {
        //         expiresIn: 3600
        //     }
        // );

        // ========================================
        // SOCKET.IO BROADCAST
        // ========================================

        // const io = req.app.get("io");

        // const payload = {

        //     id: savedMessage.id,

        //     senderId,

        //     receiverId: chatType === "private"
        //         ? Number(receiverId)
        //         : null,

        //     groupId: chatType === "group"
        //         ? Number(groupId)
        //         : null,

        //     message: caption,

        //     messageType,

        //     mediaKey: key,

        //     mediaUrl,

        //     originalName: file.originalname,

        //     mimeType: file.mimetype,

        //     createdAt: savedMessage.createdAt

        // };

        // if (chatType === "private") {

        //     io.to(String(senderId))
        //         .to(String(receiverId))
        //         .emit("new_message", payload);

        // } else {

        //     io.to(`group_${groupId}`)
        //         .emit("new_group_message", payload);

        // }

        return res.status(201).json({

            success: true,

            message: "Media uploaded successfully",

            data: payload

        });

    } catch (error) {

        console.error("Media upload error:", error);

        return res.status(500).json({

            success: false,

            message: "Unable to upload media"

        });

    }

};