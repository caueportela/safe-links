# SafeLink

**Sistema de análise de links suspeitos.** O SafeLink recebe uma URL, procura sinais de golpe na estrutura do endereço, consulta o VirusTotal e devolve um **índice de risco de 0 a 100** com os motivos da classificação.

> ⚠️ O índice é **indicativo**: vem de regras de avaliação, não de uma probabilidade comprovada de fraude. Se o VirusTotal não tiver registro de uma URL, isso **não** garante que ela seja segura.

Projeto Integrador VI-B, curso de Análise e Desenvolvimento de Sistemas, Católica de Pelotas (2026).

---

## Funcionalidades

- **Validação da URL** no frontend e de novo no backend (só `http://` e `https://`)
- **Análise local da URL**, com 5 verificações:

  | Verificação | Peso |
  |---|---|
  | Site sem HTTPS | +15 |
  | Endereço IP no lugar do nome do site (inclusive IPv6 e IP disfarçado) | +20 |
  | Link encurtado (bit.ly, tinyurl, encurtador.com.br…) | +10 |
  | Palavras comuns em golpes no endereço (`confirmar-pix`, `segunda-via-boleto`…) | +15 |
  | Nome de marca conhecida em domínio que não é o oficial (`itau-seguranca.xyz`) | +20 |

- **Consulta ao VirusTotal**: se algum dos motores de segurança acusar a URL, soma +70 (malicioso) ou +40 (suspeito)
- **Índice de risco de 0 a 100** com a lista de motivos em português
- **Cache de 24 horas**: uma URL analisada recentemente é devolvida do banco, sem nova consulta ao VirusTotal
- **Histórico** das últimas análises na tela
- **Modo claro e escuro**

### Classificação de risco

| Índice | Nível |
|---|---|
| 0 a 30 | Baixo |
| 31 a 60 | Moderado |
| 61 a 100 | Alto |

O índice é a soma dos pesos dos sinais encontrados, limitada a 100.

---

## Tecnologias

- **Backend:** Node.js 22+, Express 5, Prisma 7
- **Banco de dados:** PostgreSQL 17 (Docker)
- **Frontend:** React 19 + Vite
- **Segurança:** helmet, cors, express-rate-limit, zod
- **Fonte externa:** VirusTotal API v3

---

## Como funciona

```
Usuário ──► Frontend (React)
               │  POST /api/analyses { url }
               ▼
            Backend (Express)
               ├─ middlewares: helmet → CORS → rate limit → JSON (10kb)
               ├─ controller: valida a URL
               └─ service: já foi analisada nas últimas 24h?
                     ├─ sim → devolve do banco (cache)
                     └─ não → engine: heurísticas + VirusTotal → score
                                 └─ salva no PostgreSQL e devolve
```

---

## Estrutura

```
SafeLink/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma        # modelo do banco (tabela analyses)
│   │   └── migrations/
│   ├── src/
│   │   ├── app.js               # monta o Express (middlewares e rotas)
│   │   ├── server.js            # sobe o servidor
│   │   ├── config/env.js        # lê e valida as variáveis de ambiente (zod)
│   │   ├── db/prisma.js         # conexão com o banco
│   │   ├── modules/analysis/    # rotas, controller, service e repository das análises
│   │   └── engine/              # análise da URL: não depende de Express nem de banco
│   │       ├── index.js         # junta heurísticas + VirusTotal e calcula o score
│   │       ├── heuristics/      # as 5 verificações locais
│   │       └── providers/       # integração com o VirusTotal
│   ├── docker-compose.yml       # Postgres local
│   └── prisma.config.js
└── frontend/
    └── src/
        ├── App.jsx              # tela de análise, resultado e histórico
        └── services/api.js      # chamadas para a API
```

O `engine/` só recebe uma URL e devolve os sinais e o score. Quem chama o engine e salva o resultado é o service do módulo `analysis`, por isso o engine pode ser testado sem subir servidor nem banco.

---

## Como rodar localmente

### Pré-requisitos
- [Node.js](https://nodejs.org/) 22 ou superior
- [Docker](https://www.docker.com/) com Docker Compose
- Uma chave gratuita da API do [VirusTotal](https://www.virustotal.com/) (opcional: sem ela, a análise usa só as verificações locais)

### Backend (terminal 1)

```bash
cd backend

# 1. Criar o .env a partir do exemplo e preencher os valores
cp .env.example .env

# 2. Subir o Postgres
docker compose up -d

# 3. Instalar as dependências (o Prisma Client é gerado automaticamente)
npm install

# 4. Criar as tabelas
npm run db:migrate

# 5. Rodar a API
npm run dev
```

Para conferir, abra <http://localhost:3000/health>. A resposta deve ser `{"status":"ok"}`.

### Frontend (terminal 2)

```bash
cd frontend
npm install
npm run dev
```

Abra <http://localhost:5173>.

### Variáveis de ambiente do backend

Todas estão listadas em [`backend/.env.example`](backend/.env.example). A aplicação **não sobe** se faltar alguma obrigatória.

| Variável | Para que serve |
|---|---|
| `NODE_ENV` | `development`, `test` ou `production` |
| `PORT` | Porta da API (padrão `3000`) |
| `CORS_ORIGINS` | Origens do frontend que podem chamar a API, separadas por vírgula (`http://localhost:5173`) |
| `TRUST_PROXY_HOPS` | Quantidade de proxies na frente da API (`0` local) |
| `POSTGRES_USER` / `POSTGRES_PASSWORD` / `POSTGRES_DB` | Credenciais do Postgres local (lidas só na criação do volume) |
| `POSTGRES_PORT` / `PGDATA` | Porta e pasta de dados do Postgres no Docker |
| `DATABASE_URL` | String de conexão: `postgresql://USUARIO:SENHA@localhost:5432/BANCO` |
| `CACHE_TTL_HOURS` | Validade do cache de análises, em horas (padrão `24`) |
| `VIRUSTOTAL_API_KEY` | Chave da API do VirusTotal (opcional) |

No frontend, a variável opcional `VITE_API_URL` muda o endereço da API (padrão `http://localhost:3000/api`).

### Scripts do backend

| Comando | O que faz |
|---|---|
| `npm run dev` | Roda a API com reinício automático e carrega o `.env` |
| `npm start` | Roda a API sem reinício automático |
| `npm run db:migrate` | Cria e aplica migrations |
| `npm run db:deploy` | Aplica as migrations pendentes |
| `npm run db:studio` | Abre o Prisma Studio para visualizar os dados |

---

## API

| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/health` | Verifica se a API está no ar |
| `POST` | `/api/analyses` | Analisa uma URL |
| `GET` | `/api/analyses?page=1&limit=10` | Lista as análises salvas (paginado) |

**Exemplo** de `POST /api/analyses` com o corpo `{ "url": "http://itau-desbloqueio-conta.xyz/confirmar-pix" }`:

```json
{
  "url": "http://itau-desbloqueio-conta.xyz/confirmar-pix",
  "score": 50,
  "riskLevel": "MEDIUM",
  "signals": [
    { "code": "NO_HTTPS", "source": "heuristics", "weight": 15, "message": "O Site não usa HTTPS, conexão sem criptografia." },
    { "code": "SUSPICIOUS_KEYWORDS", "source": "heuristics", "weight": 15, "message": "O endereço contém expressões comuns em golpes de acesso e bloqueio de conta, cobrança e dívidas: desbloqueio-conta, confirmar-pix" },
    { "code": "BRAND_IN_DOMAIN", "source": "heuristics", "weight": 20, "message": "O domínio usa o nome de itau, mas não é um site oficial" }
  ],
  "createdAt": "2026-12-06T14:04:22.341Z",
  "cached": false
}
```

---

## Segurança

- **Sem acesso ao site analisado (SSRF):** o servidor **nunca abre a URL enviada pelo usuário**. Ela só é analisada como texto e consultada no VirusTotal.
- **VirusTotal só para consulta:** a URL é buscada com `GET`, nunca enviada para nova análise (envios ao VirusTotal ficam públicos).
- **Chave da API só no backend**, no `.env`, que não vai para o Git.
- **Middlewares:** helmet (cabeçalhos de segurança), CORS liberado só para o frontend, rate limit de 100 requisições a cada 15 minutos por IP e corpo limitado a 10kb.
- **Erros internos** não expõem detalhes do servidor na resposta.
- **Banco:** queries parametrizadas pelo Prisma, e o Postgres local só aceita conexões da própria máquina.
- **Na tela:** a URL analisada aparece como texto, nunca como link clicável.
- Se o VirusTotal estiver fora do ar, a análise continua só com as verificações locais.

---

## Equipe

- Biatrice de Leon Cantaluppi
- Cauê Bernardo Portela
- Víctor Lima Vieira

---

*Projeto acadêmico, sem fins comerciais.*
