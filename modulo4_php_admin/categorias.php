<?php
require_once __DIR__ . '/includes/funcoes.php';
exigir_login();
$pdo = conexao();
$erros = [];
$editando = ['id' => '', 'nome' => '', 'descricao' => '', 'ativo' => 1];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    validar_csrf();
    $acao = $_POST['acao'] ?? '';

    if ($acao === 'delete') {
        $id = (int)($_POST['id'] ?? 0);
        if ($id > 0) {
            $stmt = $pdo->prepare('DELETE FROM categorias WHERE id = ?');
            $stmt->execute([$id]);
            avisar_alteracao('categorias');
            flash('success', 'Categoria excluída com sucesso.');
        }
        header('Location: categorias.php');
        exit;
    }

    $id = (int)($_POST['id'] ?? 0);
    $nome = trim($_POST['nome'] ?? '');
    $descricao = trim($_POST['descricao'] ?? '');
    $ativo = isset($_POST['ativo']) ? 1 : 0;

    if ($nome === '') $erros[] = 'Nome é obrigatório.';

    if (!$erros) {
        try {
            if ($id > 0) {
                $stmt = $pdo->prepare('UPDATE categorias SET nome=?, descricao=?, ativo=? WHERE id=?');
                $stmt->execute([$nome, $descricao, $ativo, $id]);
                avisar_alteracao('categorias');
                flash('success', 'Categoria atualizada com sucesso.');
            } else {
                $stmt = $pdo->prepare('INSERT INTO categorias (nome, descricao, ativo) VALUES (?, ?, ?)');
                $stmt->execute([$nome, $descricao, $ativo]);
                avisar_alteracao('categorias');
                flash('success', 'Categoria cadastrada com sucesso.');
            }
            header('Location: categorias.php');
            exit;
        } catch (PDOException $e) {
            $erros[] = 'Já existe uma categoria com este nome.';
        }
    }
    $editando = compact('id', 'nome', 'descricao', 'ativo');
}

if (isset($_GET['editar'])) {
    $stmt = $pdo->prepare('SELECT * FROM categorias WHERE id = ?');
    $stmt->execute([(int)$_GET['editar']]);
    $registro = $stmt->fetch();
    if ($registro) $editando = $registro;
}

$categorias = $pdo->query('SELECT * FROM categorias ORDER BY id DESC')->fetchAll();
$titulo = 'Categorias';
require __DIR__ . '/includes/header.php';
?>
<section class="panel">
    <h2><?= $editando['id'] ? 'Editar categoria' : 'Cadastrar categoria' ?></h2>
    <?php foreach ($erros as $erro): ?><div class="alert alert-error"><?= e($erro) ?></div><?php endforeach; ?>
    <form method="post" data-validar="true">
        <input type="hidden" name="csrf_token" value="<?= e(csrf_token()) ?>">
        <input type="hidden" name="id" value="<?= e($editando['id']) ?>">
        <div class="form-grid">
            <label>Nome
                <input name="nome" value="<?= e($editando['nome']) ?>" data-required="true" data-label="Nome">
            </label>
            <label class="full">Descrição
                <textarea name="descricao"><?= e($editando['descricao']) ?></textarea>
            </label>
            <label class="full"><span><input type="checkbox" name="ativo" value="1" <?= (int)$editando['ativo'] === 1 ? 'checked' : '' ?>> Ativo</span></label>
        </div>
        <div class="actions">
            <button type="submit" name="acao" value="salvar">Salvar</button>
            <a class="btn secondary" href="categorias.php">Limpar</a>
        </div>
    </form>
</section>

<section class="panel">
    <h2>Lista de categorias</h2>
    <div class="table-wrap">
        <table>
            <thead><tr><th>ID</th><th>Nome</th><th>Descrição</th><th>Status</th><th>Ações</th></tr></thead>
            <tbody>
            <?php foreach ($categorias as $categoria): ?>
                <tr>
                    <td><?= e($categoria['id']) ?></td>
                    <td><?= e($categoria['nome']) ?></td>
                    <td><?= e($categoria['descricao']) ?></td>
                    <td><?= status_badge($categoria['ativo']) ?></td>
                    <td>
                        <a class="btn secondary" href="categorias.php?editar=<?= e($categoria['id']) ?>">Editar</a>
                        <form method="post" style="display:inline" onsubmit="return confirm('Deseja excluir esta categoria?')">
                            <input type="hidden" name="csrf_token" value="<?= e(csrf_token()) ?>">
                            <input type="hidden" name="id" value="<?= e($categoria['id']) ?>">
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
