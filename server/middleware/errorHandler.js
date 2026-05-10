const errorHandler = (err, req, res, next) => {
  let statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
  let message    = err.message || 'Internal server error';

  if (err.name === 'CastError')         { statusCode = 400; message = 'Resource not found.'; }
  if (err.code  === 11000)              { statusCode = 400; message = `An account with that ${Object.keys(err.keyValue)[0]} already exists.`; }
  if (err.name === 'ValidationError')   { statusCode = 400; message = Object.values(err.errors).map(e => e.message).join('. '); }
  if (err.name === 'JsonWebTokenError') { statusCode = 401; message = 'Invalid token.'; }
  if (err.name === 'TokenExpiredError') { statusCode = 401; message = 'Token expired — please log in again.'; }
  if (err.code  === 'LIMIT_FILE_SIZE')       { statusCode = 400; message = 'Image too large — maximum 2 MB.'; }
  if (err.code  === 'LIMIT_UNEXPECTED_FILE') { statusCode = 400; message = err.message || 'Invalid file type.'; }

  res.status(statusCode).json({
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

module.exports = errorHandler;
