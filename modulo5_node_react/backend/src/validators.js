function onlyNumbers(value) {
  return String(value || '').replace(/\D/g, '');
}

function isEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

function isCPF(value) {
  const cpf = onlyNumbers(value);
  if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;

  for (let t = 9; t < 11; t += 1) {
    let sum = 0;
    for (let c = 0; c < t; c += 1) {
      sum += Number(cpf[c]) * ((t + 1) - c);
    }
    const digit = ((10 * sum) % 11) % 10;
    if (Number(cpf[t]) !== digit) return false;
  }
  return true;
}

function isCNPJ(value) {
  const cnpj = onlyNumbers(value);
  if (cnpj.length !== 14 || /^(\d)\1{13}$/.test(cnpj)) return false;

  const calc = (base, weights) => {
    const sum = base.split('').reduce((acc, n, index) => acc + Number(n) * weights[index], 0);
    const rest = sum % 11;
    return rest < 2 ? 0 : 11 - rest;
  };

  const d1 = calc(cnpj.slice(0, 12), [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  const d2 = calc(cnpj.slice(0, 12) + d1, [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  return cnpj.endsWith(`${d1}${d2}`);
}

function isDocument(value) {
  const number = onlyNumbers(value);
  if (number.length === 11) return isCPF(number);
  if (number.length === 14) return isCNPJ(number);
  return false;
}

function required(value) {
  return String(value ?? '').trim() !== '';
}

module.exports = { onlyNumbers, isEmail, isCPF, isCNPJ, isDocument, required };
