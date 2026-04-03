const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Staff = sequelize.define("Staff", {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    ten: { type: DataTypes.STRING, allowNull: false },
    sdt: { type: DataTypes.STRING, defaultValue: "" },
    zaloUserId: { type: DataTypes.STRING, defaultValue: "" },
    chucVu: { type: DataTypes.STRING, defaultValue: "" },
    isManager: { type: DataTypes.BOOLEAN, defaultValue: false },
    active: { type: DataTypes.BOOLEAN, defaultValue: true },
}, { tableName: "Staff", timestamps: true });

module.exports = Staff;