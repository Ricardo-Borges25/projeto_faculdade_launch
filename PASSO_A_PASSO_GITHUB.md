# Passo a Passo para Enviar no GitHub

## 1. Criar o repositório

Entre no GitHub e crie um novo repositório, por exemplo:

```txt
projeto-faculdade-modulo-4-5
```

Não precisa criar README pelo GitHub, porque este projeto já possui README.

## 2. Abrir o terminal na pasta do projeto

Entre na pasta raiz:

```bash
cd projeto_faculdade_launch
```

## 3. Inicializar Git

```bash
git init
```

## 4. Adicionar os arquivos

```bash
git add .
```

## 5. Criar o commit

```bash
git commit -m "Projeto Faculdade Modulo 4 e 5"
```

## 6. Renomear branch para main

```bash
git branch -M main
```

## 7. Conectar com o GitHub

Troque o link abaixo pelo link do seu repositório:

```bash
git remote add origin https://github.com/SEU_USUARIO/projeto-faculdade-modulo-4-5.git
```

## 8. Enviar para o GitHub

```bash
git push -u origin main
```

## 9. Conferir no GitHub

Confira se estes arquivos aparecem:

```txt
README.md
sql/banco.sql
docker-compose.yml
modulo4_php_admin/
modulo5_node_react/
```
