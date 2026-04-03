/**
 * Script import dữ liệu từ file Excel vào database
 * Chạy: node scripts/import-excel.js ./data/customers.xlsx
 *       hoặc: node scripts/import-excel.js  (dùng đường dẫn mặc định)
 */

require("dotenv").config({
    path: process.env.NODE_ENV === "production" ? ".env.production" : ".env"
});

const path = require("path");
const XLSX = require("xlsx");
const { Customer, Staff, sequelize } = require("../models");

// ── Đường dẫn file Excel ────────────────────────────────────────
const FILE_PATH = process.argv[2]
    ? path.resolve(process.argv[2])
    : path.resolve(__dirname, "../data/Book1.xlsx"); // đường dẫn mặc định

// ── Map tên cột Excel → field trong model ───────────────────────
// Sửa key bên trái nếu tên cột trong Excel của bạn khác
const COL_MAP = {
    "Ngày": "ngay",
    "Loại CT": "loai",
    "Nhu Cầu": "nhuCau",
    "Tên KH": "ten",
    "SĐT": "sdt",
    "Nội Dung": "noiDung",
    "Dự Chi": "duChi",
    "Trạng Thái": "trangThai",
    "Người PT": "staffId",
    "Nguồn": "nguon",
    "Ghi Chú": "note",
};

// ── Đọc và parse Excel ──────────────────────────────────────────
function readExcel(filePath) {
    console.log(`📂 Đọc file: ${filePath}`);
    const wb = XLSX.readFile(filePath);
    const sheet = wb.Sheets[wb.SheetNames[0]]; // lấy sheet đầu tiên
    const rows = XLSX.utils.sheet_to_json(sheet, { defval: "" });
    console.log(`📊 Tìm thấy ${rows.length} dòng`);
    return rows;
}

// ── Map 1 dòng Excel → object Customer ──────────────────────────
function mapRow(row, staffMap) {
    const obj = {};

    for (const [colName, field] of Object.entries(COL_MAP)) {
        const val = row[colName];
        if (val === undefined || val === "") continue;

        // Xử lý riêng từng kiểu field
        if (field === "tt" || field === "tuan") {
            obj[field] = parseInt(val) || null;
        } else if (field === "ngayHen") {
            // Excel có thể lưu date dạng số serial hoặc string
            if (typeof val === "number") {
                const date = XLSX.SSF.parse_date_code(val);
                obj[field] = new Date(date.y, date.m - 1, date.d, date.H || 0, date.M || 0);
            } else if (val) {
                const parsed = new Date(val);
                obj[field] = isNaN(parsed) ? null : parsed;
            }
        } else if (field === "ngay") {
            // Excel lưu ngày dạng serial number → convert sang dd/MM/yyyy
            if (typeof val === "number") {
                const date = XLSX.SSF.parse_date_code(val);
                const d = String(date.d).padStart(2, "0");
                const m = String(date.m).padStart(2, "0");
                obj[field] = `${d}/${m}/${date.y}`;
            } else {
                obj[field] = String(val).trim();
            }
        } else {
            obj[field] = String(val).trim();
        }
    }

    // Tự động tìm staffId từ tên nguoiPT
    if (obj.nguoiPT && staffMap[obj.nguoiPT]) {
        obj.staffId = staffMap[obj.nguoiPT];
    }

    return obj;
}

// ── Main ────────────────────────────────────────────────────────
async function main() {
    try {
        await sequelize.authenticate();
        console.log("✅ Kết nối database thành công");

        // Load danh sách staff để map staffId
        const staffList = await Staff.findAll();
        const staffMap = {}; // { "Nguyễn Văn A": 1, ... }
        staffList.forEach(s => { staffMap[s.ten] = s.id; });
        console.log(`👥 Tìm thấy ${staffList.length} nhân viên`);

        const rows = readExcel(FILE_PATH);
        if (rows.length === 0) {
            console.log("⚠️  Không có dữ liệu để import");
            return;
        }

        let inserted = 0;
        let skipped = 0;
        let errors = 0;

        for (const row of rows) {
            const data = mapRow(row, staffMap);

            // Bỏ qua dòng không có tên KH
            if (!data.ten) {
                skipped++;
                continue;
            }

            try {
                // Kiểm tra trùng theo SĐT (nếu có) để tránh import 2 lần
                if (data.sdt) {
                    const exists = await Customer.findOne({ where: { sdt: data.sdt } });
                    if (exists) {
                        console.log(`  ⏭️  Bỏ qua (đã tồn tại): ${data.ten} - ${data.sdt}`);
                        skipped++;
                        continue;
                    }
                }

                await Customer.create(data);
                console.log(`  ✅ Đã thêm: ${data.ten}`);
                inserted++;
            } catch (err) {
                console.error(`  ❌ Lỗi dòng "${data.ten}":`, err.message);
                errors++;
            }
        }

        // Cập nhật lại số thứ tự tt sau khi import
        const all = await Customer.findAll({ order: [["createdAt", "ASC"]] });
        for (let i = 0; i < all.length; i++) {
            await all[i].update({ tt: i + 1 });
        }

        console.log("\n── Kết quả ──────────────────────────");
        console.log(`✅ Thêm mới:  ${inserted}`);
        console.log(`⏭️  Bỏ qua:   ${skipped}`);
        console.log(`❌ Lỗi:      ${errors}`);
        console.log("─────────────────────────────────────");

    } catch (err) {
        console.error("❌ Lỗi:", err);
    } finally {
        await sequelize.close();
    }
}

main();