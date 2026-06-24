<?php
require_once __DIR__ . '/funcoes.php';
$paginaAtual = basename($_SERVER['PHP_SELF']);
?>
<!doctype html>
<html lang="pt-BR">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Sistema Administrativo</title>
    <link rel="stylesheet" href="assets/css/style.css">
</head>
<body>
<div class="layout">
    <aside class="sidebar">
        <div class="brand">
            <span class="brand-icon">LC</span>
            <div>
                <strong>Admin</strong>
                <small>Projeto Faculdade</small>
            </div>
        </div>
        <nav>
            <a class="<?= $paginaAtual === 'dashboard.php' ? 'active' : '' ?>" href="dashboard.php">Dashboard</a>
            <a class="<?= $paginaAtual === 'clientes.php' ? 'active' : '' ?>" href="clientes.php">Clientes</a>
            <a class="<?= $paginaAtual === 'categorias.php' ? 'active' : '' ?>" href="categorias.php">Categorias</a>
            <a class="<?= $paginaAtual === 'produtos.php' ? 'active' : '' ?>" href="produtos.php">Produtos</a>
            <a class="<?= $paginaAtual === 'servicos.php' ? 'active' : '' ?>" href="servicos.php">Serviços</a>
            <a href="logout.php">Sair</a>
        </nav>
    </aside>
    <main class="content">
        <header class="topbar">
            <div>
                <h1><?= e($titulo ?? 'Sistema Administrativo') ?></h1>
                <p>CRUD com PHP, MySQL/MariaDB e validações JavaScript.</p>
            </div>
            <div class="user-box">
                <?= e($_SESSION['usuario_nome'] ?? 'Usuário') ?>
            </div>
        </header>
        <?php mostrar_flash(); ?>
