
// const multer = require("multer");
// const path = require("path");

// const fs = require("fs");

// const storage = multer.diskStorage({
//     destination: (req, file, cb) => {
//         cb(null, "uploads/");
//     },

//     filename: (req, file, cb) => {
//         const uniqueName = Date.now() + "-" + file.originalname;
//         cb(null, uniqueName);
//     }
// });


// const fileFilter = (req, file, cb) => {
//     const allowedTypes = {
//         ".pdf": "application/pdf",
//         ".jpg": "image/jpeg",
//         ".jpeg": "image/jpeg"
//     };

//     const ext = path.extname(file.originalname).toLowerCase();
//     const mimeType = file.mimetype;

//     if (allowedTypes[ext] && allowedTypes[ext] === mimeType) {
//         cb(null, true);
//     } else {
//         cb(new Error("Only valid PDF and JPG files are allowed"), false);
//     }
// };


// const upload = multer({
//     storage,
//     fileFilter,
//     limits: {
//         fileSize: 5 * 1024 * 1024
//     }
// });


// const validateFileContent = async (req, res, next) => {
//     if (!req.file) {
//         return next();
//     }

//     try {
//         const fileBuffer = await fs.promises.readFile(req.file.path);

//         const isPDF =
//             fileBuffer.subarray(0, 5).toString() === "%PDF-";

//         const isJPEG =
//             fileBuffer[0] === 0xFF &&
//             fileBuffer[1] === 0xD8 &&
//             fileBuffer[2] === 0xFF;

//         const ext = path.extname(req.file.originalname).toLowerCase();

//         const validFile =
//             (ext === ".pdf" && isPDF) ||
//             ((ext === ".jpg" || ext === ".jpeg") && isJPEG);

//         if (!validFile) {
//             await fs.promises.unlink(req.file.path);

//             return res.status(400).json({
//                 message: "File content does not match its extension. Upload a valid PDF or JPG file."
//             });
//         }

//         next();

//     } catch (error) {
//         if (req.file) {
//             await fs.promises.unlink(req.file.path).catch(() => {});
//         }

//         return res.status(500).json({
//             message: "Unable to validate uploaded file"
//         });
//     }
// };

// upload.validateFileContent = validateFileContent;


// module.exports = upload;



const multer = require("multer");
const path = require("path");

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
    const allowedTypes = {
        ".pdf": "application/pdf",
        ".jpg": "image/jpeg",
        ".jpeg": "image/jpeg"
    };

    const ext = path.extname(file.originalname).toLowerCase();
    const mimeType = file.mimetype;

    if (allowedTypes[ext] && allowedTypes[ext] === mimeType) {
        cb(null, true);
    } else {
        cb(new Error("Only valid PDF and JPG files are allowed"), false);
    }
};

const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024
    }
});

const validateFileContent = (req, res, next) => {
    if (!req.file) {
        return next();
    }

    const fileBuffer = req.file.buffer;

    const isPDF =
        fileBuffer.subarray(0, 5).toString() === "%PDF-";

    const isJPEG =
        fileBuffer[0] === 0xFF &&
        fileBuffer[1] === 0xD8 &&
        fileBuffer[2] === 0xFF;

    const ext = path.extname(req.file.originalname).toLowerCase();

    const validFile =
        (ext === ".pdf" && isPDF) ||
        ((ext === ".jpg" || ext === ".jpeg") && isJPEG);

    if (!validFile) {
        return res.status(400).json({
            message: "File content does not match its extension. Upload a valid PDF or JPG file."
        });
    }

    next();
};

upload.validateFileContent = validateFileContent;

module.exports = upload;
