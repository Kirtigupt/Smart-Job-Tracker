const rateLimit = require('express-rate-limit');

// General API limiter: 100 requests per 15 minutes
exports.apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, 
  max: 100,
  message: { message: 'Too many requests from this IP, please try again after 15 minutes' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Strict limiter for OpenAI / AI endpoints: 10 requests per hour per IP
exports.aiLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, 
  max: 10,
  message: { message: 'AI request limit exceeded. Please try again in an hour.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// PDF Generation Limiter: 20 per hour
exports.pdfLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, 
  max: 20,
  message: { message: 'PDF generation limit exceeded. Please try again in an hour.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Auth Limiter: 10 requests per 15 minutes for logins/registrations
exports.authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, 
  max: 10,
  message: { message: 'Too many login attempts, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});
