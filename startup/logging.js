// Created by atiq on 11/11/2020.
"use strict";

const winston = require("winston");
require("express-async-errors");

module.exports = function() {
  winston.exceptions.handle(
    new winston.transports.Console({ colorize: true, prettyPrint: true }),
    new winston.transports.File({ filename: "./log/uncaughtExceptions.log" })
  );

  process.on("unhandledRejection", ex => {
    console.log(ex);
    
    process.exit(1);
  });

  process.on("uncaughtException", function(ex) {
    console.log(ex);
    process.exit(1);
  });

  winston.add(new winston.transports.File({ filename: "./log/logfile.log" }));
};
