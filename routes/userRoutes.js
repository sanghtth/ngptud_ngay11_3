const express = require("express");
const router = express.Router();
const {
    createUser,
    getAllUsers,
    getUserById,
    updateUser,
    deleteUser,
    enableUser,
    disableUser,
} = require("../controllers/userController");

// Đặt /enable và /disable TRƯỚC /:id để tránh conflict routing
router.post("/enable", enableUser);       // POST   /users/enable
router.post("/disable", disableUser);     // POST   /users/disable

// CRUD Routes
router.post("/", createUser);             // POST   /users
router.get("/", getAllUsers);             // GET    /users
router.get("/:id", getUserById);         // GET    /users/:id
router.put("/:id", updateUser);          // PUT    /users/:id
router.delete("/:id", deleteUser);       // DELETE /users/:id

module.exports = router;
