const bcrypt = require("bcryptjs");
const { User, Staff } = require("../models");

module.exports = {
    // Hiện trang login
    showLogin(req, res) {
        res.render("auth/login", {
            title: "Đăng Nhập",
            errors: req.flash("error"),
            layout: false,  // Trang login không dùng layout chung
        });
    },

    // Xử lý đăng nhập
    async login(req, res) {
        const { username, password } = req.body;

        try {
            const user = await User.findOne({
                where: { username },
                include: [{ model: Staff }],
            });

            if (!user) {
                return res.status(401).json({ message: "Tên đăng nhập hoặc mật khẩu không đúng" });
            }

            const valid = await bcrypt.compare(password, user.password);
            if (!valid) {
                return res.status(401).json({ message: "Tên đăng nhập hoặc mật khẩu không đúng" });
            }

            // Lưu session
            req.session.user = {
                id: user.id,
                username: user.username,
                ten: user.Staff?.ten || user.username,
                isManager: user.Staff?.isManager || false,
                staffId: user.staffId,
                chucVu: user.Staff?.chucVu || "",
            };

            return res.json({ redirect: "/" });
        } catch (err) {
            console.error(err);
            return res.status(500).json({ message: "Có lỗi xảy ra, vui lòng thử lại" });
        }
    },

    // Đăng xuất
    logout(req, res) {
        req.session.destroy();
        res.redirect("/login");
    },
};