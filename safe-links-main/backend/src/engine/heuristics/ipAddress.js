const net = require('node:net');

function ipAddress(url) {

  const host = url.hostname.replace(/^\[|\]$/g, '');

  if (net.isIP(host) === 0) {
    return null;
  }

  return {
    code: 'IP_ADDRESS',
    source: 'heuristics',
    weight: 20,
    message: 'O endereço usa um número IP no lugar de um nome de site',
  };
}

module.exports = ipAddress;
