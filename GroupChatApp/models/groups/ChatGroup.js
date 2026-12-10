
const { DataTypes } = require("sequelize");
const sequelize = require("../../utils/db-connection");

const ChatGroup = sequelize.define("ChatGroup", {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    createdBy: {
        type: DataTypes.INTEGER,
        allowNull: false
    }
});

module.exports = ChatGroup;
