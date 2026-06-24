function apenasNumeros(valor) {
    return String(valor || '').replace(/\D/g, '');
}

function validarCPF(cpf) {
    cpf = apenasNumeros(cpf);
    if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;

    for (let t = 9; t < 11; t++) {
        let soma = 0;
        for (let c = 0; c < t; c++) {
            soma += Number(cpf[c]) * ((t + 1) - c);
        }
        let digito = ((10 * soma) % 11) % 10;
        if (Number(cpf[t]) !== digito) return false;
    }
    return true;
}

function validarCNPJ(cnpj) {
    cnpj = apenasNumeros(cnpj);
    if (cnpj.length !== 14 || /^(\d)\1{13}$/.test(cnpj)) return false;

    const calc = (base, pesos) => {
        const soma = base.split('').reduce((acc, num, i) => acc + Number(num) * pesos[i], 0);
        const resto = soma % 11;
        return resto < 2 ? 0 : 11 - resto;
    };

    const peso1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    const peso2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    const d1 = calc(cnpj.slice(0, 12), peso1);
    const d2 = calc(cnpj.slice(0, 12) + d1, peso2);
    return cnpj.endsWith(`${d1}${d2}`);
}

function validarDocumento(valor) {
    const numero = apenasNumeros(valor);
    if (numero.length === 11) return validarCPF(numero);
    if (numero.length === 14) return validarCNPJ(numero);
    return false;
}

function validarEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

function marcarErro(campo, erro = true) {
    if (!campo) return;
    campo.classList.toggle('erro-campo', erro);
}

document.querySelectorAll('form[data-validar="true"]').forEach((form) => {
    form.addEventListener('submit', (event) => {
        const erros = [];

        form.querySelectorAll('[data-required="true"]').forEach((campo) => {
            const vazio = !String(campo.value || '').trim();
            marcarErro(campo, vazio);
            if (vazio) erros.push(`O campo ${campo.dataset.label || campo.name} é obrigatório.`);
        });

        form.querySelectorAll('[data-email="true"]').forEach((campo) => {
            const invalido = campo.value && !validarEmail(campo.value);
            marcarErro(campo, invalido);
            if (invalido) erros.push('Informe um e-mail válido.');
        });

        form.querySelectorAll('[data-documento="true"]').forEach((campo) => {
            const invalido = campo.value && !validarDocumento(campo.value);
            marcarErro(campo, invalido);
            if (invalido) erros.push('Informe um CPF ou CNPJ válido.');
        });

        if (erros.length > 0) {
            event.preventDefault();
            alert(erros.join('\n'));
        }
    });
});

document.querySelectorAll('[data-documento="true"]').forEach((campo) => {
    campo.addEventListener('input', () => {
        const n = apenasNumeros(campo.value);
        if (n.length <= 11) {
            campo.value = n
                .replace(/(\d{3})(\d)/, '$1.$2')
                .replace(/(\d{3})(\d)/, '$1.$2')
                .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
        } else {
            campo.value = n
                .replace(/(\d{2})(\d)/, '$1.$2')
                .replace(/(\d{3})(\d)/, '$1.$2')
                .replace(/(\d{3})(\d)/, '$1/$2')
                .replace(/(\d{4})(\d{1,2})$/, '$1-$2');
        }
    });
});
