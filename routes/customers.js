const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/customerController");
const { isLoggedIn } = require("../middleware/auth");

router.get("/", isLoggedIn, ctrl.index);
router.post("/", isLoggedIn, ctrl.store);
router.put("/:id", isLoggedIn, ctrl.update);
router.delete("/:id", isLoggedIn, ctrl.destroy);
router.patch("/:id/status", isLoggedIn, ctrl.updateStatus);
router.patch("/:id/status-ll", isLoggedIn, ctrl.updateStatusLL);
router.patch("/:id/appointment", isLoggedIn, ctrl.updateAppointment);

router.post("/recalculate-tt", isLoggedIn, ctrl.recalculateTT);
router.post("/recalculate-tuan", isLoggedIn, ctrl.recalculateTuan);

module.exports = router;