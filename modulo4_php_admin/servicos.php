<?php
require_once __DIR__ . '/includes/funcoes.php';
exigir_login();
$pdo = conexao();
$erros = [];
$editando = ['id' => '', 'nome' => '', 'descricao' => '', 'valor' => '0.00', 'prazo_dias' => 1, 'ativo' => 1];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    validar_csrf();
    $acao = $_POST['acao'] ?? '';

    if ($acao === 'delete') {
        $id = (int)($_POST['id'] ?? 0);
        if ($id > 0) {
            $stmt = $pdo->prepare('DELETE FROM servicos WHERE id = ?');
            $stmt->execute([$id]);
            flash('success', 'Serviço excluído com sucesso.');
        }
        header('Location: servicos.php');
        exit;
    }

    $id = (int)($_POST['id'] ?? 0);
    $nome = trim($_POST['nome'] ?? '');
    $descricao = trim($_POST['descricao'] ?? '');
    $valor = dinheiro_para_float($_POST['valor'] ?? '0');
    $prazo_dias = (int)($_POST['prazo_dias'] ?? 1);
    $ativo = isset($_POST['ativo']) ? 1 : 0;

    if ($nome === '') $erros[] = 'Nome é obrigatório.';
    if ($valor <= 0) $erros[] = 'Valor precisa ser maior que zero.';
    if ($prazo_dias <= 0) $erros[] = 'Prazo precisa ser maior que zero.';

    if (!$erros) {
        if ($id > 0) {
            $stmt = $pdo->prepare('UPDATE servicos SET nome=?, descricao=?, valor=?, prazo_dias=?, ativo=? WHERE id=?');
            $stmt->execute([$nome, $descricao, $valor, $prazo_dias, $ativo, $id]);
            flash('success', 'Serviço atualizado com sucesso.');
        } else {
            $stmt = $pdo->prepare('INSERT INTO servicos (nome, descricao, valor, prazo_dias, ativo) VALUES (?, ?, ?, ?, ?)');
            $stmt->execute([$nome, $descricao, $valor, $prazo_dias, $ativo]);
            flash('success', 'Serviço cadastrado com sucesso.');
        }
        header('Location: servicos.php');
        exit;
    }
    $editando = compact('id', 'nome', 'descricao', 'valor', 'prazo_dias', 'ativo');
}

if (isset($_GET['editar'])) {
    $stmt = $pdo->prepare('SELECT * FROM servicos WHERE id = ?');
    $stmt->execute([(int)$_GET['editar']]);
    $registro = $stmt->fetch();
    if ($registro) $editando = $registro;
}

$servicos = $pdo->query('SELECT * FROM servicos ORDER BY id DESC')->fetchAll();
$titulo = 'Serviços';
require __DIR__ . '/includes/header.php';
?>
<section class="panel">
    <h2><?= $editando['id'] ? 'Editar serviço' : 'Cadastrar serviço' ?></h2>
    <?php foreach ($erros as $erro): ?><div class="alert alert-error"><?= e($erro) ?></div><?php endforeach; ?>
    <form method="post" data-validar="true">
        <input type="hidden" name="csrf_token" value="<?= e(csrf_token()) ?>">
        <input type="hidden" name="id" value="<?= e($editando['id']) ?>">
        <div class="form-grid">
            <label>Nome
                <input name="nome" value="<?= e($editando['nome']) ?>" data-required="true" data-label="Nome">
            </label>
            <label>Valor
                <input name="valor" type="number" step="0.01" min="0" value="<?= e($editando['valor']) ?>" data-required="true" data-label="Valor">
            </label>
            <label>Prazo em dias
                <input name="prazo_dias" type="number" min="1" value="<?= e($editando['prazo_dias']) ?>" data-required="true" data-label="Prazo em dias">
            </label>
            <label class="full">Descrição
                <textarea name="descricao"><?= e($editando['descricao']) ?></textarea>
            </label>
            <label class="full"><span><input type="checkbox" name="ativo" value="1" <?= (int)$editando['ativo'] === 1 ? 'checked' : '' ?>> Ativo</span></label>
        </div>
        <div class="actions">
            <button type="submit" name="acao" value="salvar">Salvar</button>
            <a class="btn secondary" href="servicos.php">Limpar</a>
        </div>
    </form>
</section>

<section class="panel">
    <h2>Lista de serviços</h2>
    <div class="table-wrap">
        <table>
            <thead><tr><th>ID</th><th>Nome</th><th>Valor</th><th>Prazo</th><th>Status</th><th>Ações</th></tr></thead>
            <tbody>
            <?php foreach ($servicos as $servico): ?>
                <tr>
                    <td><?= e($servico['id']) ?></td>
                    <td><?= e($servico['nome']) ?></td>
                    <td>R$ <?= number_format((float)$servico['valor'], 2, ',', '.') ?></td>
                    <td><?= e($servico['prazo_dias']) ?> dia(s)</td>
                    <td><?= status_badge($servico['ativo']) ?></td>
                    <td>
                        <a class="btn secondary" href="servicos.php?editar=<?= e($servico['id']) ?>">Editar</a>
                        <form method="post" style="display:inline" onsubmit="return confirm('Deseja excluir este serviço?')">
                            <input type="hidden" name="csrf_token" value="<?= e(csrf_token()) ?>">
                            <input type="hidden" name="id" value="<?= e($servico['id']) ?>">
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
