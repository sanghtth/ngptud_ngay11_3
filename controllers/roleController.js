const Role = require("../models/Role");
const User = require("../models/User");

// ===========================
// CREATE - POST /roles
// ===========================
const createRole = async (req, res) => {
    try {
        const { name, description } = req.body;

        if (!name) {
            return res.status(400).json({ success: false, message: "Tên role là bắt buộc" });
        }

        // Kiểm tra tên role đã tồn tại chưa (kể cả đã bị xoá)
        const existingRole = await Role.findOne({ name });
        if (existingRole) {
            return res.status(409).json({ success: false, message: "Tên role đã tồn tại" });
        }

        const role = await Role.create({ name, description });
        return res.status(201).json({ success: true, data: role });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

// ===========================
// GET ALL - GET /roles
// ===========================
const getAllRoles = async (req, res) => {
    try {
        const roles = await Role.findActive();
        return res.status(200).json({ success: true, data: roles, count: roles.length });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

// ===========================
// GET BY ID - GET /roles/:id
// ===========================
const getRoleById = async (req, res) => {
    try {
        const { id } = req.params;
        const role = await Role.findActiveById(id);

        if (!role) {
            return res.status(404).json({ success: false, message: "Không tìm thấy role" });
        }

        return res.status(200).json({ success: true, data: role });
    } catch (error) {
        // Xử lý lỗi ID không hợp lệ (CastError)
        if (error.name === "CastError") {
            return res.status(400).json({ success: false, message: "ID không hợp lệ" });
        }
        return res.status(500).json({ success: false, message: error.message });
    }
};

// ===========================
// UPDATE - PUT /roles/:id
// ===========================
const updateRole = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description } = req.body;

        const role = await Role.findActiveById(id);
        if (!role) {
            return res.status(404).json({ success: false, message: "Không tìm thấy role" });
        }

        // Nếu đổi tên, kiểm tra trùng lặp với role khác
        if (name && name !== role.name) {
            const duplicate = await Role.findOne({ name, _id: { $ne: id } });
            if (duplicate) {
                return res.status(409).json({ success: false, message: "Tên role đã tồn tại" });
            }
        }

        if (name !== undefined) role.name = name;
        if (description !== undefined) role.description = description;

        await role.save();
        return res.status(200).json({ success: true, data: role });
    } catch (error) {
        if (error.name === "CastError") {
            return res.status(400).json({ success: false, message: "ID không hợp lệ" });
        }
        return res.status(500).json({ success: false, message: error.message });
    }
};

// ===========================
// SOFT DELETE - DELETE /roles/:id
// ===========================
const deleteRole = async (req, res) => {
    try {
        const { id } = req.params;

        const role = await Role.findActiveById(id);
        if (!role) {
            return res.status(404).json({ success: false, message: "Không tìm thấy role" });
        }

        role.deletedAt = new Date();
        await role.save();

        return res.status(200).json({ success: true, message: "Xoá role thành công (soft delete)" });
    } catch (error) {
        if (error.name === "CastError") {
            return res.status(400).json({ success: false, message: "ID không hợp lệ" });
        }
        return res.status(500).json({ success: false, message: error.message });
    }
};

// ===========================
// GET USERS BY ROLE - GET /roles/:id/users
// ===========================
const getUsersByRole = async (req, res) => {
    try {
        const { id } = req.params;

        // Kiểm tra role tồn tại và chưa bị xoá
        const role = await Role.findActiveById(id);
        if (!role) {
            return res.status(404).json({ success: false, message: "Không tìm thấy role" });
        }

        // Lấy tất cả user thuộc role này và chưa bị xoá mềm
        const users = await User.findActive({ role: id }).select("-password");

        return res.status(200).json({
            success: true,
            role: { _id: role._id, name: role.name },
            data: users,
            count: users.length,
        });
    } catch (error) {
        if (error.name === "CastError") {
            return res.status(400).json({ success: false, message: "ID không hợp lệ" });
        }
        return res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    createRole,
    getAllRoles,
    getRoleById,
    updateRole,
    deleteRole,
    getUsersByRole,
};
