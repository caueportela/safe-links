import { useState } from 'react'
import { analyzeUrl } from './services/api'
import './App.css'

const features = [
  {
    name: 'Validação e estrutura da URL',
    detail: 'Protocolo, IP, subdomínios, caracteres incomuns e redirecionamentos.',
    source: 'Análise local',
    status: 'Em desenvolvimento',
  },
  {
    name: 'Idade do domínio',
    detail: 'Data de criação e informações de registro disponíveis.',
    source: 'RDAP',
    status: 'Planejado',
  },
  {
    name: 'Reputação do endereço',
    detail: 'Registros conhecidos de phishing e malware.',
    source: 'URLhaus · Google Web Risk · VirusTotal',
    status: 'Planejado',
  },
  {
    name: 'Reputação da empresa',
    detail: 'Reclamações públicas associadas à empresa.',
    source: 'Reclame Aqui · RA Data Hub',
    status: 'Depende de autorização',
  },
  {
    name: 'Índice e orientações',
    detail: 'Pontuação de 0 a 100, motivos e recomendações de segurança.',
    source: 'SafeLink',
    status: 'Planejado',
  },
]

const riskLevels = [
  { range: '0–30', label: 'Baixo', color: 'low' },
  { range: '31–60', label: 'Moderado', color: 'medium' },
  { range: '61–100', label: 'Alto', color: 'high' },
]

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

function App() {
  const [url, setUrl] = useState('')
  const [error, setError] = useState('')
  const [preparedUrl, setPreparedUrl] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    const value = url.trim()
    const lowerValue = value.toLowerCase()
    const hasWebProtocol =
      lowerValue.startsWith('http://') || lowerValue.startsWith('https://')
    const hasOtherProtocol = value.includes('://') && !hasWebProtocol

    setError('')
    setPreparedUrl('')
    setResult(null)

    if (!value) {
      setError('Informe um endereço para continuar.')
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
      setPreparedUrl(parsedUrl.href)
      setResult(analysis)
    } catch (requestError) {
      setError(requestError.message || 'Não foi possível consultar a API.')
    } finally {
      setLoading(false)
    }
  }

  function handleUrlChange(event) {
    setUrl(event.target.value)
    setError('')
    setPreparedUrl('')
    setResult(null)
  }

  return (
    <div className="app-shell" id="inicio">
      <header className="site-header">
        <div className="container header-content">
          <a className="brand" href="#inicio" aria-label="SafeLink, início">
            <span className="brand-mark"><ShieldIcon /></span>
            <span>SafeLink</span>
          </a>

          <nav aria-label="Navegação principal">
            <a href="#criterios">Critérios</a>
            <a href="#indice">Índice de risco</a>
            <a href="#historico">Histórico</a>
          </nav>
        </div>
      </header>

      <main className="container">
        <section className="page-intro">
          <p className="kicker">Ferramenta de análise de URLs</p>
          <h1>Verifique um link antes de abrir.</h1>
          <p className="intro-copy">
            O SafeLink reúne sinais que podem indicar phishing, malware ou fraude
            e explica o resultado em uma escala de risco.
          </p>
        </section>

        <section className="workspace" id="verificador" aria-label="Verificador de links">
          <div className="checker-panel">
            <h2>Novo endereço</h2>
            <p className="panel-copy">Cole o link completo que você recebeu.</p>

            <form onSubmit={handleSubmit} noValidate>
              <label htmlFor="url-input">URL</label>
              <div className="url-entry">
                <input
                  id="url-input"
                  type="text"
                  inputMode="url"
                  autoComplete="url"
                  spellCheck="false"
                  placeholder="https://exemplo.com/pagina"
                  value={url}
                  onChange={handleUrlChange}
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? 'url-error' : 'url-help'}
                />
                <button type="submit" disabled={loading}>
                  {loading ? 'Consultando…' : 'Preparar consulta'}
                </button>
              </div>
              {error ? (
                <p className="form-help form-error" id="url-error" role="alert">
                  {error}
                </p>
              ) : (
                <p className="form-help" id="url-help">
                  Pode informar o endereço com ou sem https://
                </p>
              )}
            </form>

            <p className="prototype-note">
              A versão atual valida o formato do link. A consulta às fontes de
              segurança ainda será conectada.
            </p>
          </div>

          <div className="report-panel" aria-live="polite">
            <div className="report-heading">
              <h2>Relatório</h2>
              <span className={result ? 'report-status ready' : 'report-status'}>
                <span className="status-dot" />
                {loading ? 'Consultando' : result ? 'Concluída' : 'Sem consulta'}
              </span>
            </div>

            <dl className="report-data">
              <div>
                <dt>Índice de risco</dt>
                <dd className="score">{result ? result.score : '—'} <span>/ 100</span></dd>
              </div>
              <div>
                <dt>Classificação</dt>
                <dd>{result ? result.riskLevel : 'Ainda sem resultado'}</dd>
              </div>
              <div>
                <dt>Endereço</dt>
                <dd className="address-value" title={preparedUrl || undefined}>
                  {result?.url || preparedUrl || 'Aguardando um link'}
                </dd>
              </div>
            </dl>

            <p className="report-note">
              {loading
                ? 'Aguardando a resposta da API.'
                : result
                  ? 'Resultado recebido da API.'
                  : 'Nenhuma análise foi feita. Esta página ainda não consulta bases externas.'}
            </p>
          </div>
        </section>

        <section className="criteria-section" id="criterios">
          <div className="section-heading">
            <div>
              <p className="kicker">O que o projeto prevê</p>
              <h2>Critérios de análise</h2>
            </div>
            <p>
              Cada sinal contribui para explicar a classificação. A ausência de
              alertas em uma fonte não garante que o link seja seguro.
            </p>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th scope="col">Verificação</th>
                  <th scope="col">O que observa</th>
                  <th scope="col">Fonte</th>
                  <th scope="col">Situação</th>
                </tr>
              </thead>
              <tbody>
                {features.map((feature) => (
                  <tr key={feature.name}>
                    <th scope="row">{feature.name}</th>
                    <td>{feature.detail}</td>
                    <td>{feature.source}</td>
                    <td>
                      <span className={feature.status === 'Em desenvolvimento' ? 'feature-state current' : 'feature-state'}>
                        {feature.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="lower-grid">
          <div className="lower-section" id="indice">
            <p className="kicker">Leitura do resultado</p>
            <h2>Índice de risco</h2>
            <p className="lower-copy">
              O índice indicará quantos sinais de atenção foram encontrados.
              Ele não representa uma probabilidade comprovada de fraude.
            </p>
            <div className="risk-scale">
              {riskLevels.map((level) => (
                <div className="risk-level" key={level.label}>
                  <span className={'risk-swatch ' + level.color} />
                  <span>{level.range}</span>
                  <strong>{level.label}</strong>
                </div>
              ))}
            </div>
          </div>

          <div className="lower-section history-section" id="historico">
            <p className="kicker">Consultas anteriores</p>
            <h2>Histórico</h2>
            <div className="empty-history">
              <span>—</span>
              <p>As verificações realizadas aparecerão aqui.</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-content">
          <span>SafeLink</span>
          <p>Projeto Integrador VI-B · Análise e Desenvolvimento de Sistemas · 2026</p>
        </div>
      </footer>
    </div>
  )
}

export default App
