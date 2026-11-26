# Arquitetura — módulo 8

O sistema mantém os cadastros comerciais dos módulos 4 e 5. A evolução concentra-se na API e na infraestrutura, sem substituir o banco ou a interface anterior.

## C4 — contexto

```mermaid
flowchart LR
    A[Operador administrativo] -->|Cadastros e consultas| S[Software de gestão comercial]
    S -->|Resultados e estado dos cadastros| A
```

## C4 — containers

```mermaid
flowchart TD
    U[Operador] --> N[Nginx - proxy reverso]
    U --> P[PHP administrativo - porta local 8080]
    N --> F[React - arquivos estáticos]
    N --> A[Node.js - API REST e assinante]
    A --> D[(MariaDB - dados)]
    P --> D
    A --> R[(Redis - cache e Pub/Sub)]
    P --> R
    R -->|Eventos| A
```

## ADR-01 — estilo arquitetural

Decisão: manter um back-end monolítico organizado por responsabilidades. A API usa controller, DTO, serviço de cache e acesso ao banco. O painel PHP é um legado independente. Alternativa: microsserviços; descartada nesta etapa por exigir mais infraestrutura e coordenação. Consequência: publicação simples, mas os módulos compartilham a mesma base.

## ADR-02 — banco

Decisão: manter MariaDB/InnoDB. Já existe esquema relacional e relacionamento entre categoria e produto. Uma migração para PostgreSQL não traria benefício suficiente neste escopo. Redis não substitui o banco; guarda resultados temporários e envia eventos. A persistência principal permanece no MariaDB.

## ADR-03 — cache e eventos

Cache-aside para as listas de clientes, categorias e produtos, TTL de 60 segundos. Alterações invalidam a chave correspondente; categorias também invalidam produtos. O Redis Pub/Sub comunica alterações ao assinante do Node. A entrega é volátil, não há garantia de reprocessamento. Eventos não são usados como registro financeiro ou auditoria permanente.

## Context Map e DDD

```mermaid
flowchart LR
    C[Contexto Clientes - domínio de apoio] -->|Compartilha infraestrutura| B[(MariaDB)]
    K[Contexto Catálogo - domínio principal] --> B
    S[Contexto Serviços - domínio de apoio] --> B
    I[Contexto Acesso - domínio genérico] --> B
    K -->|Eventos de cadastro| O[Observabilidade]
    C -->|Eventos de cadastro| O
```

- Catálogo: produtos, categorias, preços e estoque. Categoria e Produto são raízes de agregados distintos, relacionados pelo identificador da categoria. Produto mantém as regras de preço positivo e estoque inteiro não negativo.
- Clientes: cadastro de pessoa/empresa e contato. O agregado Cliente tem identidade própria. Documento e e-mail são candidatos a objetos de valor, atualmente tratados por validações de funções, não classes próprias.
- Serviços: cadastro e prazo dos serviços, mantidos no PHP.
- Acesso: autenticação e sessão do painel PHP. A API React continua sendo uma demonstração local sem autenticação própria; não deve ser aberta diretamente na internet.

No catálogo, os objetos de valor conceituais são Preço (decimal em reais) e Quantidade (inteiro não negativo). A API representa os valores por campos validados no DTO. As entidades são Produto e Categoria; o limite transacional é cada gravação SQL.

## Cenários de qualidade, SLI e SLO

| Cenário | Resposta esperada | Meta / SLI |
|---|---|---|
| Consulta repetida durante uso normal | Redis devolve lista | p95 < 300 ms; tempo em logs |
| Atualização de categoria | Próxima leitura sem concorrência busca banco | MISS após alteração; cabeçalho X-Cache |
| Redis indisponível | Consultas seguem pelo MariaDB | HTTP 200 se banco disponível |
| Banco indisponível | Health informa falha | HTTP 503 |
| Disponibilidade da API | Requisições válidas atendidas | 99% mensal; proporção sem 5xx |

Metas propostas, ainda sem medição de carga ou disponibilidade mensal.

## Resiliência e observabilidade

Timeout Redis de 800 ms por comando; conexão Redis de 1 s; conexão SQL de 3 s; proxy API de 10 s. Reconexão automática do Redis; sem repetição automática de gravações para evitar duplicidade. Fallback para SQL caso cache falhe. Circuit breaker não implementado, pois o cache é opcional e o timeout já limita a espera. Consultas simultâneas com gravações podem produzir dados antigos até o TTL; Pub/Sub pode perder mensagens durante desconexão.

Coletar status HTTP, latência, HIT/MISS, erro de Redis e eventos publicados/recebidos por logs do container. Avaliar volume de 5xx, p95 e taxa de acertos. Não registrar conteúdo completo dos clientes. Não há painel de métricas instalado nesta entrega.
