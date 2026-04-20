const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Customer = sequelize.define("Customer", {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    tt: { type: DataTypes.INTEGER },
    tuan: { type: DataTypes.INTEGER, defaultValue: 1 },
    ngay: { type: DataTypes.STRING, defaultValue: "" },
    loai: { type: DataTypes.STRING, defaultValue: "" },
    nhuCau: { type: DataTypes.STRING, defaultValue: "" },
    ten: { type: DataTypes.STRING, allowNull: false },
    sdt: { type: DataTypes.STRING, defaultValue: "" },
    duChi: { type: DataTypes.STRING, defaultValue: "" },
    trangThaiLL: { type: DataTypes.STRING, defaultValue: "" },
    trangThai: { type: DataTypes.STRING, defaultValue: "" },
    nguoiPT: { type: DataTypes.STRING, defaultValue: "" },
    staffId: { type: DataTypes.INTEGER, allowNull: true },
    nguon: { type: DataTypes.STRING, defaultValue: "" },
    noiDung: { type: DataTypes.TEXT },
    note: { type: DataTypes.TEXT },
    nnd: { type: DataTypes.STRING, defaultValue: "" },
    email: { type: DataTypes.STRING, defaultValue: "" },
    ngayHen: { type: DataTypes.DATE, allowNull: true },
    diaDiem: { type: DataTypes.STRING, defaultValue: "" },
    ghiChuHen: { type: DataTypes.STRING, defaultValue: "" },
    daThongBao: { type: DataTypes.BOOLEAN, defaultValue: false },
}, { tableName: "Customer", timestamps: true });

module.exports = Customer;
