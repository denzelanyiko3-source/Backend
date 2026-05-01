class ApiError extends Error {
    constructor(message, statusCode) {
        super(message);
        this.statusCode = statusCode;
    }
}

const errorHandler = (err, req, res, next) => {
    console.error(err.stack);

    const statusCode = err.statusCode || 500;

    res.status(statusCode).json({
        error: err.message || 'Internal Server Error'
    });
};

module.exports = errorHandler;
module.exports.ApiError = ApiError;

