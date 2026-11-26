# Projeto Faculdade — Módulo 4 e Módulo 5

Projeto completo para entrega acadêmica, contendo:

- **Módulo 4:** sistema administrativo em **PHP + MySQL/MariaDB**.
- **Módulo 5:** aplicação **ReactJS + NodeJS + MariaDB**.
- **Docker:** containers para banco de dados, PHP administrativo, back-end Node e front-end React.
- **SQL:** arquivo `sql/banco.sql` para criação do banco, tabelas e dados iniciais.

---

## Requisitos atendidos

### Módulo 4 — PHP

Sistema administrativo com login, banco MySQL/MariaDB e CRUDs completos:

1. Clientes
2. Categorias
3. Produtos
4. Serviços

Também possui:

- Listagem, cadastro, edição e exclusão.
- Validação JavaScript no front-end.
- Validação PHP no back-end.
- Validação de CPF.
- Validação de CNPJ.
- Validação de e-mail.
- Validação de campos obrigatórios.
- Prepared statements com PDO.
- Token CSRF em formulários.
- Senha protegida com `password_hash`.

### Módulo 5 — ReactJS + NodeJS

Aplicação full-stack com:

1. Front-end em ReactJS/Vite.
2. Back-end em NodeJS/Express.
3. Banco MariaDB.
4. CRUDs completos no back-end:
   - Clientes
   - Categorias
   - Produtos
5. Validações no front-end e back-end:
   - CPF
   - CNPJ
   - E-mail
   - Campos obrigatórios
   - Preço e estoque
6. API REST.
7. Segurança básica com Helmet, CORS e rate limit.

### Docker

O `docker-compose.yml` sobe os serviços:

- `db`: MariaDB
- `php_admin`: painel PHP do Módulo 4
- `backend`: API NodeJS
- `frontend`: ReactJS

---

## Como rodar tudo com Docker

Na raiz do projeto, execute:

```bash
docker compose up --build
```

Depois acesse:

```txt
Módulo 4 PHP:      http://localhost:8080/login.php
Módulo 5 React:    http://localhost:5173
API NodeJS:        http://localhost:3001/api/health
MariaDB externo:   localhost:3307
```

Login padrão do painel PHP:

```txt
E-mail: admin@faculdade.com
Senha: 123456
```

Dados do banco no Docker:

```txt
Banco: faculdade_crud
Usuário: faculdade
Senha: faculdade123
Host interno Docker: db
Porta interna Docker: 3306
Porta externa: 3307
```

Caso altere o arquivo SQL e queira recriar o banco do zero:

```bash
docker compose down -v
docker compose up --build
```

---

## Como rodar o Módulo 4 sem Docker — XAMPP/WAMP

1. Importe o arquivo `sql/banco.sql` no phpMyAdmin.
2. Coloque a pasta `modulo4_php_admin` dentro do `htdocs`.
3. Ajuste os dados do banco em:

```txt
modulo4_php_admin/config/database.php
```

4. Acesse:

```txt
http://localhost/modulo4_php_admin/login.php
```

Login:

```txt
E-mail: admin@faculdade.com
Senha: 123456
```

---

## Como rodar o Módulo 5 sem Docker

### Back-end

```bash
cd modulo5_node_react/backend
cp .env.example .env
npm install
npm run dev
```

### Front-end

Em outro terminal:

```bash
cd modulo5_node_react/frontend
npm install
npm run dev
```

Acesse:

```txt
http://localhost:5173
```

---

## Como subir no GitHub

Na raiz do projeto:

```bash
git init
git add .
git commit -m "Projeto Faculdade Modulo 4 e 5"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/NOME_DO_REPOSITORIO.git
git push -u origin main
```

Antes de enviar, confira se o arquivo SQL está no repositório:

```txt
sql/banco.sql
```

---

## Estrutura principal

```txt
projeto_faculdade_launch/
├── sql/
│   └── banco.sql
├── modulo4_php_admin/
│   ├── clientes.php
│   ├── categorias.php
│   ├── produtos.php
│   ├── servicos.php
│   ├── login.php
│   └── assets/js/validacoes.js
├── modulo5_node_react/
│   ├── backend/src/server.js
│   └── frontend/src/App.jsx
├── docker-compose.yml
├── CHECKLIST_ENTREGA.md
├── PASSO_A_PASSO_GITHUB.md
└── COMO_APRESENTAR.md
```

---

## Observação para apresentação

O projeto foi montado para demonstrar domínio de CRUD, banco de dados, validações, API, front-end moderno e Docker. Antes de entregar, rode o sistema, tire prints das telas e leia o arquivo `COMO_APRESENTAR.md`.
