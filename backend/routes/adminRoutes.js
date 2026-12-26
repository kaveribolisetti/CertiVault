
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const admin = require("../middleware/adminMiddleware");

const {
    getAdminStats,
    getAllUsers,
    getAllCertificates
} = require("../controllers/adminController");

const {
    adminViewCertificate,
    adminDeleteCertificate
} = require("../controllers/certificateController");

// Admin dashboard statistics
router.get("/stats", protect, admin, getAdminStats);

// Get all registered users
router.get("/users", protect, admin, getAllUsers);

// Get all certificates
router.get("/certificates", protect, admin, getAllCertificates);

// Admin: View any certificate
router.get(
    "/certificates/view/:id",
    protect,
    admin,
    adminViewCertificate
);

// Admin: Delete any certificate
router.delete(
    "/certificates/:id",
    protect,
    admin,
    adminDeleteCertificate
);

module.exports = router;
