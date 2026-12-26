
const mongoose = require("mongoose");

const { randomUUID } = require("crypto");

const certificateSchema = new mongoose.Schema({
    studentName: {
        type: String,
        required: true
    },

    certificateName: {
        type: String,
        required: true
    },

    organization: {
        type: String,
        required: true
    },

    issueDate: {
        type: Date,
        required: true
    },

    fileName: {
        type: String,
        required: true
    },

    filePath: {
        type: String,
        required: true
    },

    cloudinaryPublicId: {
    type: String,
    default: null
},

cloudinaryResourceType: {
    type: String,
    default: null
},
    uploadedAt: {
        type: Date,
        default: Date.now
    },

verificationId: {
    type: String,
    unique: true,
    sparse: true,
    default: randomUUID
},
    user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
}
});

module.exports = mongoose.model("Certificate", certificateSchema);


