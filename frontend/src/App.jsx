import { useEffect, useState } from 'react'
import { analyzeUrl } from './services/api'
import './App.css'

const HISTORY_KEY = 'safelink-history'
const MAX_HISTORY = 8

const riskLabels = {
  LOW: 'Baixo risco',
  MEDIUM: 'Risco moderado',
  HIGH: 'Alto risco',
}

function getRiskTone(riskLevel) {
  const key = String(riskLevel || '').toUpperCase()
  return ['LOW', 'MEDIUM', 'HIGH'].includes(key) ? key.toLowerCase() : 'unknown'
}

function getRiskLabel(riskLevel) {
  const key = String(riskLevel || '').toUpperCase()
  return riskLabels[key] || 'Sem classificação'
}

function readHistory() {
  if (typeof window === 'undefined') return []

  try {
    const saved = JSON.parse(window.localStorage.getItem(HISTORY_KEY) || '[]')
    if (!Array.isArray(saved)) return []

    return saved
      .filter((item) => item && typeof item.url === 'string' && Number.isFinite(item.score))
      .slice(0, MAX_HISTORY)
  } catch {
    return []
  }
}

function readTheme() {
  if (typeof window === 'undefined') return 'light'

  try {
    const saved = window.localStorage.getItem('safelink-theme')
    if (saved === 'light' || saved === 'dark') return saved
  } catch {
    // Usa a preferência do sistema se o armazenamento local estiver indisponível.
  }

  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function formatDate(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''

  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

function ShieldIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <path
        d="M12 3 19 6v5.4c0 4.6-2.9 7.9-7 9.6-4.1-1.7-7-5-7-9.6V6l7-3Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="m9 12 2 2 4-4"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ThemeIcon({ theme }) {
  return theme === 'dark' ? (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="3.5" stroke="currentColor" strokeWidth="1.7" />
      <path d="M12 2.5v2m0 15v2m9.5-9.5h-2m-15 0h-2m16.2-6.7-1.4 1.4M6.7 17.3l-1.4 1.4m13.4 0-1.4-1.4M6.7 6.7 5.3 5.3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  ) : (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <path d="M20.2 15.2A8.5 8.5 0 0 1 8.8 3.8 8.5 8.5 0 1 0 20.2 15.2Z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function App() {
  const [theme, setTheme] = useState(readTheme)
  const [url, setUrl] = useState('')
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)
  const [history, setHistory] = useState(readHistory)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.documentElement.style.colorScheme = theme

    const themeMeta = document.querySelector('meta[name="theme-color"]')
    themeMeta?.setAttribute('content', theme === 'dark' ? '#111815' : '#f5f7f6')

    try {
      window.localStorage.setItem('safelink-theme', theme)
    } catch {
      // O tema continua funcionando nesta sessão mesmo sem armazenamento local.
    }
  }, [theme])

  async function handleSubmit(event) {
    event.preventDefault()
    const value = url.trim()
    const lowerValue = value.toLowerCase()
    const hasWebProtocol = lowerValue.startsWith('http://') || lowerValue.startsWith('https://')
    const hasOtherProtocol = value.includes('://') && !hasWebProtocol

    setError('')
    setResult(null)

    if (!value) {
      setError('Informe um link para continuar.')
      return
    }

    if (hasOtherProtocol) {
      setError('Use um endereço com http:// ou https://.')
      return
    }

    let parsedUrl
    try {
      parsedUrl = new URL(hasWebProtocol ? value : 'https://' + value)
      if (!parsedUrl.hostname) throw new Error('Endereço inválido')
    } catch {
      setError('Esse endereço não parece válido. Confira e tente novamente.')
      return
    }

    setLoading(true)
    try {
      const analysis = await analyzeUrl(parsedUrl.href)
      const nextResult = { ...analysis, url: analysis.url || parsedUrl.href }
      const historyItem = {
        url: nextResult.url,
        score: Number(nextResult.score),
        riskLevel: nextResult.riskLevel,
        checkedAt: new Date().toISOString(),
      }

      setResult(nextResult)
      const nextHistory = [
        historyItem,
        ...history.filter((item) => item.url !== historyItem.url),
      ].slice(0, MAX_HISTORY)
      setHistory(nextHistory)

      try {
        window.localStorage.setItem(HISTORY_KEY, JSON.stringify(nextHistory))
      } catch {
        // A análise continua disponível mesmo se o navegador bloquear o armazenamento.
      }
    } catch (requestError) {
      setError(requestError.message || 'Não foi possível consultar a API.')
    } finally {
      setLoading(false)
    }
  }

  function handleUrlChange(event) {
    setUrl(event.target.value)
    setError('')
    setResult(null)
  }

  function clearHistory() {
    setHistory([])
    try {
      window.localStorage.removeItem(HISTORY_KEY)
    } catch {
      // A lista é limpa na tela mesmo se o armazenamento local estiver indisponível.
    }
  }

  return (
    <div className="app-shell" data-theme={theme}>
      <header className="site-header">
        <div className="container header-content">
          <a className="brand" href="#inicio" aria-label="SafeLink, início">
            <span className="brand-mark"><ShieldIcon /></span>
            <span>SafeLink</span>
          </a>
          <button
            className="theme-toggle"
            type="button"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            aria-label={theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo noturno'}
            aria-pressed={theme === 'dark'}
            title={theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo noturno'}
          >
            <ThemeIcon theme={theme} />
            <span>{theme === 'dark' ? 'Claro' : 'Noturno'}</span>
          </button>
        </div>
      </header>

      <main className="container main-content" id="inicio">
        <section className="page-intro">
          <h1>Verificação de links</h1>
          <p>Confira os sinais encontrados em um endereço antes de acessá-lo.</p>
        </section>

        <section className="checker-card" aria-label="Verificar um link">
          <form onSubmit={handleSubmit} noValidate>
            <label htmlFor="url-input">Link para verificar</label>
            <div className="url-entry">
              <input
                id="url-input"
                type="text"
                inputMode="url"
                autoComplete="url"
                spellCheck="false"
                placeholder="https://exemplo.com"
                value={url}
                onChange={handleUrlChange}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? 'url-error' : 'url-help'}
              />
              <button type="submit" disabled={loading}>
                {loading ? 'Verificando…' : 'Verificar link'}
              </button>
            </div>
            {error ? (
              <p className="form-error" id="url-error" role="alert">{error}</p>
            ) : (
              <p className="form-help" id="url-help">Aceita endereços com ou sem https://</p>
            )}
          </form>
        </section>

        {(loading || result) && (
          <section className="result-card" aria-live="polite" aria-busy={loading}>
            {loading ? (
              <div className="loading-state">
                <span className="spinner" aria-hidden="true" />
                <span>Analisando o endereço…</span>
              </div>
            ) : (
              <>
                <div className="result-main">
                  <div>
                    <p className="result-kicker">Resultado</p>
                    <span className={'risk-label risk-' + getRiskTone(result.riskLevel)}>
                      {getRiskLabel(result.riskLevel)}
                    </span>
                  </div>
                  <p className="score-value">
                    {result.score}<span>/100</span>
                  </p>
                </div>
                <div className="result-address">
                  <span>Endereço analisado</span>
                  <p title={result.url}>{result.url}</p>
                </div>
                {Array.isArray(result.signals) && result.signals.length > 0 && (
                  <details className="signal-details">
                    <summary>
                      Ver {result.signals.length} sinal{result.signals.length === 1 ? '' : 'is'} identificado{result.signals.length === 1 ? '' : 's'}
                    </summary>
                    <ul>
                      {result.signals.map((signal, index) => (
                        <li key={signal.code || signal.message || index}>
                          {signal.message || signal.code}
                        </li>
                      ))}
                    </ul>
                  </details>
                )}
              </>
            )}
          </section>
        )}

        {history.length > 0 && (
          <section className="history-section" aria-label="Histórico recente">
            <div className="history-heading">
              <div>
                <h2>Histórico recente</h2>
                <p>Salvo neste navegador</p>
              </div>
              <button className="clear-history" type="button" onClick={clearHistory}>
                Limpar
              </button>
            </div>
            <ul className="history-list">
              {history.map((item) => (
                <li className="history-item" key={item.url}>
                  <div className="history-copy">
                    <p className="history-url" title={item.url}>{item.url}</p>
                    <time dateTime={item.checkedAt}>{formatDate(item.checkedAt)}</time>
                  </div>
                  <span className={'history-result risk-' + getRiskTone(item.riskLevel)}>
                    {item.score} · {getRiskLabel(item.riskLevel)}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>

      <footer className="site-footer">
        <div className="container footer-content">
          <div className="footer-columns">
            <section className="footer-about" aria-labelledby="footer-about-title">
              <h2 id="footer-about-title">SafeLink</h2>
              <p>Projeto acadêmico dedicado à análise de sinais técnicos presentes em endereços web.</p>
            </section>
            <section className="footer-note" aria-labelledby="footer-note-title">
              <h2 id="footer-note-title">Limites da análise</h2>
              <p>A pontuação reúne os sinais identificados nesta consulta. A ausência de alertas não confirma que um endereço seja seguro.</p>
            </section>
          </div>
          <div className="footer-bottom">
            <p>Projeto Integrador VI-B · Análise e Desenvolvimento de Sistemas · 2026</p>
            <a href="#inicio">Voltar ao início <span aria-hidden="true">↑</span></a>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default App
