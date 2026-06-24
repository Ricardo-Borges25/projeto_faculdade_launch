# Como Apresentar o Projeto

## Explicação rápida

Este projeto foi dividido em dois módulos.

No **Módulo 4**, foi desenvolvido um sistema administrativo usando PHP e banco de dados MySQL/MariaDB. O sistema possui login e CRUDs completos de clientes, categorias, produtos e serviços. Também foram implementadas validações com JavaScript para CPF, CNPJ, e-mail e campos obrigatórios. No back-end PHP, os dados também são validados antes de serem salvos no banco.

No **Módulo 5**, foi criada uma aplicação full-stack usando ReactJS no front-end e NodeJS no back-end. O sistema possui uma API REST conectada ao banco MariaDB e CRUDs de clientes, categorias e produtos. As validações também foram feitas tanto no front-end quanto no back-end.

Além disso, o projeto possui Docker Compose, que sobe os containers de banco de dados, painel PHP, back-end NodeJS e front-end ReactJS.

## O que mostrar para o professor

1. Abrir o painel PHP em `http://localhost:8080/login.php`.
2. Fazer login com `admin@faculdade.com` e senha `123456`.
3. Mostrar o dashboard.
4. Mostrar os CRUDs de clientes, categorias, produtos e serviços.
5. Testar uma validação, por exemplo e-mail inválido ou CPF inválido.
6. Abrir o React em `http://localhost:5173`.
7. Mostrar o dashboard React.
8. Mostrar os CRUDs de clientes, categorias e produtos.
9. Abrir a API em `http://localhost:3001/api/health`.
10. Mostrar o arquivo `sql/banco.sql` no GitHub.
11. Mostrar o arquivo `docker-compose.yml`.

## Frase pronta para explicar Docker

O Docker Compose foi utilizado para padronizar a execução do projeto. Com apenas um comando, são criados os containers do banco MariaDB, painel PHP, API NodeJS e front-end ReactJS. Isso facilita a execução em qualquer computador sem precisar configurar cada serviço manualmente.

## Frase pronta para explicar segurança

O projeto possui alguns cuidados básicos de segurança, como uso de prepared statements no PHP, token CSRF nos formulários, validações no front-end e no back-end, senha criptografada com `password_hash`, além de Helmet, CORS e rate limit na API NodeJS.
