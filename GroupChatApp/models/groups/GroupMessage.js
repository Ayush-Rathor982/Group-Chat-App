const { DataTypes } = require("sequelize");
const sequelize = require("../../utils/db-connection");

const GroupMessage = sequelize.define("GroupMessage", {

    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },

    groupId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },

    senderId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },

    message: {
        type: DataTypes.TEXT,
        allowNull: true
    },

    messageType: {
        type: DataTypes.ENUM(
            "text",
            "image",
            "video",
            "document"
        ),
        allowNull: false,
        defaultValue: "text"
    },

    mediaKey: {
        type: DataTypes.STRING,
        allowNull: true
    },

    originalName: {
        type: DataTypes.STRING,
        allowNull: true
    },

    mimeType: {
        type: DataTypes.STRING,
        allowNull: true
    }

});

module.exports = GroupMessage;