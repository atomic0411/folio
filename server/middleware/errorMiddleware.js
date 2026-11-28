module.exports = (err, req, res, next) => {
    if (res.headersSent) return next(err);

    let statusCode = err.statusCode || err.status || 500;
    let message = err.message || 'Internal Server Error';
    let details;

    if (err.name === 'ValidationError') {
        statusCode = 400;
        details = Object.values(err.errors || {}).map((e) => e.message);
    }

    if (err.name === 'CastError') {
        statusCode = 400;
        message = 'Invalid identifier';
    }

    if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
        statusCode = 401;
        message = 'Invalid or expired authentication token';
    }

    if (err.code === 11000) {
        statusCode = 409;
        message = 'Duplicate value';
    }

    return res.status(statusCode).json({
        success: false,
        message,
        ...(details ? { details } : {})
    });
};
