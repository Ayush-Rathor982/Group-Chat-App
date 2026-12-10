
// const ChatGroup = require("../models/groups/ChatGroup");
// const GroupMember = require("../models/groups/GroupMember");
// const GroupMessage = require("../models/groups/GroupMessage");
// const Users = require("../models/Users");

// // Create a group
// exports.createGroup = async (req, res) => {
//     try {
//         const userId = Number(req.user.userId);
//         const { name, memberIds = [] } = req.body;

//         if (!name || !name.trim() || !Array.isArray(memberIds)) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Group name and valid members are required"
//             });
//         }

//         const ids = [...new Set([
//             userId,
//             ...memberIds.map(Number)
//         ])];

//         if (ids.some(id => !Number.isInteger(id) || id <= 0)) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Invalid member ID"
//             });
//         }

//         const users = await Users.findAll({
//             where: { id: ids }
//         });

//         if (users.length !== ids.length) {
//             return res.status(400).json({
//                 success: false,
//                 message: "One or more users do not exist"
//             });
//         }

//         const group = await ChatGroup.create({
//             name: name.trim(),
//             createdBy: userId
//         });

//         await GroupMember.bulkCreate(
//             ids.map(id => ({
//                 groupId: group.id,
//                 userId: id,
//                 role: id === userId ? "admin" : "member"
//             }))
//         );

//         return res.status(201).json({
//             success: true,
//             message: "Group created successfully",
//             data: group
//         });

//     } catch (error) {
//         console.error("Create group error:", error);
//         return res.status(500).json({
//             success: false,
//             message: "Unable to create group"
//         });
//     }
// };


// // Get groups belonging to logged-in user
// exports.getMyGroups = async (req, res) => {
//     try {
//         const userId = Number(req.user.userId);

//         const memberships = await GroupMember.findAll({
//             where: { userId },
//             include: [{
//                 model: ChatGroup
//             }]
//         });

//         return res.status(200).json({
//             success: true,
//             data: memberships
//         });

//     } catch (error) {
//         console.error("Get groups error:", error);
//         return res.status(500).json({
//             success: false,
//             message: "Unable to fetch groups"
//         });
//     }
// };


// // Add a member (only group admin)
// exports.addMember = async (req, res) => {
//     try {
//         const userId = Number(req.user.userId);
//         const groupId = Number(req.params.groupId);
//         const newUserId = Number(req.body.userId);

//         if (
//             !Number.isInteger(groupId) || groupId <= 0 ||
//             !Number.isInteger(newUserId) || newUserId <= 0
//         ) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Invalid group or user ID"
//             });
//         }

//         const admin = await GroupMember.findOne({
//             where: {
//                 groupId,
//                 userId,
//                 role: "admin"
//             }
//         });

//         if (!admin) {
//             return res.status(403).json({
//                 success: false,
//                 message: "Only group admins can add members"
//             });
//         }

//         const user = await Users.findByPk(newUserId);

//         if (!user) {
//             return res.status(404).json({
//                 success: false,
//                 message: "User not found"
//             });
//         }

//         const [membership, created] = await GroupMember.findOrCreate({
//             where: { groupId, userId: newUserId },
//             defaults: {
//                 groupId,
//                 userId: newUserId,
//                 role: "member"
//             }
//         });

//         if (!created) {
//             return res.status(409).json({
//                 success: false,
//                 message: "User is already a group member"
//             });
//         }

//         return res.status(201).json({
//             success: true,
//             message: "Member added successfully",
//             data: membership
//         });

//     } catch (error) {
//         console.error("Add member error:", error);
//         return res.status(500).json({
//             success: false,
//             message: "Unable to add member"
//         });
//     }
// };




// // ========================================
// // GET GROUP MESSAGES
// // ========================================

// exports.getGroupMessages = async (req, res) => {

//     try {

//         const userId = Number(req.user.userId);
//         const groupId = Number(req.params.groupId);

//         // Validate group ID
//         if (!Number.isInteger(groupId) || groupId <= 0) {

//             return res.status(400).json({
//                 success: false,
//                 message: "Invalid group ID"
//             });

//         }

//         // Check whether user belongs to this group
//         const membership = await GroupMember.findOne({
//             where: {
//                 groupId: groupId,
//                 userId: userId
//             }
//         });

//         if (!membership) {

//             return res.status(403).json({
//                 success: false,
//                 message: "You are not a member of this group"
//             });

//         }

//         // Fetch messages from GroupMessage table
//         const groupMessages = await GroupMessage.findAll({

//             where: {
//                 groupId: groupId
//             },

//             include: [
//                 {
//                     model: Users,
//                     attributes: ["id", "name"]
//                 }
//             ],

//             order: [
//                 ["createdAt", "ASC"]
//             ]

//         });

//         return res.status(200).json({

//             success: true,

//             message: "Group messages fetched successfully",

//             data: groupMessages

//         });

//     } catch (error) {

//         console.error("Get group messages error:", error);

//         return res.status(500).json({

//             success: false,

//             message: "Unable to fetch group messages"

//         });

//     }

// };






const ChatGroup = require("../models/groups/ChatGroup");
const GroupMember = require("../models/groups/GroupMember");
const GroupMessage = require("../models/groups/GroupMessage");
const Users = require("../models/Users");

const { GetObjectCommand } = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");

const s3 = require("../utils/s3");


// ========================================
// CREATE GROUP
// ========================================

exports.createGroup = async (req, res) => {
    try {
        const userId = Number(req.user.userId);
        const { name, memberIds = [] } = req.body;

        if (
            typeof name !== "string" ||
            !name.trim() ||
            !Array.isArray(memberIds)
        ) {
            return res.status(400).json({
                success: false,
                message: "Group name and valid members are required"
            });
        }

        const ids = [...new Set([
            userId,
            ...memberIds.map(Number)
        ])];

        if (ids.some(id => !Number.isInteger(id) || id <= 0)) {
            return res.status(400).json({
                success: false,
                message: "Invalid member ID"
            });
        }

        const users = await Users.findAll({
            where: { id: ids }
        });

        if (users.length !== ids.length) {
            return res.status(400).json({
                success: false,
                message: "One or more users do not exist"
            });
        }

        const group = await ChatGroup.create({
            name: name.trim(),
            createdBy: userId
        });

        await GroupMember.bulkCreate(
            ids.map(id => ({
                groupId: group.id,
                userId: id,
                role: id === userId ? "admin" : "member"
            }))
        );

        return res.status(201).json({
            success: true,
            message: "Group created successfully",
            data: group
        });

    } catch (error) {
        console.error("Create group error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to create group"
        });
    }
};


// ========================================
// GET MY GROUPS
// ========================================

exports.getMyGroups = async (req, res) => {
    try {
        const userId = Number(req.user.userId);

        const memberships = await GroupMember.findAll({
            where: { userId },
            include: [{
                model: ChatGroup
            }]
        });

        return res.status(200).json({
            success: true,
            data: memberships
        });

    } catch (error) {
        console.error("Get groups error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch groups"
        });
    }
};


// ========================================
// ADD GROUP MEMBER
// ========================================

exports.addMember = async (req, res) => {
    try {
        const userId = Number(req.user.userId);
        const groupId = Number(req.params.groupId);
        const newUserId = Number(req.body.userId);

        if (
            !Number.isInteger(groupId) || groupId <= 0 ||
            !Number.isInteger(newUserId) || newUserId <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid group or user ID"
            });
        }

        const admin = await GroupMember.findOne({
            where: {
                groupId,
                userId,
                role: "admin"
            }
        });

        if (!admin) {
            return res.status(403).json({
                success: false,
                message: "Only group admins can add members"
            });
        }

        const user = await Users.findByPk(newUserId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const [membership, created] = await GroupMember.findOrCreate({
            where: {
                groupId,
                userId: newUserId
            },
            defaults: {
                groupId,
                userId: newUserId,
                role: "member"
            }
        });

        if (!created) {
            return res.status(409).json({
                success: false,
                message: "User is already a group member"
            });
        }

        return res.status(201).json({
            success: true,
            message: "Member added successfully",
            data: membership
        });

    } catch (error) {
        console.error("Add member error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to add member"
        });
    }
};


// ========================================
// GET GROUP MESSAGES
// ========================================

exports.getGroupMessages = async (req, res) => {
    try {
        const userId = Number(req.user.userId);
        const groupId = Number(req.params.groupId);

        if (!Number.isInteger(groupId) || groupId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid group ID"
            });
        }

        // Verify group membership
        const membership = await GroupMember.findOne({
            where: {
                groupId,
                userId
            }
        });

        if (!membership) {
            return res.status(403).json({
                success: false,
                message: "You are not a member of this group"
            });
        }

        // Fetch messages
        const groupMessages = await GroupMessage.findAll({
            where: {
                groupId
            },
            include: [{
                model: Users,
                attributes: ["id", "name"]
            }],
            order: [
                ["createdAt", "ASC"]
            ]
        });

        // Generate fresh S3 URLs for media messages
        const formattedMessages = await Promise.all(
            groupMessages.map(async (msg) => {
                const messageData = msg.toJSON();

                if (messageData.mediaKey) {
                    const command = new GetObjectCommand({
                        Bucket: process.env.AWS_BUCKET_NAME,
                        Key: messageData.mediaKey
                    });

                    messageData.mediaUrl = await getSignedUrl(
                        s3,
                        command,
                        {
                            expiresIn: 3600
                        }
                    );
                }

                return messageData;
            })
        );

        return res.status(200).json({
            success: true,
            message: "Group messages fetched successfully",
            data: formattedMessages
        });

    } catch (error) {
        console.error("Get group messages error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch group messages"
        });
    }
};
