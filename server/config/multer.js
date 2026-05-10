const multer  = require('multer');
const path    = require('path');

// Store uploaded files in /uploads with original extension
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, path.join(__dirname, '../uploads'));
  },
  filename: (req, file, cb) => {
    const ext  = path.extname(file.originalname).toLowerCase();
    const name = `avatar-${req.user._id}-${Date.now()}${ext}`;
    cb(null, name);
  },
});

// Only allow image files — use multer.MulterError so errorHandler assigns 400
const fileFilter = (_req, file, cb) => {
  const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    const err = new multer.MulterError('LIMIT_UNEXPECTED_FILE', 'avatar');
    err.message = 'Only JPEG, PNG and WEBP images are allowed';
    cb(err, false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2 MB max
});

module.exports = upload;
