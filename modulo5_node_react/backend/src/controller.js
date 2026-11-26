const pool = require('./db');
const cache = require('./cache');
const { validateCliente, validateCategoria, validateProduto } = require('./dto');

module.exports = function (app, ok, fail) {
  app.get('/api/clientes', async (_req, res, next) => {
    try {
      const { dados, origem } = await cache.ler('clientes', async () => {
        const [rows] = await pool.query('SELECT * FROM clientes ORDER BY id DESC');
        return rows;
      });
      res.set('X-Cache', origem);
      ok(res, dados);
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
      await cache.alterado('clientes', 'criado', result.insertId);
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
      await cache.alterado('clientes', 'atualizado', req.params.id);
      ok(res, null, 'Cliente atualizado com sucesso.');
    } catch (error) {
      next(error);
    }
  });

  app.delete('/api/clientes/:id', async (req, res, next) => {
    try {
      await pool.query('DELETE FROM clientes WHERE id=?', [req.params.id]);
      await cache.alterado('clientes', 'excluido', req.params.id);
      ok(res, null, 'Cliente excluído com sucesso.');
    } catch (error) {
      next(error);
    }
  });

  app.get('/api/categorias', async (_req, res, next) => {
    try {
      const { dados, origem } = await cache.ler('categorias', async () => {
        const [rows] = await pool.query('SELECT * FROM categorias ORDER BY id DESC');
        return rows;
      });
      res.set('X-Cache', origem);
      ok(res, dados);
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
      await cache.alterado('categorias', 'criado', result.insertId);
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
      await cache.alterado('categorias', 'atualizado', req.params.id);
      ok(res, null, 'Categoria atualizada com sucesso.');
    } catch (error) {
      next(error);
    }
  });

  app.delete('/api/categorias/:id', async (req, res, next) => {
    try {
      await pool.query('DELETE FROM categorias WHERE id=?', [req.params.id]);
      await cache.alterado('categorias', 'excluido', req.params.id);
      ok(res, null, 'Categoria excluída com sucesso.');
    } catch (error) {
      next(error);
    }
  });

  app.get('/api/produtos', async (_req, res, next) => {
    try {
      const { dados, origem } = await cache.ler('produtos', async () => {
        const [rows] = await pool.query(`
        SELECT p.*, c.nome AS categoria_nome
        FROM produtos p
        LEFT JOIN categorias c ON c.id = p.categoria_id
        ORDER BY p.id DESC
      `);
        return rows;
      });
      res.set('X-Cache', origem);
      ok(res, dados);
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
      await cache.alterado('produtos', 'criado', result.insertId);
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
      await cache.alterado('produtos', 'atualizado', req.params.id);
      ok(res, null, 'Produto atualizado com sucesso.');
    } catch (error) {
      next(error);
    }
  });

  app.delete('/api/produtos/:id', async (req, res, next) => {
    try {
      await pool.query('DELETE FROM produtos WHERE id=?', [req.params.id]);
      await cache.alterado('produtos', 'excluido', req.params.id);
      ok(res, null, 'Produto excluído com sucesso.');
    } catch (error) {
      next(error);
    }
  });

};
