# Projeto Faculdade — Módulo 8

Evolução do sistema administrativo dos módulos 4 e 5. Mantém o painel PHP, os cadastros React e a API Node com MariaDB. A nova versão inclui Redis para cache e eventos, Nginx e Swagger.

## Executar

Requer Docker com Compose e Node.js 20+ para o script de teste.

```bash
docker compose up -d --build
```

- Sistema React: http://localhost:8088
- Swagger: http://localhost:8088/api/docs/
- Health: http://localhost:8088/api/health
- PHP original: http://localhost:8080/login.php

Login PHP de demonstração: `admin@faculdade.com` / `123456` (herdado da versão anterior). Portas ligadas à máquina local; credenciais e API sem autenticação própria são destinadas apenas à demonstração.

## Validar

```bash
cd modulo5_node_react/backend
npm test
cd ../..
node scripts/validar.mjs
docker compose logs backend
```

O script cria uma categoria temporária, verifica MISS/HIT, altera a categoria, confere invalidação e exclui o registro. O log do backend permite verificar publicação e recebimento de eventos. O Redis expira as listas em 60 segundos.

## Documentação

- [Arquitetura, C4, ADR, DDD e qualidade](docs/ARQUITETURA.md)
- [Gestão, Cynefin e backlog](docs/GESTAO.md)
- [CSV para importação no Jira](docs/jira.csv)
- [Deploy, incidentes e validação](docs/OPERACAO.md)
- [OpenAPI](modulo5_node_react/backend/src/openapi.json)
- [Documentação original](docs/README_MODULOS_4_5.md)

## Estado da entrega

Testes unitários de DTO executados. A execução integrada depende de Docker; evidências de Redis, Jira, GitHub Actions e publicação devem ser coletadas no ambiente real. Não remover o volume do banco para atualizar o projeto.
