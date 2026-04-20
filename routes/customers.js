const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/customerController");
const { isLoggedIn, isNotManage } = require("../middleware/auth");

router.get("/", isLoggedIn, ctrl.index);
router.post("/", isLoggedIn, isNotManage, ctrl.store);
router.put("/:id", isLoggedIn, isNotManage, ctrl.update);
router.delete("/:id", isLoggedIn, isNotManage, ctrl.destroy);
router.patch("/:id/status", isLoggedIn, isNotManage, ctrl.updateStatus);
router.patch("/:id/status-ll", isLoggedIn, isNotManage, ctrl.updateStatusLL);
router.patch("/:id/appointment", isLoggedIn, isNotManage, ctrl.updateAppointment);

router.post("/recalculate-tt", isLoggedIn, ctrl.recalculateTT);
router.post("/recalculate-tuan", isLoggedIn, ctrl.recalculateTuan);

module.exports = router;