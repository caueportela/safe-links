async function checkVirusTotal(urlToScan) {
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
      },
      signal: AbortSignal.timeout(8000),
    });

    if (response.status === 404) {
      return {
        provider: 'VirusTotal',
        success: true,
        signal: null,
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
    const totalDetections = maliciousCount + suspiciousCount;

    if (totalDetections > 0) {
      return {
        provider: 'VirusTotal',
        success: true,
        signal: {
          code: 'VIRUSTOTAL_DETECTION',
          weight: maliciousCount > 0 ? 70 : 40,
          message: `Detectado como suspeito ou malicioso por ${totalDetections} mecanismos no VirusTotal`
        }
      };
    }

    return {
      provider: 'VirusTotal',
      success: true,
      signal: null
    };
  } catch (error) {
    return {
      provider: 'VirusTotal',
      success: false,
      error: error.message
    };
  }
}

module.exports = { checkVirusTotal };
