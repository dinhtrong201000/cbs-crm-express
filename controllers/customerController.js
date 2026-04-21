const { Customer, Staff } = require("../models");
const { Op } = require("sequelize");


function formatNgay(val) {
    if (!val) return "";
    // Nếu dạng yyyy-MM-dd thì convert sang dd/MM/yyyy
    if (/^\d{4}-\d{2}-\d{2}$/.test(val)) {
        const [y, m, d] = val.split("-");
        return `${d}/${m}/${y}`;
    }
    return val;
}

const PER_PAGE = 10;

module.exports = {
    // Danh sách khách hàng
    async index(req, res) {
        const page = parseInt(req.query.page) || 1;
        const search = req.query.search || "";
        const soTuan = req.query.tuan || "";
        const fTuan = soTuan.match(/\d+/)?.[0] || "";
        const fLoai = req.query.loai || "";
        const fNhuCau = req.query.nhuCau || "";
        const fTT = req.query.tt || "";
        const fNguon = req.query.nguon || "";
        const fNguoiPT = req.query.nguoiPT || "";
        const month = parseInt(req.query.month) || new Date().getMonth() + 1;
        const year = parseInt(req.query.year) || new Date().getFullYear();

        const where = {};

        // Filter theo tháng
        const monthStr = String(month).padStart(2, "0");
        where.ngay = { [Op.like]: `%/${monthStr}/${year}%` };

        // Filter khác
        if (search) where[Op.or] = [
            { ten: { [Op.like]: `%${search}%` } },
            { sdt: { [Op.like]: `%${search}%` } },
            { noiDung: { [Op.like]: `%${search}%` } },
        ];

        if (fTuan) where.tuan = fTuan;
        if (fLoai) where.loai = fLoai;
        if (fNhuCau) where.nhuCau = fNhuCau;
        if (fTT) where.trangThai = fTT;
        if (fNguon) where.nguon = fNguon;
        if (fNguoiPT) where.staffId = fNguoiPT;

        const { count, rows } = await Customer.findAndCountAll({
            where,
            include: [{ model: Staff }],
            order: [["tuan", "DESC"], ["tt", "DESC"]],
            limit: PER_PAGE,
            offset: (page - 1) * PER_PAGE,
        });

        const staffList = await Staff.findAll({ where: { active: true } });
        const totalPages = Math.ceil(count / PER_PAGE);

        res.locals.customers = rows;
        res.locals.staffList = staffList;
        res.locals.selectedMonth = month;
        res.locals.selectedYear = year;

        res.render("customers/index", {
            title: "Danh Sách Khách Hàng",
            user: req.session.user,
            customers: rows,
            staffList,
            pagination: { page, totalPages, total: count },
            filters: { search, fTuan, fLoai, fNhuCau, fTT, fNguon, fNguoiPT },
            selectedMonth: month,
            selectedYear: year,
            messages: {
                error: req.flash("error"),
                success: req.flash("success"),
            },
        });
    },
    // Thêm khách hàng
    async store(req, res) {
        try {
            const tuan = parseInt(req.body.tuan) || 1;
            const ngayFormatted = formatNgay(req.body.ngay);

            // Lấy tháng/năm từ ngày nhập (dd/MM/yyyy)
            let thang, nam;
            if (ngayFormatted) {
                const parts = ngayFormatted.split('/');
                thang = parts[1];
                nam = parts[2];
            } else {
                thang = String(new Date().getMonth() + 1).padStart(2, '0');
                nam = String(new Date().getFullYear());
            }

            const countInMonth = await Customer.count({
                where: {
                    ngay: { [Op.like]: `%/${thang}/${nam}%` },
                }
            });

            const tt = countInMonth + 1;

            console.log('thang:', thang, '| nam:', nam, '| count:', countInMonth);

            const staff = req.body.staffId
                ? await Staff.findByPk(req.body.staffId)
                : null;

            await Customer.create({
                tt: tt,
                tuan: req.body.tuan || 1,
                ngay: formatNgay(req.body.ngay),
                ten: req.body.ten,
                sdt: req.body.sdt || "",
                loai: req.body.loai || "",
                nhuCau: req.body.nhuCau || "",
                duChi: req.body.duChi || "",
                trangThaiLL: "Chưa liên hệ",
                trangThai: req.body.trangThai || "",
                nguoiPT: staff?.ten || req.body.nguoiPT || "",
                staffId: req.body.staffId || null,
                nguon: req.body.nguon || "",
                // nnd: req.body.nnd || "",
                // email: req.body.email || "",
                noiDung: req.body.noiDung || "",
                note: req.body.note || "",
                ngayHen: req.body.ngayHen || null,
                diaDiem: req.body.diaDiem || "",
                ghiChuHen: req.body.ghiChuHen || "",
            });

            req.app.get("io").emit("customer:created", {
                socketId: req.body.socketId
            });
            res.json({ ok: true, message: "Thêm khách hàng thành công!" });
        } catch (err) {
            console.error(err);
            res.json({ ok: false, message: "Có lỗi xảy ra" });
        }
    },

    // Cập nhật khách hàng
    async update(req, res) {
        const back = req.headers.referer || "/customers";
        try {
            const customer = await Customer.findByPk(req.params.id);
            if (!customer) {
                req.flash("error", "Không tìm thấy khách hàng");
                return res.redirect("/customers");
            }

            const staff = req.body.staffId
                ? await Staff.findByPk(req.body.staffId)
                : null;

            await customer.update({
                tuan: req.body.tuan,
                ngay: formatNgay(req.body.ngay),
                ten: req.body.ten,
                sdt: req.body.sdt,
                loai: req.body.loai,
                nhuCau: req.body.nhuCau,
                duChi: req.body.duChi,
                trangThai: req.body.trangThai,
                nguoiPT: staff?.ten || req.body.nguoiPT || "",
                staffId: req.body.staffId || null,
                nguon: req.body.nguon,
                // nnd: req.body.nnd,
                // email: req.body.email,
                noiDung: req.body.noiDung,
                note: req.body.note,
                ngayHen: req.body.ngayHen || null,
                diaDiem: req.body.diaDiem || "",
                ghiChuHen: req.body.ghiChuHen || "",
            });

            req.app.get("io").emit("customer:updated", {
                customer: {
                    id: customer.id,
                    ten: customer.ten,
                    sdt: customer.sdt,
                    loai: customer.loai,
                    nhuCau: customer.nhuCau,
                    duChi: customer.duChi,
                    trangThai: customer.trangThai,
                    nguoiPT: customer.nguoiPT,
                    nguon: customer.nguon,
                    noiDung: customer.noiDung,
                    note: customer.note,
                    ngay: customer.ngay,
                    tuan: customer.tuan,
                    tt: customer.tt,
                    diaDiem: customer.diaDiem,
                    ngayHen: customer.ngayHen,
                    staffId: customer.staffId,
                }
            });
            res.json({ ok: true, message: "Cập nhật thành công!" });
        } catch (err) {
            console.error(err);
            res.json({ ok: false, message: "Có lỗi xảy ra" });
        }
    },

    // Xóa khách hàng
    async destroy(req, res) {
        try {
            console.log(req.params.id)
            await Customer.destroy({ where: { id: req.params.id } });
            req.app.get("io").emit("customer:deleted", { id: req.params.id });
            res.json({ ok: true, message: "Xóa thành công!" });
        } catch (err) {
            console.error(err);
            res.json({ ok: false, message: "Có lỗi xảy ra" });
        }
    },

    // Cập nhật nhanh trạng thái (inline)
    async updateStatus(req, res) {
        try {
            const customer = await Customer.findByPk(req.params.id);
            if (!customer) return res.status(404).json({ ok: false, message: "Không tìm thấy" });

            const { trangThai } = req.body;
            await customer.update({ trangThai });

            return res.json({ ok: true, trangThai });
        } catch (err) {
            console.error(err);
            return res.status(500).json({ ok: false, message: "Lỗi server" });
        }
    },

    async updateStatusLL(req, res) {
        try {
            const customer = await Customer.findByPk(req.params.id);
            if (!customer) return res.status(404).json({ ok: false });
            await customer.update({ trangThaiLL: req.body.trangThaiLL });
            return res.json({ ok: true, trangThaiLL: req.body.trangThaiLL });
        } catch (err) {
            return res.status(500).json({ ok: false, message: "Lỗi server" });
        }
    },

    async updateAppointment(req, res) {
        try {
            const customer = await Customer.findByPk(req.params.id);
            if (!customer) return res.status(404).json({ ok: false });
            await customer.update({
                ngayHen: req.body.ngayHen || null,
                diaDiem: req.body.diaDiem || "",
            });
            return res.json({ ok: true });
        } catch (err) {
            return res.status(500).json({ ok: false, message: err.message });
        }
    },

    async recalculateTT(req, res) {
        try {
            const all = await Customer.findAll({
                order: [["createdAt", "ASC"]],
            });

            // Group theo tuan + thang + nam
            const groups = {};
            for (const r of all) {
                const parts = (r.ngay || "").split("/");
                const thang = parts[1] || "00";
                const nam = parts[2] || "0000";
                const key = `${thang}-${nam}`;
                if (!groups[key]) groups[key] = [];
                groups[key].push(r);
            }

            let updated = 0;
            for (const rows of Object.values(groups)) {
                for (let i = 0; i < rows.length; i++) {
                    await rows[i].update({ tt: i + 1 });
                    updated++;
                }
            }

            return res.json({ ok: true, updated });
        } catch (err) {
            console.error(err);
            return res.status(500).json({ ok: false, message: err.message });
        }
    },

    async recalculateTuan(req, res) {
        try {
            const all = await Customer.findAll();
            let updated = 0;

            for (const r of all) {
                const ngay = r.ngay || "";
                const parts = ngay.split("/");
                if (parts.length !== 3) continue;

                const d = parseInt(parts[0]);
                const m = parseInt(parts[1]);
                const y = parseInt(parts[2]);
                if (!d || !m || !y) continue;

                // Tính tuần theo lịch (T2 bắt đầu tuần mới)
                const date = new Date(y, m - 1, d);
                const firstOfMonth = new Date(y, m - 1, 1);

                let tuan = 1;
                for (let i = 2; i <= d; i++) {
                    const day = new Date(y, m - 1, i).getDay();
                    if (day === 1) tuan++; // gặp thứ Hai thì tăng tuần
                }

                if (tuan !== r.tuan) {
                    await r.update({ tuan });
                    updated++;
                }
            }

            return res.json({ ok: true, updated });
        } catch (err) {
            console.error(err);
            return res.status(500).json({ ok: false, message: err.message });
        }
    },
};