module.exports = {
    isLoggedIn(req, res, next) {
        if (req.session && req.session.user) return next();
        req.flash("error", "Vui lòng đăng nhập");
        return res.redirect("/login");
    },

    isGuest(req, res, next) {
        if (!req.session?.user) return next();
        return res.redirect("/");
    },

    isNotManage(req, res, next) {
        if (req.session?.user?.chucVu === 'manage') {
            return res.status(403).json({ message: "Không có quyền thực hiện" });
        }
        return next();
    },
};