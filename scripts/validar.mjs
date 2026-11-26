import assert from 'node:assert/strict';
const base = process.env.API_URL || 'http://localhost:8088/api';
async function chama(rota, metodo = 'GET', dados) {
  const res = await fetch(base + rota, { method: metodo, headers: { 'Content-Type': 'application/json' }, body: dados ? JSON.stringify(dados) : undefined });
  const json = await res.json();
  assert.equal(res.ok, true, JSON.stringify(json));
  return { dados: json.data, cache: res.headers.get('x-cache') };
}
await chama('/health');
const nome = `Categoria validação ${Date.now()}`;
const { dados: { id } } = await chama('/categorias', 'POST', { nome });
try {
  assert.equal((await chama('/categorias')).cache, 'MISS');
  assert.equal((await chama('/categorias')).cache, 'HIT');
  await chama('/categorias/' + id, 'PUT', { nome: nome + ' editada' });
  const consulta = await chama('/categorias');
  assert.equal(consulta.cache, 'MISS');
  assert.ok(consulta.dados.some(item => item.id === id && item.nome === nome + ' editada'));
  assert.equal((await chama('/categorias')).cache, 'HIT');
  console.log('Cache MISS → HIT → atualização → MISS → HIT confirmado.');
} finally {
  await chama('/categorias/' + id, 'DELETE');
}
