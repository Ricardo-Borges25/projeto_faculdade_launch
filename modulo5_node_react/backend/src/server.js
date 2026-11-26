require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const pool = require('./db');
const cache = require('./cache');
const swagger = require('swagger-ui-express');
const openapi = require('./openapi.json');

const app = express();
const port = Number(process.env.PORT || 3001);

app.set('trust proxy', 1);
app.use('/api/docs', swagger.serve, swagger.setup(openapi));
app.get('/api/openapi.json', (_req, res) => res.json(openapi));
app.use(helmet());
app.use((req, res, next) => {
  const inicio = Date.now();
  res.on('finish', () => console.log(JSON.stringify({ metodo: req.method, rota: req.path, status: res.statusCode, ms: Date.now() - inicio, cache: res.get('X-Cache') })));
  next();
});
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '1mb' }));
app.use(rateLimit({ windowMs: 60 * 1000, max: 120 }));

function ok(res, data = null, message = 'OK') {
  return res.json({ success: true, message, data });
}

function fail(res, status, message, errors = []) {
  return res.status(status).json({ success: false, message, errors });
}

app.get('/api/health', async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT NOW() AS agora');
    return ok(res, { status: 'online', banco: rows[0].agora, redis: cache.redis.status });
  } catch (erro) {
    return fail(res, 503, 'Banco indisponível.');
  }
});

require('./controller')(app, ok, fail);

app.use((req, res) => {
  fail(res, 404, 'Rota não encontrada.');
});

app.use((error, _req, res, _next) => {
  console.error(error);
  if (error.code === 'ER_DUP_ENTRY') return fail(res, 409, 'Registro duplicado.');
  if (error.code === 'ER_NO_REFERENCED_ROW_2') return fail(res, 422, 'Categoria inexistente.');
  fail(res, 500, 'Erro interno do servidor.');
});

app.listen(port, '0.0.0.0', () => {
  console.log(`API rodando em http://localhost:${port}`);
});
