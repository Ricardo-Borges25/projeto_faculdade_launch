const { isEmail, isDocument, required } = require('./validators');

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
  if (!Number.isFinite(Number(body.preco)) || Number(body.preco) <= 0) errors.push('Preço precisa ser maior que zero.');
  if (!Number.isInteger(Number(body.estoque ?? 0)) || Number(body.estoque ?? 0) < 0) errors.push('Estoque não pode ser negativo.');
  return errors;
}

module.exports = { validateCliente, validateCategoria, validateProduto };
