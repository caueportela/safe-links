const KEYWORDS = {
  "acesso_e_bloqueio": [
    "desbloqueio-conta",
    "acesso-seguro",
    "validacao-token",
    "atualizacao-cadastral",
    "recadastramento-obrigatorio",
    "regularizacao-cpf",
    "conta-suspensa",
    "seguranca-bancaria",
    "central-atendimento",
    "suporte-cliente"
  ],
  "cobranca_e_dividas": [
    "segunda-via-boleto",
    "2via-fatura",
    "acordo-divida",
    "quitar-debito",
    "pagamento-pendente",
    "confirmar-pix",
    "estorno-pix",
    "comprovante-pix",
    "resgate-valores",
    "valores-a-receber"
  ],
  "fiscal_e_governo": [
    "malha-fina",
    "regularizar-cpf",
    "regularizar-cnpj",
    "intimacao-judicial",
    "processo-digital",
    "darf-online",
    "emissao-darf",
    "multa-transito",
    "cnh-suspensa",
    "consulta-beneficio",
    "saque-emergencial",
    "liberacao-fgts",
    "revisao-inss",
    "auxilio-brasil",
    "cadastro-unico",
    "meu-inss-acesso"
  ],
  "rastreio_e_taxas": [
    "objeto-retido",
    "encomenda-taxada",
    "taxa-alfandega",
    "liberacao-aduaneira",
    "rastreio-encomenda",
    "pacote-pendente",
    "atualizar-entrega",
    "taxa-despacho"
  ],
  "promocoes_e_sorteios": [
    "voce-ganhou",
    "cliente-premiado",
    "resgate-premio",
    "pesquisa-premiada",
    "avaliacao-premiada",
    "cupom-gratis",
    "presente-gratis",
    "aniversario-premiado",
    "promocao-oficial"
  ]
};
 
const CATEGORY_LABELS = {
  acesso_e_bloqueio: 'acesso e bloqueio de conta',
  cobranca_e_dividas: 'cobrança e dívidas',
  fiscal_e_governo: 'fiscal e governo',
  rastreio_e_taxas: 'rastreio e taxas de entrega',
  promocoes_e_sorteios: 'promoções e sorteios',
};

function suspiciousKeywords(url) {
  const target = (url.hostname + url.pathname).toLowerCase();

  const found = Object.entries(KEYWORDS)
    .map(([category, phrases]) => ({
      category,
      phrases: phrases.filter((phrase) => target.includes(phrase)),
    }))
    .filter((group) => group.phrases.length > 0);

  if (found.length === 0) {
    return null;
  }

  const categories = found.map((group) => CATEGORY_LABELS[group.category] || group.category);
  const phrases = found.flatMap((group) => group.phrases);

  return {
    code: 'SUSPICIOUS_KEYWORDS',
    source: 'heuristics',
    weight: 15,
    message: `O endereço contém expressões comuns em golpes de ${categories.join(', ')}: ${phrases.join(', ')}`,
  };
}

module.exports = suspiciousKeywords;