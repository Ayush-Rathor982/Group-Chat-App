
const { DataTypes } = require("sequelize");
const sequelize = require("../../utils/db-connection");

const GroupMember = sequelize.define("GroupMember", {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    groupId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    userId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    role: {
        type: DataTypes.ENUM("admin", "member"),
        defaultValue: "member"
    }
}, {
    indexes: [
        {
            unique: true,
            fields: ["groupId", "userId"]
        }
    ]
});

module.exports = GroupMember;
