const noHttps = require('./noHttps');
const ipAddress = require('./ipAddress');
const shortener = require('./shortener');
const suspiciousKeywords = require('./suspiciousKeywords');
const brandInDomain = require('./brandInDomain');

const checks = [noHttps, ipAddress, shortener, suspiciousKeywords, brandInDomain];


function runHeuristics(url) {
  return checks
    .map((check) => check(url))
    .filter((signal) => signal !== null);
}

module.exports = runHeuristics;
