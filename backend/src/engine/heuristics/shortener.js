const SHORTENERS = [
  'bit.ly',
  'tinyurl.com',
  't.co',
  'goo.gl',
  'is.gd',
  'cutt.ly',
  'ow.ly',
  'rebrand.ly',
  'shorturl.at',
  'tiny.cc',
  'encurtador.com.br',
  'encurta.net',
];

function shortener(url) {
  const host = url.hostname.replace(/^www\./, '');

  if (!SHORTENERS.includes(host)) {
    return null;
  }

  return {
    code: 'URL_SHORTENER',
    source: 'heuristics',
    weight: 10,
    message: `Link encurtado (${host}): o endereço de destino real fica escondido`,
  };
}

module.exports = shortener;
