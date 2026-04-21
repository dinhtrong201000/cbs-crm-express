require("dotenv").config({
  path: process.env.NODE_ENV === "production" ? ".env.production" : ".env"
});

const express = require("express");
const http = require("http");
const { Server } = require("socket.io"); 
const session = require("express-session");
const FileStore = require("session-file-store")(session);
const flash = require("connect-flash");
const methodOverride = require("method-override");
const ejsLayouts = require("express-ejs-layouts");
const path = require("path");
const { sequelize } = require("./models");

const app = express();
const server = http.createServer(app);                     // ← thêm
const io = new Server(server);                             // ← thêm
app.set("io", io);  

// View engine
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(ejsLayouts);
app.set("layout", "layout/main");

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride("_method"));
app.use(methodOverride(function (req, res) {
    if (req.body && typeof req.body === "object" && "_method" in req.body) {
        const method = req.body._method;
        delete req.body._method;
        return method;
    }
}));
app.use(express.static(path.join(__dirname, "public")));

// Truyền currentPath và selectedMonth/Year vào tất cả views
app.use((req, res, next) => {
    res.locals.currentPath = req.path;
    res.locals.selectedMonth = parseInt(req.query.month) || new Date().getMonth() + 1;
    res.locals.selectedYear = parseInt(req.query.year) || new Date().getFullYear();
    res.locals.inputCls = "rounded-lg border border-outline-variant/50 px-3 py-2.5 text-sm focus:ring-2 focus:ring-primary/20 outline-none bg-surface-container-low w-full";
    res.locals.user = req.session?.user || null;
    res.locals.customers = [];
    res.locals.staffList = [];
    next();
});

// Session + Flash
app.use(session({
    store: new FileStore({                // ← thêm option này
        path: "./sessions",
        ttl: 8 * 60 * 60,                // 8 tiếng (giây)
        retries: 1,
    }),
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 8 * 60 * 60 * 1000 }, // 8 tiếng
}));
app.use(flash());

// Routes
app.use("/", require("./routes/auth"));
app.use("/", require("./routes/dashboard"));
app.use("/customers", require("./routes/customers"));

io.on("connection", (socket) => {
    console.log("🔌 Client kết nối:", socket.id);
    socket.on("disconnect", () => {
        console.log("❌ Client ngắt kết nối:", socket.id);
    });
});

// Sync DB và start server
const PORT = process.env.PORT || 3000;
sequelize.authenticate()
    .then(() => {
        console.log("✅ Kết nối database thành công");
        return sequelize.sync({ alter: false });
    })
    .then(() => {
        server.listen(PORT, () => {                        // ← đổi app.listen → server.listen
            console.log(`🚀 Server đang chạy tại http://localhost:${PORT}`);
        });
    })
    .catch(err => {
        console.error("❌ Lỗi kết nối database:", err);
    });