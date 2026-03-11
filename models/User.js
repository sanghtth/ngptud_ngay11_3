const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        username: {
            type: String,
            required: [true, "Username là bắt buộc"],
            unique: true,
            trim: true,
        },
        password: {
            type: String,
            required: [true, "Password là bắt buộc"],
        },
        email: {
            type: String,
            required: [true, "Email là bắt buộc"],
            unique: true,
            trim: true,
            lowercase: true,
        },
        fullName: {
            type: String,
            default: "",
        },
        avatarUrl: {
            type: String,
            default: "https://i.sstatic.net/l60Hf.png",
        },
        status: {
            type: Boolean,
            default: false,
        },
        role: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Role",
            default: null,
        },
        loginCount: {
            type: Number,
            default: 0,
            min: [0, "loginCount không được âm"],
        },
        deletedAt: {
            type: Date,
            default: null,
        },
    },
    {
        timestamps: true,
    }
);

// Query helper: chỉ lấy các bản ghi chưa bị xoá mềm
userSchema.statics.findActive = function (filter = {}) {
    return this.find({ ...filter, deletedAt: null });
};

userSchema.statics.findActiveById = function (id) {
    return this.findOne({ _id: id, deletedAt: null });
};

const User = mongoose.model("User", userSchema);

module.exports = User;
