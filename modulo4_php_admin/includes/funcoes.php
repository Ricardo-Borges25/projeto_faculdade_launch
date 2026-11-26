<?php

declare(strict_types=1);

if (session_status() !== PHP_SESSION_ACTIVE) {
    session_start();
}

require_once __DIR__ . '/../config/database.php';

function e(string|int|float|null $valor): string
{
    return htmlspecialchars((string)$valor, ENT_QUOTES, 'UTF-8');
}

function usuario_logado(): bool
{
    return !empty($_SESSION['usuario_id']);
}

function exigir_login(): void
{
    if (!usuario_logado()) {
        header('Location: login.php');
        exit;
    }
}

function csrf_token(): string
{
    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf_token'];
}

function validar_csrf(): void
{
    $token = $_POST['csrf_token'] ?? '';
    if (!$token || !hash_equals($_SESSION['csrf_token'] ?? '', $token)) {
        die('Token de segurança inválido.');
    }
}

function flash(string $tipo, string $mensagem): void
{
    $_SESSION['flash'] = ['tipo' => $tipo, 'mensagem' => $mensagem];
}

function mostrar_flash(): void
{
    if (!empty($_SESSION['flash'])) {
        $f = $_SESSION['flash'];
        unset($_SESSION['flash']);
        echo '<div class="alert alert-' . e($f['tipo']) . '">' . e($f['mensagem']) . '</div>';
    }
}

function somente_numeros(string $valor): string
{
    return preg_replace('/\D+/', '', $valor) ?? '';
}

function validar_cpf(string $cpf): bool
{
    $cpf = somente_numeros($cpf);
    if (strlen($cpf) !== 11 || preg_match('/^(\d)\1{10}$/', $cpf)) {
        return false;
    }

    for ($t = 9; $t < 11; $t++) {
        $soma = 0;
        for ($c = 0; $c < $t; $c++) {
            $soma += (int)$cpf[$c] * (($t + 1) - $c);
        }
        $digito = ((10 * $soma) % 11) % 10;
        if ((int)$cpf[$t] !== $digito) {
            return false;
        }
    }
    return true;
}

function validar_cnpj(string $cnpj): bool
{
    $cnpj = somente_numeros($cnpj);
    if (strlen($cnpj) !== 14 || preg_match('/^(\d)\1{13}$/', $cnpj)) {
        return false;
    }

    $pesos1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    $pesos2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

    $soma = 0;
    for ($i = 0; $i < 12; $i++) {
        $soma += (int)$cnpj[$i] * $pesos1[$i];
    }
    $resto = $soma % 11;
    $digito1 = $resto < 2 ? 0 : 11 - $resto;

    $soma = 0;
    for ($i = 0; $i < 13; $i++) {
        $soma += (int)$cnpj[$i] * $pesos2[$i];
    }
    $resto = $soma % 11;
    $digito2 = $resto < 2 ? 0 : 11 - $resto;

    return (int)$cnpj[12] === $digito1 && (int)$cnpj[13] === $digito2;
}

function validar_documento(string $documento): bool
{
    $numero = somente_numeros($documento);
    if (strlen($numero) === 11) {
        return validar_cpf($numero);
    }
    if (strlen($numero) === 14) {
        return validar_cnpj($numero);
    }
    return false;
}

function validar_email(string $email): bool
{
    return (bool)filter_var($email, FILTER_VALIDATE_EMAIL);
}

function dinheiro_para_float(string $valor): float
{
    $valor = str_replace(['R$', ' '], '', $valor);
    if (str_contains($valor, ',')) {
       $valor = str_replace('.', '', $valor);
       $valor = str_replace(',', '.', $valor);
    }
    return (float)$valor;
}

function status_badge(int|string $ativo): string
{
    return ((int)$ativo === 1)
        ? '<span class="badge ok">Ativo</span>'
        : '<span class="badge off">Inativo</span>';
}

function avisar_alteracao(string $tabela): void
{
    if (!class_exists('Redis')) return;
    try {
        $redis = new Redis();
        $redis->connect(getenv('REDIS_HOST') ?: '127.0.0.1', 6379, 0.5);
        $redis->setOption(Redis::OPT_READ_TIMEOUT, 0.5);
        $redis->del('cadastros:' . $tabela);
        if ($tabela === 'categorias') $redis->del('cadastros:produtos');
        $redis->publish('cadastros:eventos', json_encode(['tabela' => $tabela, 'acao' => 'alterado', 'origem' => 'php']));
        $redis->close();
    } catch (RedisException $erro) {
        error_log('Redis: ' . $erro->getMessage());
    }
}
