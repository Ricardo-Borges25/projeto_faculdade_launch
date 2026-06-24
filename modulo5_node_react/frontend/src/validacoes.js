export function onlyNumbers(value) {
  return String(value || '').replace(/\D/g, '');
}

export function isEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

export function isCPF(value) {
  const cpf = onlyNumbers(value);
  if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;

  for (let t = 9; t < 11; t += 1) {
    let sum = 0;
    for (let c = 0; c < t; c += 1) sum += Number(cpf[c]) * ((t + 1) - c);
    const digit = ((10 * sum) % 11) % 10;
    if (Number(cpf[t]) !== digit) return false;
  }
  return true;
}

export function isCNPJ(value) {
  const cnpj = onlyNumbers(value);
  if (cnpj.length !== 14 || /^(\d)\1{13}$/.test(cnpj)) return false;

  const calc = (base, weights) => {
    const sum = base.split('').reduce((acc, n, i) => acc + Number(n) * weights[i], 0);
    const rest = sum % 11;
    return rest < 2 ? 0 : 11 - rest;
  };

  const d1 = calc(cnpj.slice(0, 12), [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  const d2 = calc(cnpj.slice(0, 12) + d1, [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  return cnpj.endsWith(`${d1}${d2}`);
}

export function isDocument(value) {
  const number = onlyNumbers(value);
  if (number.length === 11) return isCPF(number);
  if (number.length === 14) return isCNPJ(number);
  return false;
}

export function validateCliente(form) {
  const errors = [];
  if (!form.nome.trim()) errors.push('Nome é obrigatório.');
  if (!isEmail(form.email)) errors.push('E-mail inválido.');
  if (!isDocument(form.documento)) errors.push('CPF/CNPJ inválido.');
  return errors;
}

export function validateCategoria(form) {
  const errors = [];
  if (!form.nome.trim()) errors.push('Nome é obrigatório.');
  return errors;
}

export function validateProduto(form) {
  const errors = [];
  if (!form.nome.trim()) errors.push('Nome é obrigatório.');
  if (Number(form.preco) <= 0) errors.push('Preço precisa ser maior que zero.');
  if (Number(form.estoque) < 0) errors.push('Estoque não pode ser negativo.');
  return errors;
}
