const runHeuristics = require('./heuristics');
const { checkVirusTotal } = require('./providers/virustotal');

function getRiskLevel(score) {
  if (score <= 30) return 'LOW';
  if (score <= 60) return 'MEDIUM';
  return 'HIGH';
}

async function runEngine(urlString) {
  const url = new URL(urlString);
  const signals = runHeuristics(url);
  const providerResult = await checkVirusTotal(url.href);

  if (providerResult.success && providerResult.signal) {
    signals.push({
      ...providerResult.signal,
      source: providerResult.provider,
    });
  }

  const score = Math.min(
    100,
    signals.reduce((total, signal) => total + signal.weight, 0),
  );

  return {
    url: url.href,
    score,
    riskLevel: getRiskLevel(score),
    signals,
  };
}

module.exports = { runEngine };
