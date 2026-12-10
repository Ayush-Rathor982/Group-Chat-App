
const Users = require("./Users");
const ChatMessage = require("./chatMessage");
const ChatGroup = require("./groups/ChatGroup");
const GroupMember = require("./groups/GroupMember");
const GroupMessage = require("./groups/GroupMessage");

// Sender relationship
Users.hasMany(ChatMessage, {
    foreignKey: "senderId",
    as: "sentMessages"
});

ChatMessage.belongsTo(Users, {
    foreignKey: "senderId",
    as: "sender"
});

// Receiver relationship
Users.hasMany(ChatMessage, {
    foreignKey: "receiverId",
    as: "receivedMessages"
});

ChatMessage.belongsTo(Users, {
    foreignKey: "receiverId",
    as: "receiver"
});


ChatGroup.hasMany(GroupMember, { foreignKey: "groupId" });
GroupMember.belongsTo(ChatGroup, { foreignKey: "groupId" });

Users.hasMany(GroupMember, { foreignKey: "userId" });
GroupMember.belongsTo(Users, { foreignKey: "userId" });

ChatGroup.hasMany(GroupMessage, { foreignKey: "groupId" });
GroupMessage.belongsTo(ChatGroup, { foreignKey: "groupId" });

Users.hasMany(GroupMessage, { foreignKey: "senderId" });
GroupMessage.belongsTo(Users, { foreignKey: "senderId" });


module.exports = {
    Users,
    ChatMessage,
    ChatGroup,
    GroupMember,
    GroupMessage
}

