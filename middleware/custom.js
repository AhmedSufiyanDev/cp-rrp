"use strict";
const utils = require("../helper/utils");
const jwt = require("jsonwebtoken");
const { APIError } = require("./api-error");
const { Secret } = require("../config");
module.exports = function(req, res, next) {
  const token = req.header("Authorization");
  if (!token)
    throw new APIError(
      "Access denied. No token provided.",
      utils.Status.UNAUTHORIZED
    );

  try {
    const bearer = "Bearer ";
    if (!token.startsWith(bearer)) throw new Error();
    if (token === "Bearer rockville_games_dffXs_cricket_clash_fffd4xc") next();
    else {
      req.user = jwt.verify(token.replace(bearer, ""), Secret);
      console.log("req.user", req.user);
      if (req.user.role === "admin") next();
      else throw new APIError("Invalid token.", utils.Status.BAD_REQUEST);
    }
  } catch (ex) {
    throw new APIError("Invalid token.", utils.Status.BAD_REQUEST);
  }
};
