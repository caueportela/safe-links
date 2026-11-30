
const BRANDS = [
  'itau',
  'bradesco',
  'santander',
  'caixa',
  'nubank',
  'bancodobrasil',
  'picpay',
  'mercadopago',
  'mercadolivre',
  'correios',
  'receita',
  'detran',
  'serasa',
  'magalu',
  'shopee',
  'gov',
];


const OFFICIAL_DOMAINS = [
  'itau.com.br',
  'bradesco.com.br',
  'santander.com.br',
  'caixa.gov.br',
  'nubank.com.br',
  'bb.com.br',
  'picpay.com',
  'mercadopago.com.br',
  'mercadolivre.com.br',
  'correios.com.br',
  'serasa.com.br',
  'magazineluiza.com.br',
  'shopee.com.br',
  'gov.br',
];

function isOfficial(host) {
  return OFFICIAL_DOMAINS.some((domain) => host === domain || host.endsWith(`.${domain}`));
}

function brandInDomain(url) {
  const host = url.hostname;

  if (isOfficial(host)) {
    return null;
  }

  const brands = BRANDS.filter((brand) => host.includes(brand));

  if (brands.length === 0) {
    return null;
  }

  return {
    code: 'BRAND_IN_DOMAIN',
    source: 'heuristics',
    weight: 20,
    message: `O domínio usa o nome de ${brands.join(', ')}, mas não é um site oficial`,
  };
}

module.exports = brandInDomain;
