# Entrega contínua e runbook

## Estratégia

Deploy simples com Docker Compose. GitHub Actions valida DTOs, constrói imagens, sobe serviços e verifica o cache e os eventos. O job de deploy manual está desabilitado até configurar DEPLOY_ATIVO=true e secrets de SSH. O servidor deve ter o repositório clonado e Docker Compose. Antes de atualizar, fazer backup do banco, registrar o commit anterior e validar o ambiente. Não executar deploy automático com credenciais de demonstração nem expor a API sem autenticação.

## Incidente

1. Verificar `docker compose ps` e `curl http://localhost:8088/api/health`.
2. Consultar `docker compose logs --tail=100 backend nginx db redis`.
3. Se Redis falhar, verificar `docker compose exec redis redis-cli ping`; a API deve consultar o banco. Restaurar o serviço e limpar as chaves de cache caso necessário.
4. Se o banco falhar, verificar espaço em disco, logs e conexão. Não apagar o volume.
5. Se o deploy falhar, identificar o último commit funcional, fazer checkout desse commit e reconstruir os containers. Avaliar compatibilidade do banco antes do rollback.
6. Confirmar health, CRUD e cache. Registrar horário, causa, impacto e solução.

## Evidências a coletar

Executar `docker compose up -d --build` e `node scripts/validar.mjs`. Consultar `docker compose logs backend` e `docker compose exec redis redis-cli TTL cadastros:produtos` depois de abrir a lista de produtos. Capturar o cabeçalho X-Cache MISS/HIT no navegador ou com curl. Capturar os logs publicados/recebidos. Rodar `docker compose stop redis`, consultar API, depois `docker compose start redis` (teste de falha). Capturar quadro Jira com tarefas e estados reais, GitHub Actions e Swagger. Não usar dados reais de clientes na demonstração.
