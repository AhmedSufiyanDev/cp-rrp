
'use strict';

const helmet = require('helmet');

module.exports = function (app) {
  app.use(helmet());
  app.use(helmet.noCache());
  app.use(helmet.frameguard());
  app.use(helmet({
    frameguard: {
      action: 'deny'
    }
  }));

  // Sets "X-Download-Options: noopen".
  app.use(helmet.ieNoOpen());
  // Disable Cache
  app.use(helmet.noCache());
  // Sets "X-Content-Type-Options: nosniff".
  app.use(helmet.noSniff());
  // Sets "Referrer-Policy: no-referrer".
  app.use(helmet.referrerPolicy());
  // Sets "X-XSS-Protection: 1; mode=block".
  app.use(helmet.xssFilter());
  app.disable(helmet.hidePoweredBy());
  // Sets "X-DNS-Prefetch-Control: off".
  app.use(helmet.dnsPrefetchControl({allow: false}));

  app.use(helmet.contentSecurityPolicy({
    directives: {
      defaultSrc: ["'self'"]
    }
  }));
};
