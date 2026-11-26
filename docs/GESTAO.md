# Gestão do projeto — módulo 8

## Cynefin

Classificação: complicado. As soluções são conhecidas, mas demandam análise técnica: o cache precisa acompanhar alterações de dois sistemas, e a integração entre containers deve ser verificada. Não se trata de cenário caótico. Uma abordagem ágil com Kanban permite validar uma entrega por vez sem exigir cerimônias de uma equipe grande.

## Quadro Jira

Fluxo: A fazer → Em andamento → Em revisão → Concluído. O CSV `jira.csv` contém o backlog sugerido para importação. Atribuir os itens ao responsável real no Jira e atualizar os estados de acordo com o trabalho feito. O arquivo não substitui o quadro real nem comprova uso da ferramenta.

## Product Backlog

| ID | História / tarefa | Aceite |
|---|---|---|
| M8-01 | Como operador, quero consultar cadastros rapidamente. | Primeira consulta MISS, segunda HIT, TTL de 60 s. |
| M8-02 | Como operador, quero ver alterações logo após salvar. | PUT invalida a lista e a leitura seguinte traz o valor novo. |
| M8-03 | Como desenvolvedor, quero acompanhar eventos. | Log publicado e recebido após CRUD. |
| M8-04 | Como desenvolvedor, quero executar a aplicação por um endereço. | Nginx encaminha interface e API; health retorna 200. |
| M8-05 | Como integrador, quero conhecer os endpoints. | Swagger acessível e operações documentadas. |
| M8-06 | Como mantenedor, quero detectar regressões. | Pipeline executa testes e integração. |
| M8-07 | Como mantenedor, quero evitar cache antigo após alteração no PHP. | Gravação PHP invalida a lista correspondente. |
| M8-08 | Como aluno, quero comprovar a execução. | Capturas reais do Jira, Swagger, tela e logs. |
| M8-09 | Corrigir tratamento de valor decimal no PHP. | 199.90 mantém os centavos no cadastro. |

## Versões

- 1.0.0: base dos módulos 4 e 5.
- 2.0.0: versão proposta para módulo 8, Redis, proxy, documentação e pipeline.
- 2.0.1: reservada para correções identificadas na validação.

Criar tags no Git após testar cada versão. Não há alegação de sprints ou releases publicados anteriormente além da base existente.
