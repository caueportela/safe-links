export async function checkVirusTotal(urlToScan) {
  const apiKey = process.env.VIRUSTOTAL_API_KEY;

  if (!apiKey) {
    return {
      provider: 'VirusTotal',
      success: false,
      error: 'API key não configurada'
    };
  }

  try {
    // Codifica a URL no padrão Base64URL exigido pelo VirusTotal v3
    const encodedUrl = Buffer.from(urlToScan)
      .toString('base64')
      .replace(/=/g, '')
      .replace(/\+/g, '-')
      .replace(/\//g, '_');

    const response = await fetch(`https://www.virustotal.com/api/v3/urls/${encodedUrl}`, {
      method: 'GET',
      headers: {
        'x-apikey': apiKey
      }
    });

    if (response.status === 404) {
      return {
        provider: 'VirusTotal',
        success: true,
        isMalicious: false,
        details: { message: 'URL não encontrada previamente no VirusTotal.' }
      };
    }

    if (!response.ok) {
      throw new Error(`Erro na API do VirusTotal: ${response.status}`);
    }

    const data = await response.json();
    const stats = data.data.attributes.last_analysis_stats;

    const maliciousCount = stats.malicious || 0;
    const suspiciousCount = stats.suspicious || 0;

    return {
      provider: 'VirusTotal',
      success: true,
      isMalicious: maliciousCount > 0 || suspiciousCount > 0,
      details: {
        malicious: maliciousCount,
        suspicious: suspiciousCount,
        harmless: stats.harmless,
        undetected: stats.undetected
      }
    };
  } catch (error) {
    return {
      provider: 'VirusTotal',
      success: false,
      error: error.message
    };
  }
}
import { checkVirusTotal } from './providers/virustotal.js';
// importações das heurísticas locais...

export async function runEngine(url) {
  // 1. Roda as heurísticas locais (HTTPS, IP, etc.)
  // 2. Consulta o VirusTotal
  const vtResult = await checkVirusTotal(url);

  // 3. Soma os pontos e define o nível de risco (Baixo, Moderado, Alto)
  // ...
}