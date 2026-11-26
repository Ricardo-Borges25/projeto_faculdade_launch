<?php
require_once __DIR__ . '/includes/funcoes.php';
exigir_login();
$pdo = conexao();
$erros = [];
$editando = ['id' => '', 'categoria_id' => '', 'nome' => '', 'descricao' => '', 'preco' => '0.00', 'estoque' => 0, 'ativo' => 1];
$categorias = $pdo->query('SELECT id, nome FROM categorias WHERE ativo = 1 ORDER BY nome')->fetchAll();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    validar_csrf();
    $acao = $_POST['acao'] ?? '';

    if ($acao === 'delete') {
        $id = (int)($_POST['id'] ?? 0);
        if ($id > 0) {
            $stmt = $pdo->prepare('DELETE FROM produtos WHERE id = ?');
            $stmt->execute([$id]);
            avisar_alteracao('produtos');
            flash('success', 'Produto excluído com sucesso.');
        }
        header('Location: produtos.php');
        exit;
    }

    $id = (int)($_POST['id'] ?? 0);
    $categoria_id = $_POST['categoria_id'] !== '' ? (int)$_POST['categoria_id'] : null;
    $nome = trim($_POST['nome'] ?? '');
    $descricao = trim($_POST['descricao'] ?? '');
    $preco = dinheiro_para_float($_POST['preco'] ?? '0');
    $estoque = (int)($_POST['estoque'] ?? 0);
    $ativo = isset($_POST['ativo']) ? 1 : 0;

    if ($nome === '') $erros[] = 'Nome é obrigatório.';
    if ($preco <= 0) $erros[] = 'Preço precisa ser maior que zero.';
    if ($estoque < 0) $erros[] = 'Estoque não pode ser negativo.';

    if (!$erros) {
        if ($id > 0) {
            $stmt = $pdo->prepare('UPDATE produtos SET categoria_id=?, nome=?, descricao=?, preco=?, estoque=?, ativo=? WHERE id=?');
            $stmt->execute([$categoria_id, $nome, $descricao, $preco, $estoque, $ativo, $id]);
            avisar_alteracao('produtos');
            flash('success', 'Produto atualizado com sucesso.');
        } else {
            $stmt = $pdo->prepare('INSERT INTO produtos (categoria_id, nome, descricao, preco, estoque, ativo) VALUES (?, ?, ?, ?, ?, ?)');
            $stmt->execute([$categoria_id, $nome, $descricao, $preco, $estoque, $ativo]);
            avisar_alteracao('produtos');
            flash('success', 'Produto cadastrado com sucesso.');
        }
        header('Location: produtos.php');
        exit;
    }
    $editando = compact('id', 'categoria_id', 'nome', 'descricao', 'preco', 'estoque', 'ativo');
}

if (isset($_GET['editar'])) {
    $stmt = $pdo->prepare('SELECT * FROM produtos WHERE id = ?');
    $stmt->execute([(int)$_GET['editar']]);
    $registro = $stmt->fetch();
    if ($registro) $editando = $registro;
}

$produtos = $pdo->query('SELECT p.*, c.nome AS categoria_nome FROM produtos p LEFT JOIN categorias c ON c.id = p.categoria_id ORDER BY p.id DESC')->fetchAll();
$titulo = 'Produtos';
require __DIR__ . '/includes/header.php';
?>
<section class="panel">
    <h2><?= $editando['id'] ? 'Editar produto' : 'Cadastrar produto' ?></h2>
    <?php foreach ($erros as $erro): ?><div class="alert alert-error"><?= e($erro) ?></div><?php endforeach; ?>
    <form method="post" data-validar="true">
        <input type="hidden" name="csrf_token" value="<?= e(csrf_token()) ?>">
        <input type="hidden" name="id" value="<?= e($editando['id']) ?>">
        <div class="form-grid">
            <label>Nome
                <input name="nome" value="<?= e($editando['nome']) ?>" data-required="true" data-label="Nome">
            </label>
            <label>Categoria
                <select name="categoria_id">
                    <option value="">Sem categoria</option>
                    <?php foreach ($categorias as $cat): ?>
                        <option value="<?= e($cat['id']) ?>" <?= (string)$editando['categoria_id'] === (string)$cat['id'] ? 'selected' : '' ?>><?= e($cat['nome']) ?></option>
                    <?php endforeach; ?>
                </select>
            </label>
            <label>Preço
                <input name="preco" type="number" step="0.01" min="0" value="<?= e($editando['preco']) ?>" data-required="true" data-label="Preço">
            </label>
            <label>Estoque
                <input name="estoque" type="number" min="0" value="<?= e($editando['estoque']) ?>" data-required="true" data-label="Estoque">
            </label>
            <label class="full">Descrição
                <textarea name="descricao"><?= e($editando['descricao']) ?></textarea>
            </label>
            <label class="full"><span><input type="checkbox" name="ativo" value="1" <?= (int)$editando['ativo'] === 1 ? 'checked' : '' ?>> Ativo</span></label>
        </div>
        <div class="actions">
            <button type="submit" name="acao" value="salvar">Salvar</button>
            <a class="btn secondary" href="produtos.php">Limpar</a>
        </div>
    </form>
</section>

<section class="panel">
    <h2>Lista de produtos</h2>
    <div class="table-wrap">
        <table>
            <thead><tr><th>ID</th><th>Nome</th><th>Categoria</th><th>Preço</th><th>Estoque</th><th>Status</th><th>Ações</th></tr></thead>
            <tbody>
            <?php foreach ($produtos as $produto): ?>
                <tr>
                    <td><?= e($produto['id']) ?></td>
                    <td><?= e($produto['nome']) ?></td>
                    <td><?= e($produto['categoria_nome'] ?? 'Sem categoria') ?></td>
                    <td>R$ <?= number_format((float)$produto['preco'], 2, ',', '.') ?></td>
                    <td><?= e($produto['estoque']) ?></td>
                    <td><?= status_badge($produto['ativo']) ?></td>
                    <td>
                        <a class="btn secondary" href="produtos.php?editar=<?= e($produto['id']) ?>">Editar</a>
                        <form method="post" style="display:inline" onsubmit="return confirm('Deseja excluir este produto?')">
                            <input type="hidden" name="csrf_token" value="<?= e(csrf_token()) ?>">
                            <input type="hidden" name="id" value="<?= e($produto['id']) ?>">
                            <button class="danger" type="submit" name="acao" value="delete">Excluir</button>
                        </form>
                    </td>
                </tr>
            <?php endforeach; ?>
            </tbody>
        </table>
    </div>
</section>
<?php require __DIR__ . '/includes/footer.php'; ?>
