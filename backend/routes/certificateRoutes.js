
// const express = require("express");
// const router = express.Router();

// const upload = require("../middleware/upload");

// const {
//     uploadCertificate
// } = require("../controllers/certificateController");

// router.post(
//     "/upload",
//     upload.single("certificate"),
//     uploadCertificate
// );

// module.exports = router;

const express = require("express");
const router = express.Router();

const upload = require("../middleware/upload");

const protect = require("../middleware/authMiddleware");

const student = require("../middleware/studentMiddleware");

const {
    uploadCertificate,
    getCertificates,
    updateCertificate,
    deleteCertificate,
    downloadCertificate,
    viewCertificate,
    verifyCertificate
} = require("../controllers/certificateController");

router.post(
    "/upload",
    protect,
    student,
    upload.single("certificate"),
    upload.validateFileContent,
    uploadCertificate
);

router.get("/", protect, student, getCertificates);

router.get("/verify/:verificationId", verifyCertificate);

router.get("/download/:id", protect, student, downloadCertificate);

router.get("/view/:id", protect, student, viewCertificate);

router.put("/:id", protect, student, updateCertificate);

router.delete("/:id", protect, student, deleteCertificate);

module.exports = router;