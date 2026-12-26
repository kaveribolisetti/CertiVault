require("dotenv").config();
const multer = require("multer");

const certificateRoutes = require("./routes/certificateRoutes");
const authRoutes = require("./routes/authRoutes");


const adminRoutes = require("./routes/adminRoutes");
const express = require("express");
const cors = require("cors");


const connectDB = require("./config/db");

const app = express();

app.use(cors());
app.use(express.json());



app.use("/api/certificates", certificateRoutes);

app.use("/api/auth", authRoutes);

app.use("/api/admin", adminRoutes);

app.use((err, req, res, next) => {
    console.error(err.message);

    if (err instanceof multer.MulterError) {
        return res.status(400).json({
            message: err.code === "LIMIT_FILE_SIZE"
                ? "File size must not exceed 5 MB"
                : err.message
        });
    }

    res.status(400).json({
        message: err.message || "Something went wrong"
    });
});

app.get("/", (req, res) => {
    res.send("Certificate Management System Backend Running!");
});

const startServer = async () => {
    await connectDB();

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
};

startServer();
