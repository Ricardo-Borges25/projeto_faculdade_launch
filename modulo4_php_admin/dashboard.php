<?php
require_once __DIR__ . '/includes/funcoes.php';
exigir_login();

$pdo = conexao();
$totais = [
    'clientes' => (int)$pdo->query('SELECT COUNT(*) FROM clientes')->fetchColumn(),
    'categorias' => (int)$pdo->query('SELECT COUNT(*) FROM categorias')->fetchColumn(),
    'produtos' => (int)$pdo->query('SELECT COUNT(*) FROM produtos')->fetchColumn(),
    'servicos' => (int)$pdo->query('SELECT COUNT(*) FROM servicos')->fetchColumn(),
];

$ultimosProdutos = $pdo->query('SELECT p.*, c.nome AS categoria_nome FROM produtos p LEFT JOIN categorias c ON c.id = p.categoria_id ORDER BY p.id DESC LIMIT 5')->fetchAll();
$titulo = 'Dashboard';
require __DIR__ . '/includes/header.php';
?>
<section class="grid-cards">
    <div class="card"><span>Clientes</span><strong><?= $totais['clientes'] ?></strong></div>
    <div class="card"><span>Categorias</span><strong><?= $totais['categorias'] ?></strong></div>
    <div class="card"><span>Produtos</span><strong><?= $totais['produtos'] ?></strong></div>
    <div class="card"><span>Serviços</span><strong><?= $totais['servicos'] ?></strong></div>
</section>

<section class="panel">
    <h2>Últimos produtos cadastrados</h2>
    <div class="table-wrap">
        <table>
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Produto</th>
                    <th>Categoria</th>
                    <th>Preço</th>
                    <th>Status</th>
                </tr>
            </thead>
            <tbody>
            <?php foreach ($ultimosProdutos as $produto): ?>
                <tr>
                    <td><?= e($produto['id']) ?></td>
                    <td><?= e($produto['nome']) ?></td>
                    <td><?= e($produto['categoria_nome'] ?? 'Sem categoria') ?></td>
                    <td>R$ <?= number_format((float)$produto['preco'], 2, ',', '.') ?></td>
                    <td><?= status_badge($produto['ativo']) ?></td>
                </tr>
            <?php endforeach; ?>
            </tbody>
        </table>
    </div>
</section>
<?php require __DIR__ . '/includes/footer.php'; ?>
