import { useEffect, useState } from 'react';
import { request } from './api.js';
import { validateCliente, validateCategoria, validateProduto } from './validacoes.js';

const emptyCliente = { id: null, nome: '', email: '', documento: '', telefone: '', ativo: 1 };
const emptyCategoria = { id: null, nome: '', descricao: '', ativo: 1 };
const emptyProduto = { id: null, categoria_id: '', nome: '', descricao: '', preco: '', estoque: 0, ativo: 1 };

function Badge({ ativo }) {
  return <span className={ativo ? 'badge ok' : 'badge off'}>{ativo ? 'Ativo' : 'Inativo'}</span>;
}

function Header({ active, setActive }) {
  const tabs = [
    ['dashboard', 'Dashboard'],
    ['clientes', 'Clientes'],
    ['categorias', 'Categorias'],
    ['produtos', 'Produtos'],
  ];

  return (
    <aside className="sidebar">
      <div className="brand">
        <span>LC</span>
        <div>
          <strong>React + Node</strong>
          <small>Projeto Módulo 8</small>
        </div>
      </div>
      <nav>
        {tabs.map(([key, label]) => (
          <button key={key} className={active === key ? 'active' : ''} onClick={() => setActive(key)}>
            {label}
          </button>
        ))}
      </nav>
    </aside>
  );
}

function Dashboard() {
  const [dados, setDados] = useState({ clientes: 0, categorias: 0, produtos: 0 });

  useEffect(() => {
    Promise.all([request('/clientes'), request('/categorias'), request('/produtos')])
      .then(([clientes, categorias, produtos]) => setDados({ clientes: clientes.length, categorias: categorias.length, produtos: produtos.length }))
      .catch((error) => alert(error.message));
  }, []);

  return (
    <>
      <div className="topbar">
        <div>
          <h1>Dashboard</h1>
          <p>Aplicação full-stack com ReactJS, Node.js, API REST e MariaDB.</p>
        </div>
      </div>
      <section className="cards">
        <article><span>Clientes</span><strong>{dados.clientes}</strong></article>
        <article><span>Categorias</span><strong>{dados.categorias}</strong></article>
        <article><span>Produtos</span><strong>{dados.produtos}</strong></article>
      </section>
      <section className="panel">
        <h2>Requisitos atendidos</h2>
        <p>Back-end em Node.js, Front-end em ReactJS, CRUDs conectados ao banco, validações de CPF, CNPJ, e-mail e campos obrigatórios, além de containers Docker para banco, API e interface.</p>
      </section>
    </>
  );
}

function Clientes() {
  const [lista, setLista] = useState([]);
  const [form, setForm] = useState(emptyCliente);

  const load = () => request('/clientes').then(setLista).catch((error) => alert(error.message));
  useEffect(load, []);

  const save = async (event) => {
    event.preventDefault();
    const errors = validateCliente(form);
    if (errors.length) return alert(errors.join('\n'));

    const method = form.id ? 'PUT' : 'POST';
    const url = form.id ? `/clientes/${form.id}` : '/clientes';
    await request(url, { method, body: JSON.stringify(form) });
    setForm(emptyCliente);
    load();
  };

  const remove = async (id) => {
    if (!confirm('Deseja excluir este cliente?')) return;
    await request(`/clientes/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <CrudLayout title="Clientes" subtitle="CRUD com validação de CPF/CNPJ e e-mail.">
      <form className="form-grid" onSubmit={save}>
        <input placeholder="Nome" value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} />
        <input placeholder="E-mail" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input placeholder="CPF ou CNPJ" value={form.documento} onChange={(e) => setForm({ ...form, documento: e.target.value })} />
        <input placeholder="Telefone" value={form.telefone} onChange={(e) => setForm({ ...form, telefone: e.target.value })} />
        <label className="check"><input type="checkbox" checked={!!form.ativo} onChange={(e) => setForm({ ...form, ativo: e.target.checked ? 1 : 0 })} /> Ativo</label>
        <div className="actions"><button>Salvar</button><button type="button" className="secondary" onClick={() => setForm(emptyCliente)}>Limpar</button></div>
      </form>
      <Table headers={['ID', 'Nome', 'E-mail', 'Documento', 'Telefone', 'Status', 'Ações']}>
        {lista.map((item) => (
          <tr key={item.id}>
            <td>{item.id}</td><td>{item.nome}</td><td>{item.email}</td><td>{item.documento}</td><td>{item.telefone}</td><td><Badge ativo={item.ativo} /></td>
            <td><button className="secondary" onClick={() => setForm(item)}>Editar</button><button className="danger" onClick={() => remove(item.id)}>Excluir</button></td>
          </tr>
        ))}
      </Table>
    </CrudLayout>
  );
}

function Categorias() {
  const [lista, setLista] = useState([]);
  const [form, setForm] = useState(emptyCategoria);

  const load = () => request('/categorias').then(setLista).catch((error) => alert(error.message));
  useEffect(load, []);

  const save = async (event) => {
    event.preventDefault();
    const errors = validateCategoria(form);
    if (errors.length) return alert(errors.join('\n'));

    const method = form.id ? 'PUT' : 'POST';
    const url = form.id ? `/categorias/${form.id}` : '/categorias';
    await request(url, { method, body: JSON.stringify(form) });
    setForm(emptyCategoria);
    load();
  };

  const remove = async (id) => {
    if (!confirm('Deseja excluir esta categoria?')) return;
    await request(`/categorias/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <CrudLayout title="Categorias" subtitle="CRUD de categorias usado pelo cadastro de produtos.">
      <form className="form-grid" onSubmit={save}>
        <input placeholder="Nome" value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} />
        <input placeholder="Descrição" value={form.descricao} onChange={(e) => setForm({ ...form, descricao: e.target.value })} />
        <label className="check"><input type="checkbox" checked={!!form.ativo} onChange={(e) => setForm({ ...form, ativo: e.target.checked ? 1 : 0 })} /> Ativo</label>
        <div className="actions"><button>Salvar</button><button type="button" className="secondary" onClick={() => setForm(emptyCategoria)}>Limpar</button></div>
      </form>
      <Table headers={['ID', 'Nome', 'Descrição', 'Status', 'Ações']}>
        {lista.map((item) => (
          <tr key={item.id}>
            <td>{item.id}</td><td>{item.nome}</td><td>{item.descricao}</td><td><Badge ativo={item.ativo} /></td>
            <td><button className="secondary" onClick={() => setForm(item)}>Editar</button><button className="danger" onClick={() => remove(item.id)}>Excluir</button></td>
          </tr>
        ))}
      </Table>
    </CrudLayout>
  );
}

function Produtos() {
  const [lista, setLista] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [form, setForm] = useState(emptyProduto);

  const load = () => {
    request('/produtos').then(setLista).catch((error) => alert(error.message));
    request('/categorias').then(setCategorias).catch((error) => alert(error.message));
  };
  useEffect(load, []);

  const save = async (event) => {
    event.preventDefault();
    const errors = validateProduto(form);
    if (errors.length) return alert(errors.join('\n'));

    const method = form.id ? 'PUT' : 'POST';
    const url = form.id ? `/produtos/${form.id}` : '/produtos';
    await request(url, { method, body: JSON.stringify(form) });
    setForm(emptyProduto);
    load();
  };

  const remove = async (id) => {
    if (!confirm('Deseja excluir este produto?')) return;
    await request(`/produtos/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <CrudLayout title="Produtos" subtitle="CRUD de produtos com categoria, preço, estoque e status.">
      <form className="form-grid" onSubmit={save}>
        <input placeholder="Nome" value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} />
        <select value={form.categoria_id || ''} onChange={(e) => setForm({ ...form, categoria_id: e.target.value })}>
          <option value="">Sem categoria</option>
          {categorias.map((cat) => <option key={cat.id} value={cat.id}>{cat.nome}</option>)}
        </select>
        <input placeholder="Preço" type="number" step="0.01" value={form.preco} onChange={(e) => setForm({ ...form, preco: e.target.value })} />
        <input placeholder="Estoque" type="number" value={form.estoque} onChange={(e) => setForm({ ...form, estoque: e.target.value })} />
        <input className="full" placeholder="Descrição" value={form.descricao} onChange={(e) => setForm({ ...form, descricao: e.target.value })} />
        <label className="check"><input type="checkbox" checked={!!form.ativo} onChange={(e) => setForm({ ...form, ativo: e.target.checked ? 1 : 0 })} /> Ativo</label>
        <div className="actions"><button>Salvar</button><button type="button" className="secondary" onClick={() => setForm(emptyProduto)}>Limpar</button></div>
      </form>
      <Table headers={['ID', 'Nome', 'Categoria', 'Preço', 'Estoque', 'Status', 'Ações']}>
        {lista.map((item) => (
          <tr key={item.id}>
            <td>{item.id}</td><td>{item.nome}</td><td>{item.categoria_nome || 'Sem categoria'}</td><td>R$ {Number(item.preco).toFixed(2)}</td><td>{item.estoque}</td><td><Badge ativo={item.ativo} /></td>
            <td><button className="secondary" onClick={() => setForm({ ...item, categoria_id: item.categoria_id || '' })}>Editar</button><button className="danger" onClick={() => remove(item.id)}>Excluir</button></td>
          </tr>
        ))}
      </Table>
    </CrudLayout>
  );
}

function CrudLayout({ title, subtitle, children }) {
  return (
    <>
      <div className="topbar"><div><h1>{title}</h1><p>{subtitle}</p></div></div>
      <section className="panel">{children}</section>
    </>
  );
}

function Table({ headers, children }) {
  return (
    <div className="table-wrap">
      <table>
        <thead><tr>{headers.map((h) => <th key={h}>{h}</th>)}</tr></thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

export default function App() {
  const [active, setActive] = useState('dashboard');

  return (
    <div className="app">
      <Header active={active} setActive={setActive} />
      <main className="content">
        {active === 'dashboard' && <Dashboard />}
        {active === 'clientes' && <Clientes />}
        {active === 'categorias' && <Categorias />}
        {active === 'produtos' && <Produtos />}
      </main>
    </div>
  );
}
