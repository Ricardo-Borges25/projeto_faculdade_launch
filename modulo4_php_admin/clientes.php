<?php
require_once __DIR__ . '/includes/funcoes.php';
exigir_login();
$pdo = conexao();
$erros = [];
$editando = ['id' => '', 'nome' => '', 'email' => '', 'documento' => '', 'telefone' => '', 'ativo' => 1];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    validar_csrf();
    $acao = $_POST['acao'] ?? '';

    if ($acao === 'delete') {
        $id = (int)($_POST['id'] ?? 0);
        if ($id > 0) {
            $stmt = $pdo->prepare('DELETE FROM clientes WHERE id = ?');
            $stmt->execute([$id]);
            avisar_alteracao('clientes');
            flash('success', 'Cliente excluído com sucesso.');
        }
        header('Location: clientes.php');
        exit;
    }

    $id = (int)($_POST['id'] ?? 0);
    $nome = trim($_POST['nome'] ?? '');
    $email = trim($_POST['email'] ?? '');
    $documento = trim($_POST['documento'] ?? '');
    $telefone = trim($_POST['telefone'] ?? '');
    $ativo = isset($_POST['ativo']) ? 1 : 0;

    if ($nome === '') $erros[] = 'Nome é obrigatório.';
    if (!validar_email($email)) $erros[] = 'E-mail inválido.';
    if (!validar_documento($documento)) $erros[] = 'CPF/CNPJ inválido.';

    if (!$erros) {
        if ($id > 0) {
            $stmt = $pdo->prepare('UPDATE clientes SET nome=?, email=?, documento=?, telefone=?, ativo=? WHERE id=?');
            $stmt->execute([$nome, $email, $documento, $telefone, $ativo, $id]);
            avisar_alteracao('clientes');
            flash('success', 'Cliente atualizado com sucesso.');
        } else {
            $stmt = $pdo->prepare('INSERT INTO clientes (nome, email, documento, telefone, ativo) VALUES (?, ?, ?, ?, ?)');
            $stmt->execute([$nome, $email, $documento, $telefone, $ativo]);
            avisar_alteracao('clientes');
            flash('success', 'Cliente cadastrado com sucesso.');
        }
        header('Location: clientes.php');
        exit;
    }

    $editando = compact('id', 'nome', 'email', 'documento', 'telefone', 'ativo');
}

if (isset($_GET['editar'])) {
    $stmt = $pdo->prepare('SELECT * FROM clientes WHERE id = ?');
    $stmt->execute([(int)$_GET['editar']]);
    $registro = $stmt->fetch();
    if ($registro) $editando = $registro;
}

$clientes = $pdo->query('SELECT * FROM clientes ORDER BY id DESC')->fetchAll();
$titulo = 'Clientes';
require __DIR__ . '/includes/header.php';
?>
<section class="panel">
    <h2><?= $editando['id'] ? 'Editar cliente' : 'Cadastrar cliente' ?></h2>
    <?php foreach ($erros as $erro): ?><div class="alert alert-error"><?= e($erro) ?></div><?php endforeach; ?>
    <form method="post" data-validar="true">
        <input type="hidden" name="csrf_token" value="<?= e(csrf_token()) ?>">
        <input type="hidden" name="id" value="<?= e($editando['id']) ?>">
        <div class="form-grid">
            <label>Nome
                <input name="nome" value="<?= e($editando['nome']) ?>" data-required="true" data-label="Nome">
            </label>
            <label>E-mail
                <input name="email" type="email" value="<?= e($editando['email']) ?>" data-required="true" data-email="true" data-label="E-mail">
            </label>
            <label>CPF/CNPJ
                <input name="documento" value="<?= e($editando['documento']) ?>" data-required="true" data-documento="true" data-label="CPF/CNPJ">
            </label>
            <label>Telefone
                <input name="telefone" value="<?= e($editando['telefone']) ?>">
            </label>
            <label class="full">
                <span><input type="checkbox" name="ativo" value="1" <?= (int)$editando['ativo'] === 1 ? 'checked' : '' ?>> Ativo</span>
            </label>
        </div>
        <div class="actions">
            <button type="submit" name="acao" value="salvar">Salvar</button>
            <a class="btn secondary" href="clientes.php">Limpar</a>
        </div>
    </form>
</section>

<section class="panel">
    <h2>Lista de clientes</h2>
    <div class="table-wrap">
        <table>
            <thead><tr><th>ID</th><th>Nome</th><th>E-mail</th><th>Documento</th><th>Telefone</th><th>Status</th><th>Ações</th></tr></thead>
            <tbody>
            <?php foreach ($clientes as $cliente): ?>
                <tr>
                    <td><?= e($cliente['id']) ?></td>
                    <td><?= e($cliente['nome']) ?></td>
                    <td><?= e($cliente['email']) ?></td>
                    <td><?= e($cliente['documento']) ?></td>
                    <td><?= e($cliente['telefone']) ?></td>
                    <td><?= status_badge($cliente['ativo']) ?></td>
                    <td>
                        <a class="btn secondary" href="clientes.php?editar=<?= e($cliente['id']) ?>">Editar</a>
                        <form method="post" style="display:inline" onsubmit="return confirm('Deseja excluir este cliente?')">
                            <input type="hidden" name="csrf_token" value="<?= e(csrf_token()) ?>">
                            <input type="hidden" name="id" value="<?= e($cliente['id']) ?>">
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
