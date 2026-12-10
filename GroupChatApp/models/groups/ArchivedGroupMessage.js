
const { DataTypes } = require("sequelize");
const sequelize = require("../../utils/db-connection");

const ArchivedGroupMessage = sequelize.define(
    "ArchivedGroupMessage",
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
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
    },
    {
        tableName: "ArchivedGroupMessages",
        timestamps: true
    }
);

module.exports = ArchivedGroupMessage;
