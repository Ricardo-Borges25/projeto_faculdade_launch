<?php
require_once __DIR__ . '/includes/funcoes.php';

if (usuario_logado()) {
    header('Location: dashboard.php');
    exit;
}

$erro = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $email = trim($_POST['email'] ?? '');
    $senha = $_POST['senha'] ?? '';

    if (!validar_email($email) || $senha === '') {
        $erro = 'Informe e-mail e senha válidos.';
    } else {
        $stmt = conexao()->prepare('SELECT * FROM usuarios WHERE email = ? LIMIT 1');
        $stmt->execute([$email]);
        $usuario = $stmt->fetch();

        if ($usuario && password_verify($senha, $usuario['senha'])) {
            $_SESSION['usuario_id'] = (int)$usuario['id'];
            $_SESSION['usuario_nome'] = $usuario['nome'];
            header('Location: dashboard.php');
            exit;
        }
        $erro = 'E-mail ou senha incorretos.';
    }
}
?>
<!doctype html>
<html lang="pt-BR">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Login - Sistema Administrativo</title>
    <link rel="stylesheet" href="assets/css/style.css">
</head>
<body class="login-page">
    <section class="login-card">
        <h1>Sistema Administrativo</h1>
        <p>Projeto Módulo 4 - PHP + MySQL/MariaDB</p>
        <?php if ($erro): ?>
            <div class="alert alert-error"><?= e($erro) ?></div>
        <?php endif; ?>
        <form method="post" data-validar="true">
            <label>
                E-mail
                <input type="email" name="email" data-required="true" data-email="true" data-label="E-mail" placeholder="admin@faculdade.com">
            </label>
            <br>
            <label>
                Senha
                <input type="password" name="senha" data-required="true" data-label="Senha" placeholder="123456">
            </label>
            <div class="actions">
                <button type="submit">Entrar</button>
            </div>
            <p><strong>Login:</strong> admin@faculdade.com<br><strong>Senha:</strong> 123456</p>
        </form>
    </section>
<script src="assets/js/validacoes.js"></script>
</body>
</html>
