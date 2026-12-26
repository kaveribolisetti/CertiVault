const { randomUUID } = require("crypto");
const Certificate = require("../models/Certificate");

const fs = require("fs");
const path = require("path");

const cloudinary = require("../config/cloudinary");
const { Readable } = require("stream");

const uploadToCloudinary = (fileBuffer, originalName) => {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            {
                resource_type: "auto",
                folder: "certivault",
                public_id: `${Date.now()}-${originalName}`
            },
            (error, result) => {
                if (error) {
                    reject(error);
                } else {
                    resolve(result);
                }
            }
        );

        Readable.from(fileBuffer).pipe(stream);
    });
};


const uploadCertificate = async (req, res) => {
    try {
        const {
            studentName,
            certificateName,
            organization,
            issueDate
        } = req.body;

        if (!studentName || !certificateName || !organization || !issueDate) {
            return res.status(400).json({
                message: "Please provide all certificate details"
            });
        }

        if (!req.file) {
            return res.status(400).json({
                message: "Please upload a certificate file"
            });
        }

        const cloudinaryResult = await uploadToCloudinary(
            req.file.buffer,
            req.file.originalname
        );

        const certificate = await Certificate.create({
            studentName,
            certificateName,
            organization,
            issueDate,
            fileName: req.file.originalname,
            filePath: cloudinaryResult.secure_url,
            cloudinaryPublicId: cloudinaryResult.public_id,
            cloudinaryResourceType: cloudinaryResult.resource_type,
            user: req.user._id
        });

        res.status(201).json({
            message: "Certificate uploaded successfully",
            certificate
        });

    } catch (error) {
        console.error("Certificate Upload Error:", error);

        res.status(500).json({
            message: error.message
        });
    }
};


const getCertificates = async (req, res) => {
    try {

        const oldCertificates = await Certificate.find({
    user: req.user._id,
    $or: [
        { verificationId: { $exists: false } },
        { verificationId: null }
    ]
});

for (const cert of oldCertificates) {
    cert.verificationId = randomUUID();
    await cert.save();
}

        const certificates = await Certificate.find({
    user: req.user._id
}).sort({
    uploadedAt: -1
});

        res.status(200).json({
            count: certificates.length,
            certificates
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


const updateCertificate = async (req, res) => {
    try {
        const {
            studentName,
            certificateName,
            organization,
            issueDate
        } = req.body;

        if (!studentName || !certificateName || !organization || !issueDate) {
            return res.status(400).json({
                message: "Please provide all certificate details"
            });
        }

        const certificate = await Certificate.findOneAndUpdate(
    {
        _id: req.params.id,
        user: req.user._id
    },
    {
        studentName,
        certificateName,
        organization,
        issueDate
    },
    {
        returnDocument: "after",
        runValidators: true
    }
);

        if (!certificate) {
            return res.status(404).json({
                message: "Certificate not found"
            });
        }

        res.status(200).json({
            message: "Certificate updated successfully",
            certificate
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};



const downloadCertificate = async (req, res) => {
    try {
        const certificate = await Certificate.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!certificate) {
            return res.status(404).json({
                message: "Certificate not found"
            });
        }

        // New Cloudinary certificate
        if (certificate.cloudinaryPublicId) {
            return res.redirect(certificate.filePath);
        }

        // Old local certificate
        const filePath = path.resolve(
            __dirname,
            "..",
            certificate.filePath
        );

        if (!fs.existsSync(filePath)) {
            return res.status(404).json({
                message: "Certificate file not found"
            });
        }

        return res.download(filePath, certificate.fileName);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};



const viewCertificate = async (req, res) => {
    try {
        const certificate = await Certificate.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!certificate) {
            return res.status(404).json({
                message: "Certificate not found"
            });
        }

        // New Cloudinary certificate
        if (certificate.cloudinaryPublicId) {
            return res.redirect(certificate.filePath);
        }

        // Old local certificate
        const filePath = path.resolve(
            __dirname,
            "..",
            certificate.filePath
        );

        if (!fs.existsSync(filePath)) {
            return res.status(404).json({
                message: "Certificate file not found"
            });
        }

        return res.sendFile(filePath);

    } catch (error) {
        console.error("View Certificate Error:", error);

        return res.status(500).json({
            message: error.message
        });
    }
};



const deleteCertificate = async (req, res) => {
    try {
        const certificate = await Certificate.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!certificate) {
            return res.status(404).json({
                message: "Certificate not found"
            });
        }

        if (certificate.cloudinaryPublicId) {
            await cloudinary.uploader.destroy(
                certificate.cloudinaryPublicId,
                {
                    resource_type: certificate.cloudinaryResourceType || "raw"
                }
            );
        } else {
            const filePath = path.resolve(
                __dirname,
                "..",
                certificate.filePath
            );

            try {
                await fs.promises.unlink(filePath);
            } catch (error) {
                if (error.code !== "ENOENT") {
                    console.error("File deletion failed:", error.message);
                }
            }
        }

        await Certificate.findByIdAndDelete(req.params.id);

        res.status(200).json({
            message: "Certificate deleted successfully"
        });

    } catch (error) {
        console.error("Delete Certificate Error:", error);

        res.status(500).json({
            message: error.message
        });
    }
};

const adminViewCertificate = async (req, res) => {
    try {
        const certificate = await Certificate.findById(req.params.id);

        if (!certificate) {
            return res.status(404).json({
                message: "Certificate not found"
            });
        }

        if (certificate.cloudinaryPublicId) {
            return res.redirect(certificate.filePath);
        }

        const filePath = path.resolve(
            __dirname,
            "..",
            certificate.filePath
        );

        if (!fs.existsSync(filePath)) {
            return res.status(404).json({
                message: "Certificate file not found"
            });
        }

        return res.sendFile(filePath);

    } catch (error) {
        console.error("Admin View Error:", error);

        return res.status(500).json({
            message: "Unable to view certificate"
        });
    }
};


const adminDeleteCertificate = async (req, res) => {
    try {
        const certificate = await Certificate.findById(req.params.id);

        if (!certificate) {
            return res.status(404).json({
                message: "Certificate not found"
            });
        }

        if (certificate.cloudinaryPublicId) {
            await cloudinary.uploader.destroy(
                certificate.cloudinaryPublicId,
                {
                    resource_type: certificate.cloudinaryResourceType || "raw"
                }
            );
        } else {
            const filePath = path.resolve(
                __dirname,
                "..",
                certificate.filePath
            );

            try {
                await fs.promises.unlink(filePath);
            } catch (error) {
                if (error.code !== "ENOENT") {
                    console.error("File deletion failed:", error.message);
                }
            }
        }

        await Certificate.findByIdAndDelete(req.params.id);

        res.status(200).json({
            message: "Certificate deleted successfully"
        });

    } catch (error) {
        console.error("Admin Delete Error:", error);

        res.status(500).json({
            message: "Unable to delete certificate"
        });
    }
};


const verifyCertificate = async (req, res) => {
    try {
        const certificate = await Certificate.findOne({
            verificationId: req.params.verificationId
        }).select(
            "studentName certificateName organization issueDate uploadedAt verificationId"
        );

        if (!certificate) {
            return res.status(404).json({
                valid: false,
                message: "Certificate not found or invalid"
            });
        }

        res.status(200).json({
            valid: true,
            message: "Certificate is authentic",
            certificate
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to verify certificate"
        });
    }
};


module.exports = {
    uploadCertificate,
    getCertificates,
    deleteCertificate,
    downloadCertificate,
    updateCertificate,
    viewCertificate,
    verifyCertificate,
    adminViewCertificate,
    adminDeleteCertificate
};
