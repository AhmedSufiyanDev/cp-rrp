const bodyParser = require("body-parser");
const error = require("../middleware/error");
const glob = require("glob");
const notFound = require("../middleware/not-found");
module.exports = function(app) {
  app.use(bodyParser.urlencoded({ limit: '100mb',extended: true }));
  app.use(bodyParser.json({limit: '100mb'}));
  let version = "/api/v1/";
  let routePath = "modules/**/*.routes.js";
  glob.sync(routePath).forEach(function(file) {
    require("../" + file)(app, version);
    console.info(file + " is loaded");
  });
  app.use(notFound);
  app.use(error); 
};
