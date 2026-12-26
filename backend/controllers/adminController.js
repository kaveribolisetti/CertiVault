
const User = require("../models/User");
const Certificate = require("../models/Certificate");

// Admin dashboard statistics
const getAdminStats = async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const totalCertificates = await Certificate.countDocuments();
        const organizations = await Certificate.distinct("organization");

        res.status(200).json({
            totalUsers,
            totalCertificates,
            totalOrganizations: organizations.length
        });
    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch admin statistics"
        });
    }
};

// Get all registered users
const getAllUsers = async (req, res) => {
    try {
        const users = await User.find()
            .select("-password")
            .lean();

        const usersWithCounts = await Promise.all(
            users.map(async (user) => {
                const certificateCount = await Certificate.countDocuments({
                    user: user._id
                });

                return {
                    ...user,
                    certificateCount
                };
            })
        );

        res.status(200).json(usersWithCounts);
    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch users"
        });
    }
};

// Get all certificates (Admin only)
const getAllCertificates = async (req, res) => {
    try {
        const certificates = await Certificate.find()
            .populate("user", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json(certificates);
    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch all certificates"
        });
    }
};

module.exports = {
    getAdminStats,
    getAllUsers,
    getAllCertificates
};
