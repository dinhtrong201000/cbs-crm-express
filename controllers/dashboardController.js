const { Customer, Staff } = require("../models");
const { Op } = require("sequelize");

module.exports = {
    async index(req, res) {
        const now = new Date();
        const month = parseInt(req.query.month) || now.getMonth() + 1;
        const year = parseInt(req.query.year) || now.getFullYear();

        const monthStr = String(month).padStart(2, "0");
        const pattern = `/${monthStr}/${year}`;

        const customers = await Customer.findAll({
            where: {
                ngay: { [Op.like]: `%${pattern}%` }
            },
            include: [{ model: Staff }],
            order: [["tt", "ASC"]],
        });

        const staffList = await Staff.findAll({ where: { active: true } });

        const total = customers.length;
        const baoGiaSoBo = customers.filter(r => r.trangThai === "Báo giá sơ bộ").length;
        const baoGiaChiTiet = customers.filter(r => r.trangThai === "Báo giá chi tiết").length;
        const cuocHenGapKH = customers.filter(r => r.trangThai === "Hẹn gặp KH").length;

        const recent = [...customers].reverse().slice(0, 6);

        const d = now.getDate();
        const m = now.getMonth() + 1;
        const y = now.getFullYear();

        let tuanHienTai = 1;
        for (let i = 2; i <= d; i++) {
            if (new Date(y, m - 1, i).getDay() === 1) tuanHienTai++;
        }

        const khTuanNay = customers.filter(r => r.tuan === tuanHienTai).length;

        const cuocHenSapDen = customers.filter(r => {
            if (!r.ngayHen) return false;
            return new Date(r.ngayHen) > now;
        }).length;

        // Set vào locals để layout dùng được
        res.locals.customers = customers;
        res.locals.staffList = staffList;
        res.locals.selectedMonth = month;
        res.locals.selectedYear = year;

        res.render("dashboard/index", {
            title: "Dashboard",
            user: req.session.user,
            customers,
            recent,
            staffList,
            kpi: { total, baoGiaSoBo, baoGiaChiTiet, cuocHenGapKH, khTuanNay, cuocHenSapDen },
            selectedMonth: month,
            selectedYear: year,
        });
    },
};