CREATE DATABASE IF NOT EXISTS faculdade_crud
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE faculdade_crud;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS produtos;
DROP TABLE IF EXISTS servicos;
DROP TABLE IF EXISTS clientes;
DROP TABLE IF EXISTS categorias;
DROP TABLE IF EXISTS usuarios;
SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  senha VARCHAR(255) NOT NULL,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE clientes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(120) NOT NULL,
  email VARCHAR(150) NOT NULL,
  documento VARCHAR(20) NOT NULL,
  telefone VARCHAR(30),
  ativo TINYINT(1) NOT NULL DEFAULT 1,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE categorias (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(100) NOT NULL UNIQUE,
  descricao TEXT,
  ativo TINYINT(1) NOT NULL DEFAULT 1,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE produtos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  categoria_id INT NULL,
  nome VARCHAR(120) NOT NULL,
  descricao TEXT,
  preco DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  estoque INT NOT NULL DEFAULT 0,
  ativo TINYINT(1) NOT NULL DEFAULT 1,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_produtos_categorias FOREIGN KEY (categoria_id)
    REFERENCES categorias(id)
    ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE servicos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(120) NOT NULL,
  descricao TEXT,
  valor DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  prazo_dias INT NOT NULL DEFAULT 1,
  ativo TINYINT(1) NOT NULL DEFAULT 1,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO usuarios (nome, email, senha) VALUES
('Administrador', 'admin@faculdade.com', '$2y$12$0wTRDdImJk/DinGzRSh2CuR12X1Q1x3XMM6QLq6oHe8Sztf7zoz/K');

INSERT INTO categorias (nome, descricao, ativo) VALUES
('Sistemas Web', 'Projetos desenvolvidos para web', 1),
('Aplicativos', 'Aplicações mobile e integrações', 1),
('Consultoria', 'Serviços de suporte e consultoria', 1);

INSERT INTO clientes (nome, email, documento, telefone, ativo) VALUES
('Cliente Exemplo CPF', 'cliente.cpf@email.com', '529.982.247-25', '(44) 99999-0001', 1),
('Empresa Exemplo LTDA', 'contato@empresa.com', '04.252.011/0001-10', '(44) 3333-0000', 1);

INSERT INTO produtos (categoria_id, nome, descricao, preco, estoque, ativo) VALUES
(1, 'Site Institucional', 'Site responsivo para apresentação de empresas.', 1200.00, 5, 1),
(1, 'Sistema Administrativo', 'Sistema com painel, cadastro e relatórios.', 2500.00, 3, 1),
(2, 'Aplicativo Mobile', 'Aplicativo Android/iOS integrado com API.', 4500.00, 2, 1);

INSERT INTO servicos (nome, descricao, valor, prazo_dias, ativo) VALUES
('Manutenção Mensal', 'Suporte técnico e pequenas melhorias mensais.', 199.90, 30, 1),
('Hospedagem Gerenciada', 'Hospedagem com monitoramento e backups.', 89.90, 30, 1),
('Treinamento de Usuários', 'Treinamento para uso do sistema administrativo.', 350.00, 2, 1);
