import rateLimit from 'express-rate-limit';

/**
 * @desc Rate limiter middleware for login route
 * @route POST /api/users/login
 * @access Public
 */
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 mins window
  max: 10, // limit each IP to 10 requests per windowMs
  handler: (req, res) => {
    res.status(429).json({
      ok: false,
      error: 'Too many login attempts from this IP, please try again after 15 minutes'
    });
  }
});
