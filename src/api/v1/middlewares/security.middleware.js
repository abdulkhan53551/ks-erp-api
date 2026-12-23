const helmet = require('helmet');
const hpp = require('hpp');

/**
 * 1. REST API-Safe Helmet Configuration
 * - Content-Security-Policy disabled: Preserves React SPA, inline styling, CDN fonts, and Puppeteer PDF rendering
 * - crossOriginResourcePolicy: 'cross-origin' allows streaming generated PDFs & loading Cloudinary assets
 * - hidePoweredBy: Strips 'X-Powered-By: Express' header to conceal underlying backend technology
 * - frameguard: DENY prevents Clickjacking by blocking iframe embedding
 * - noSniff: Prevents MIME-type sniffing attacks
 * - xssFilter: Enables reflective XSS protection in legacy browsers
 */
const configuredHelmet = helmet({
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    crossOriginEmbedderPolicy: false,
    frameguard: { action: 'deny' },
    hidePoweredBy: true,
    noSniff: true,
    xssFilter: true
});

/**
 * 2. HTTP Parameter Pollution (HPP) Middleware
 * - Protects against duplicate query parameter manipulation (e.g. ?partyId=1&partyId=2)
 */
const hppMiddleware = hpp();

module.exports = {
    configuredHelmet,
    hppMiddleware
};

