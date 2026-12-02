# SafeLink — Frontend

Interface inicial do SafeLink, feita com React e Vite. A página apresenta o campo para preparar uma consulta, as etapas de análise e a classificação de risco.

## Executar localmente

```bash
npm install
npm run dev
```

## Estado atual

A página já tem layout responsivo e validação básica do endereço digitado. O envio ainda não consulta o backend, bases de reputação ou calcula um índice. O arquivo src/services/api.js está reservado para conectar a interface ao serviço quando a API estiver pronta.
