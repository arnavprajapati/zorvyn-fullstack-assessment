import { redisClient } from "../index.js";

/**
 * Redis-based rate limiter middleware factory.
 * @param {object} options
 * @param {number} options.windowMs  - Time window in milliseconds (default: 60000 = 1 min)
 * @param {number} options.max       - Max requests per window (default: 30)
 * @param {string} options.prefix    - Redis key prefix (default: "rl")
 * @param {string} options.message   - Error message on limit exceeded
 */
export const rateLimiter = ({
  windowMs = 60000,
  max = 30,
  prefix = "rl",
  message = "Too many requests. Please try again later.",
} = {}) => {
  const windowSec = Math.ceil(windowMs / 1000);

  return async (req, res, next) => {
    try {
      const identifier = req.user?._id || req.ip;
      const key = `${prefix}:${identifier}`;

      const current = await redisClient.incr(key);

      if (current === 1) {
        await redisClient.expire(key, windowSec);
      }

      res.setHeader("X-RateLimit-Limit", max);
      res.setHeader("X-RateLimit-Remaining", Math.max(0, max - current));

      if (current > max) {
        const ttl = await redisClient.ttl(key);
        res.setHeader("Retry-After", ttl);
        return res.status(429).json({
          message,
          retryAfter: ttl,
        });
      }

      next();
    } catch (error) {
      console.error("Rate limiter error:", error.message);
      next();
    }
  };
};
