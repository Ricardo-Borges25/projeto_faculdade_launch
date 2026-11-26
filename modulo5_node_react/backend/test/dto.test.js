const test = require('node:test');
const assert = require('node:assert/strict');
const { validateCliente, validateProduto, validateCategoria } = require('../src/dto');
test('cliente válido', () => assert.deepEqual(validateCliente({ nome: 'Ana', email: 'ana@empresa.com.br', documento: '52998224725' }), []));
test('cliente inválido', () => assert.equal(validateCliente({}).length, 3));
test('produto inválido', () => assert.equal(validateProduto({ nome: 'Suporte', preco: 'abc', estoque: -1 }).length, 2));
test('produto válido', () => assert.deepEqual(validateProduto({ nome: 'Suporte', preco: 50, estoque: 0 }), []));
test('categoria sem nome', () => assert.equal(validateCategoria({}).length, 1));
