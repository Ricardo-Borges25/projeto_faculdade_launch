require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const pool = require('./db');
const { isEmail, isDocument, required } = require('./validators');

const app = express();
const port = Number(process.env.PORT || 3001);

app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '1mb' }));
app.use(rateLimit({ windowMs: 60 * 1000, max: 120 }));

function ok(res, data = null, message = 'OK') {
  return res.json({ success: true, message, data });
}

function fail(res, status, message, errors = []) {
  return res.status(status).json({ success: false, message, errors });
}

function validateCliente(body) {
  const errors = [];
  if (!required(body.nome)) errors.push('Nome é obrigatório.');
  if (!isEmail(body.email)) errors.push('E-mail inválido.');
  if (!isDocument(body.documento)) errors.push('CPF ou CNPJ inválido.');
  return errors;
}

function validateCategoria(body) {
  const errors = [];
  if (!required(body.nome)) errors.push('Nome é obrigatório.');
  return errors;
}

function validateProduto(body) {
  const errors = [];
  if (!required(body.nome)) errors.push('Nome é obrigatório.');
  if (Number(body.preco) <= 0) errors.push('Preço precisa ser maior que zero.');
  if (Number(body.estoque) < 0) errors.push('Estoque não pode ser negativo.');
  return errors;
}

app.get('/api/health', async (_req, res) => {
  const [rows] = await pool.query('SELECT NOW() AS agora');
  return ok(res, { status: 'online', banco: rows[0].agora });
});

// CLIENTES
app.get('/api/clientes', async (_req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM clientes ORDER BY id DESC');
    ok(res, rows);
  } catch (error) {
    next(error);
  }
});

app.post('/api/clientes', async (req, res, next) => {
  try {
    const errors = validateCliente(req.body);
    if (errors.length) return fail(res, 422, 'Dados inválidos.', errors);

    const { nome, email, documento, telefone = '', ativo = 1 } = req.body;
    const [result] = await pool.query(
      'INSERT INTO clientes (nome, email, documento, telefone, ativo) VALUES (?, ?, ?, ?, ?)',
      [nome.trim(), email.trim(), documento.trim(), telefone.trim(), ativo ? 1 : 0],
    );
    ok(res, { id: result.insertId }, 'Cliente cadastrado com sucesso.');
  } catch (error) {
    next(error);
  }
});

app.put('/api/clientes/:id', async (req, res, next) => {
  try {
    const errors = validateCliente(req.body);
    if (errors.length) return fail(res, 422, 'Dados inválidos.', errors);

    const { nome, email, documento, telefone = '', ativo = 1 } = req.body;
    await pool.query(
      'UPDATE clientes SET nome=?, email=?, documento=?, telefone=?, ativo=? WHERE id=?',
      [nome.trim(), email.trim(), documento.trim(), telefone.trim(), ativo ? 1 : 0, req.params.id],
    );
    ok(res, null, 'Cliente atualizado com sucesso.');
  } catch (error) {
    next(error);
  }
});

app.delete('/api/clientes/:id', async (req, res, next) => {
  try {
    await pool.query('DELETE FROM clientes WHERE id=?', [req.params.id]);
    ok(res, null, 'Cliente excluído com sucesso.');
  } catch (error) {
    next(error);
  }
});

// CATEGORIAS
app.get('/api/categorias', async (_req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM categorias ORDER BY id DESC');
    ok(res, rows);
  } catch (error) {
    next(error);
  }
});

app.post('/api/categorias', async (req, res, next) => {
  try {
    const errors = validateCategoria(req.body);
    if (errors.length) return fail(res, 422, 'Dados inválidos.', errors);

    const { nome, descricao = '', ativo = 1 } = req.body;
    const [result] = await pool.query(
      'INSERT INTO categorias (nome, descricao, ativo) VALUES (?, ?, ?)',
      [nome.trim(), descricao.trim(), ativo ? 1 : 0],
    );
    ok(res, { id: result.insertId }, 'Categoria cadastrada com sucesso.');
  } catch (error) {
    next(error);
  }
});

app.put('/api/categorias/:id', async (req, res, next) => {
  try {
    const errors = validateCategoria(req.body);
    if (errors.length) return fail(res, 422, 'Dados inválidos.', errors);

    const { nome, descricao = '', ativo = 1 } = req.body;
    await pool.query(
      'UPDATE categorias SET nome=?, descricao=?, ativo=? WHERE id=?',
      [nome.trim(), descricao.trim(), ativo ? 1 : 0, req.params.id],
    );
    ok(res, null, 'Categoria atualizada com sucesso.');
  } catch (error) {
    next(error);
  }
});

app.delete('/api/categorias/:id', async (req, res, next) => {
  try {
    await pool.query('DELETE FROM categorias WHERE id=?', [req.params.id]);
    ok(res, null, 'Categoria excluída com sucesso.');
  } catch (error) {
    next(error);
  }
});

// PRODUTOS
app.get('/api/produtos', async (_req, res, next) => {
  try {
    const [rows] = await pool.query(`
      SELECT p.*, c.nome AS categoria_nome
      FROM produtos p
      LEFT JOIN categorias c ON c.id = p.categoria_id
      ORDER BY p.id DESC
    `);
    ok(res, rows);
  } catch (error) {
    next(error);
  }
});

app.post('/api/produtos', async (req, res, next) => {
  try {
    const errors = validateProduto(req.body);
    if (errors.length) return fail(res, 422, 'Dados inválidos.', errors);

    const { categoria_id = null, nome, descricao = '', preco, estoque = 0, ativo = 1 } = req.body;
    const [result] = await pool.query(
      'INSERT INTO produtos (categoria_id, nome, descricao, preco, estoque, ativo) VALUES (?, ?, ?, ?, ?, ?)',
      [categoria_id || null, nome.trim(), descricao.trim(), Number(preco), Number(estoque), ativo ? 1 : 0],
    );
    ok(res, { id: result.insertId }, 'Produto cadastrado com sucesso.');
  } catch (error) {
    next(error);
  }
});

app.put('/api/produtos/:id', async (req, res, next) => {
  try {
    const errors = validateProduto(req.body);
    if (errors.length) return fail(res, 422, 'Dados inválidos.', errors);

    const { categoria_id = null, nome, descricao = '', preco, estoque = 0, ativo = 1 } = req.body;
    await pool.query(
      'UPDATE produtos SET categoria_id=?, nome=?, descricao=?, preco=?, estoque=?, ativo=? WHERE id=?',
      [categoria_id || null, nome.trim(), descricao.trim(), Number(preco), Number(estoque), ativo ? 1 : 0, req.params.id],
    );
    ok(res, null, 'Produto atualizado com sucesso.');
  } catch (error) {
    next(error);
  }
});

app.delete('/api/produtos/:id', async (req, res, next) => {
  try {
    await pool.query('DELETE FROM produtos WHERE id=?', [req.params.id]);
    ok(res, null, 'Produto excluído com sucesso.');
  } catch (error) {
    next(error);
  }
});

app.use((req, res) => {
  fail(res, 404, 'Rota não encontrada.');
});

app.use((error, _req, res, _next) => {
  console.error(error);
  fail(res, 500, 'Erro interno do servidor.', [error.message]);
});

app.listen(port, '0.0.0.0', () => {
  console.log(`API rodando em http://localhost:${port}`);
});
