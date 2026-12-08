
const Users = require("./Users");
const ChatMessage = require("./chatMessage");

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


module.exports = {
    Users,
    ChatMessage
}
