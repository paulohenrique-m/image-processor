# AGENTS.md (modelo para projetos-alvo)

## Sobre o projeto
Uma aplicação full‑stack que recebe uploads de imagens, enfileira-as no RabbitMQ, processa-as com Sharp em um worker e disponibiliza atualizações em tempo real via WebSocket. Stack: Node.js, Express, React, Docker, RabbitMQ, Sharp, amqplib.

## Comandos
- instalar: docker compose up -d --build
- build: docker compose build
- lint: npm run lint (executar em cada serviço)
- testes: npm test (executar em backend e worker)

## Escopo
- Altere somente o que o pedido exige.
- Se o pedido citar arquivos ou pastas, não mexa fora deles.
- Um pedido por vez; se parecer grande, proponha dividir antes de editar.

## Proibições
- Não altere `.env*`, lockfiles, CI (`.github/**`) nem migrations sem pedido explícito.
- Não adicione dependências sem pedido explícito.
- Não remova arquivos nem testes existentes.
- Não deixe `console.log`, `debugger`, `print` de depuração ou código comentado.

## Convenções
- Código ES6+ em JavaScript (ou TypeScript nos serviços backend e worker).
- Estrutura de pastas conforme descrita no README: `frontend/`, `backend/`, `worker/`.
- Uso de `import`/`export` (ES modules).
- Formatação com Prettier, linting com ESLint + Prettier.
- Configurações de ambiente via arquivos `.env` em cada diretório.
- Dockerfile em cada serviço para build e deploy.
- Testes com Jest (backend e worker) e React Testing Library (frontend).
