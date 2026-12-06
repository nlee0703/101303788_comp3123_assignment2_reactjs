const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const AppError = require('../utils/AppError');
const logger = require('../utils/logger');

const UPLOAD_DIR = path.join(__dirname, '..', '..', 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const MAX_SIZE_MB = 2;

// Only these image types are accepted. The file extension comes from this
// list, never from the original file name sent by the client.
const ALLOWED_TYPES = {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp'
};

const storage = multer.diskStorage({
    destination: UPLOAD_DIR,
    // Random, unique name: the original name is never used, so no path traversal
    filename: (req, file, cb) => cb(null, crypto.randomUUID() + ALLOWED_TYPES[file.mimetype])
});

const multerUpload = multer({
    storage,
    limits: { fileSize: MAX_SIZE_MB * 1024 * 1024, files: 1 },
    fileFilter: (req, file, cb) => {
        if (ALLOWED_TYPES[file.mimetype]) return cb(null, true);
        cb(new AppError(400, 'Profile picture must be a JPEG, PNG or WebP image'));
    }
}).single('profile_picture');

// Accepts an optional "profile_picture" file in a multipart/form-data request.
// JSON requests pass straight through. Multer errors become clear 400 responses.
function uploadPicture(req, res, next) {
    multerUpload(req, res, (err) => {
        if (!err) return next();
        if (err instanceof AppError) {
            logger.warn('Upload rejected: file type', { path: req.originalUrl });
            return next(err);
        }
        if (err.code === 'LIMIT_FILE_SIZE') {
            logger.warn('Upload rejected: file too large', { path: req.originalUrl });
            return next(new AppError(400, `Profile picture must be ${MAX_SIZE_MB} MB or smaller`));
        }
        next(new AppError(400, `Upload failed: ${err.message}. Send one image in the "profile_picture" field.`));
    });
}

// The path saved in MongoDB and returned to the frontend, e.g. /uploads/abc.jpg
function pictureUrl(file) {
    return `/uploads/${file.filename}`;
}

// Deletes a stored picture. path.basename keeps it inside the uploads folder.
function deletePicture(urlPath) {
    if (!urlPath) return;
    fs.unlink(path.join(UPLOAD_DIR, path.basename(urlPath)), () => {});
}

module.exports = { uploadPicture, pictureUrl, deletePicture, UPLOAD_DIR };
