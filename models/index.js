const sequelize = require("../config/database");
const Staff = require("./Staff");
const User = require("./User");
const Customer = require("./Customer");

// Quan hệ
Staff.hasMany(Customer, { foreignKey: "staffId" });
Customer.belongsTo(Staff, { foreignKey: "staffId" });

Staff.hasOne(User, { foreignKey: "staffId" });
User.belongsTo(Staff, { foreignKey: "staffId" });

module.exports = { sequelize, Staff, User, Customer };