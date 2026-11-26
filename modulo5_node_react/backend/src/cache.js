const Redis = require('ioredis');
const url = process.env.REDIS_URL || 'redis://localhost:6379';
const opcoes = { connectTimeout: 1000, commandTimeout: 800, maxRetriesPerRequest: 0, enableOfflineQueue: false };
const redis = new Redis(url, opcoes);
const assinante = new Redis(url, { ...opcoes, commandTimeout: undefined });
const canal = 'cadastros:eventos';
const ttl = 60;
const chave = tabela => `cadastros:${tabela}`;
for (const conexao of [redis, assinante]) conexao.on('error', erro => console.warn('redis:', erro.message));
assinante.on('ready', () => assinante.subscribe(canal).catch(erro => console.warn('subscribe:', erro.message)));
assinante.on('message', (canal, mensagem) => console.log(JSON.stringify({ evento: 'recebido', canal, mensagem })));

async function ler(tabela, consulta) {
  try {
    const dados = await redis.get(chave(tabela));
    if (dados !== null) return { dados: JSON.parse(dados), origem: 'HIT' };
  } catch (erro) {
    console.warn('cache leitura:', erro.message);
  }
  const dados = await consulta();
  try {
    await redis.set(chave(tabela), JSON.stringify(dados), 'EX', ttl);
  } catch (erro) {
    console.warn('cache escrita:', erro.message);
  }
  return { dados, origem: 'MISS' };
}

async function alterado(tabela, acao, id) {
  const chaves = [chave(tabela)];
  if (tabela === 'categorias') chaves.push(chave('produtos'));
  try {
    await redis.del(...chaves);
    console.log('cache invalidado:', chaves.join(', '));
    const mensagem = JSON.stringify({ tabela, acao, id });
    await redis.publish(canal, mensagem);
    console.log('evento publicado:', mensagem);
  } catch (erro) {
    console.warn('redis alteração:', erro.message);
  }
}

module.exports = { ler, alterado, redis };
