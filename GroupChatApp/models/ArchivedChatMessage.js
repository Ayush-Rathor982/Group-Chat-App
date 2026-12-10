
const { DataTypes } = require("sequelize");
const sequelize = require("../utils/db-connection");

const ArchivedChatMessage = sequelize.define(
    "ArchivedChatMessage",
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },

        senderId: {
            type: DataTypes.INTEGER,
            allowNull: false
        },

        receiverId: {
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
    },
    {
        tableName: "ArchivedChatMessages",
        timestamps: true
    }
);

module.exports = ArchivedChatMessage;
