const User = require("../models/User");
const Role = require("../models/Role");

// ===========================
// CREATE - POST /users
// ===========================
const createUser = async (req, res) => {
    try {
        const { username, password, email, fullName, avatarUrl, status, role, loginCount } = req.body;

        // Validate các field bắt buộc
        if (!username || !password || !email) {
            return res.status(400).json({
                success: false,
                message: "username, password và email là bắt buộc",
            });
        }

        // Kiểm tra username hoặc email đã tồn tại chưa
        const existingUser = await User.findOne({
            $or: [{ username }, { email: email.toLowerCase() }],
        });
        if (existingUser) {
            return res.status(409).json({ success: false, message: "Username hoặc email đã tồn tại" });
        }

        // Kiểm tra role hợp lệ nếu có truyền lên
        if (role) {
            const validRole = await Role.findActiveById(role);
            if (!validRole) {
                return res.status(404).json({ success: false, message: "Role không tồn tại hoặc đã bị xoá" });
            }
        }

        const user = await User.create({
            username,
            password,
            email,
            fullName,
            avatarUrl,
            status,
            role: role || null,
            loginCount,
        });

        // Ẩn password khi trả về
        const userObj = user.toObject();
        delete userObj.password;

        return res.status(201).json({ success: true, data: userObj });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

// ===========================
// GET ALL - GET /users
// ===========================
const getAllUsers = async (req, res) => {
    try {
        const users = await User.findActive().select("-password").populate("role", "name description");
        return res.status(200).json({ success: true, data: users, count: users.length });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

// ===========================
// GET BY ID - GET /users/:id
// ===========================
const getUserById = async (req, res) => {
    try {
        const { id } = req.params;
        const user = await User.findActiveById(id).select("-password").populate("role", "name description");

        if (!user) {
            return res.status(404).json({ success: false, message: "Không tìm thấy user" });
        }

        return res.status(200).json({ success: true, data: user });
    } catch (error) {
        if (error.name === "CastError") {
            return res.status(400).json({ success: false, message: "ID không hợp lệ" });
        }
        return res.status(500).json({ success: false, message: error.message });
    }
};

// ===========================
// UPDATE - PUT /users/:id
// ===========================
const updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const { username, email, fullName, avatarUrl, status, role, loginCount } = req.body;

        const user = await User.findActiveById(id);
        if (!user) {
            return res.status(404).json({ success: false, message: "Không tìm thấy user" });
        }

        // Kiểm tra trùng username nếu thay đổi
        if (username && username !== user.username) {
            const dup = await User.findOne({ username, _id: { $ne: id } });
            if (dup) return res.status(409).json({ success: false, message: "Username đã tồn tại" });
        }

        // Kiểm tra trùng email nếu thay đổi
        if (email && email.toLowerCase() !== user.email) {
            const dup = await User.findOne({ email: email.toLowerCase(), _id: { $ne: id } });
            if (dup) return res.status(409).json({ success: false, message: "Email đã tồn tại" });
        }

        // Kiểm tra role hợp lệ nếu có thay đổi
        if (role !== undefined) {
            if (role !== null) {
                const validRole = await Role.findActiveById(role);
                if (!validRole) {
                    return res.status(404).json({ success: false, message: "Role không tồn tại hoặc đã bị xoá" });
                }
            }
            user.role = role;
        }

        if (username !== undefined) user.username = username;
        if (email !== undefined) user.email = email.toLowerCase();
        if (fullName !== undefined) user.fullName = fullName;
        if (avatarUrl !== undefined) user.avatarUrl = avatarUrl;
        if (status !== undefined) user.status = status;
        if (loginCount !== undefined) {
            if (loginCount < 0) {
                return res.status(400).json({ success: false, message: "loginCount không được âm" });
            }
            user.loginCount = loginCount;
        }

        await user.save();

        const userObj = user.toObject();
        delete userObj.password;

        return res.status(200).json({ success: true, data: userObj });
    } catch (error) {
        if (error.name === "CastError") {
            return res.status(400).json({ success: false, message: "ID không hợp lệ" });
        }
        return res.status(500).json({ success: false, message: error.message });
    }
};

// ===========================
// SOFT DELETE - DELETE /users/:id
// ===========================
const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;
        const user = await User.findActiveById(id);

        if (!user) {
            return res.status(404).json({ success: false, message: "Không tìm thấy user" });
        }

        user.deletedAt = new Date();
        await user.save();

        return res.status(200).json({ success: true, message: "Xoá user thành công (soft delete)" });
    } catch (error) {
        if (error.name === "CastError") {
            return res.status(400).json({ success: false, message: "ID không hợp lệ" });
        }
        return res.status(500).json({ success: false, message: error.message });
    }
};

// ===========================
// ENABLE USER - POST /users/enable
// Body: { email, username }
// ===========================
const enableUser = async (req, res) => {
    try {
        const { email, username } = req.body;

        if (!email || !username) {
            return res.status(400).json({ success: false, message: "email và username là bắt buộc" });
        }

        // Tìm user chưa bị xoá mềm, khớp cả email VÀ username
        const user = await User.findOne({
            username,
            email: email.toLowerCase(),
            deletedAt: null,
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy user với thông tin đã cung cấp",
            });
        }

        if (user.status === true) {
            return res.status(200).json({ success: true, message: "User đã ở trạng thái active" });
        }

        user.status = true;
        await user.save();

        return res.status(200).json({ success: true, message: "Kích hoạt user thành công" });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

// ===========================
// DISABLE USER - POST /users/disable
// Body: { email, username }
// ===========================
const disableUser = async (req, res) => {
    try {
        const { email, username } = req.body;

        if (!email || !username) {
            return res.status(400).json({ success: false, message: "email và username là bắt buộc" });
        }

        // Tìm user chưa bị xoá mềm, khớp cả email VÀ username
        const user = await User.findOne({
            username,
            email: email.toLowerCase(),
            deletedAt: null,
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy user với thông tin đã cung cấp",
            });
        }

        if (user.status === false) {
            return res.status(200).json({ success: true, message: "User đã ở trạng thái inactive" });
        }

        user.status = false;
        await user.save();

        return res.status(200).json({ success: true, message: "Vô hiệu hoá user thành công" });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    createUser,
    getAllUsers,
    getUserById,
    updateUser,
    deleteUser,
    enableUser,
    disableUser,
};
