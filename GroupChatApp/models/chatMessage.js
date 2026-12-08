
const Sequelize = require("sequelize");
const sequelize = require("../utils/db-connection");

const ChatMessage = sequelize.define("ChatMessage", {
    id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },

    senderId: {
        type: Sequelize.INTEGER,
        allowNull: false
    },

    receiverId: {
        type: Sequelize.INTEGER,
        allowNull: false
    },

    message: {
        type: Sequelize.TEXT,
        allowNull: false
    }
});

module.exports = ChatMessage;
