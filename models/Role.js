const mongoose = require("mongoose");

const roleSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Tên role là bắt buộc"],
      unique: true,
      trim: true,
    },
    description: {
      type: String,
      default: "",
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
roleSchema.statics.findActive = function (filter = {}) {
  return this.find({ ...filter, deletedAt: null });
};

roleSchema.statics.findActiveById = function (id) {
  return this.findOne({ _id: id, deletedAt: null });
};

const Role = mongoose.model("Role", roleSchema);

module.exports = Role;
