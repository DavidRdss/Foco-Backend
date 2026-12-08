const multer = require('multer');
const path = require('node:path');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
  },
  fileFilter(req, file, callback) {
    const extension = path.extname(file.originalname).toLowerCase();

    if (extension !== '.csv') {
      const error = new Error('O arquivo enviado deve possuir a extensão .csv.');
      error.status = 400;
      return callback(error);
    }

    return callback(null, true);
  },
});

module.exports = upload;
