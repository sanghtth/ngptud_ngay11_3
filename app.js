require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");

const app = express();

// ===========================
// Middleware
// ===========================
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ===========================
// Routes
// ===========================
const roleRoutes = require("./routes/roleRoutes");
const userRoutes = require("./routes/userRoutes");

app.use("/roles", roleRoutes);
app.use("/users", userRoutes);

// Health check
app.get("/", (req, res) => {
    res.json({ success: true, message: "API đang hoạt động 🚀" });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ success: false, message: "Endpoint không tồn tại" });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ success: false, message: "Lỗi server nội bộ" });
});

// ===========================
// Connect DB & Start Server
// ===========================
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/ngptud_ngay11_3";

mongoose
    .connect(MONGODB_URI)
    .then(() => {
        console.log("✅ Kết nối MongoDB thành công:", MONGODB_URI);
        app.listen(PORT, () => {
            console.log(`🚀 Server đang chạy tại http://localhost:${PORT}`);
        });
    })
    .catch((err) => {
        console.error("❌ Kết nối MongoDB thất bại:", err.message);
        process.exit(1);
    });
