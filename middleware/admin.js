"use strict";

const utils = require("../helper/utils");
module.exports = function(req, res, next) {
  try {
    if (req.user.role === "admin") next();
    else
      utils.sendJSONresponse(res, utils.Status.UNAUTHORIZED, "No Access", {});
  } catch (ex) {
    utils.sendJSONresponse(
      res,
      utils.Status.UNAUTHORIZED,
      utils.AppMessages.INCORRECT_USERNAME,
      {}
    );
  }
};
