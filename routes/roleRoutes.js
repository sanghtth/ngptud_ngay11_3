const express = require("express");
const router = express.Router();
const {
    createRole,
    getAllRoles,
    getRoleById,
    updateRole,
    deleteRole,
    getUsersByRole,
} = require("../controllers/roleController");

// CRUD Routes
router.post("/", createRole);          // POST   /roles
router.get("/", getAllRoles);          // GET    /roles
router.get("/:id", getRoleById);      // GET    /roles/:id
router.put("/:id", updateRole);       // PUT    /roles/:id
router.delete("/:id", deleteRole);    // DELETE /roles/:id

// Sub-resource: lấy users theo role
router.get("/:id/users", getUsersByRole); // GET /roles/:id/users

module.exports = router;
