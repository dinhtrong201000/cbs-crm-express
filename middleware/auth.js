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
};