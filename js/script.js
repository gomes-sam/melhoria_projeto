
const inputUsuario        = document.getElementById('input-usuario');
const botao               = document.getElementById('pesquisar-btn');
const containerCarregando = document.getElementById('carregando');
const containerErro       = document.getElementById('erro');
const erroTexto           = document.getElementById('erro-texto');
const containerResultado  = document.getElementById('container-resultado');
const containerRepos      = document.getElementById('container-repos');
const containerConexoes   = document.getElementById('container-conexoes');
const containerLinguagens = document.getElementById('container-linguagens');

let dadosSeguidores = [];
let dadosSeguindo   = [];

function mostrarCarregando() {
  containerCarregando.classList.remove('oculto');
  containerResultado.classList.add('oculto');
  containerErro.classList.add('oculto');
  containerRepos.classList.add('oculto');
  containerConexoes.classList.add('oculto');
  containerLinguagens.classList.add('oculto');
}

function mostrarErro(msg) {
  containerCarregando.classList.add('oculto');
  containerErro.classList.remove('oculto');
  erroTexto.textContent = msg;
}

async function buscarUsuario(username) {
  try {
    mostrarCarregando();

    const resposta = await fetch(`https://api.github.com/users/${username}`);

    if (resposta.status === 404) throw new Error('Usuário não encontrado.');
    if (!resposta.ok)           throw new Error('Erro ao buscar usuário.');

    const dados = await resposta.json();

    exibirPerfil(dados);
    await Promise.all([carregarRepos(username), carregarConexoes(username)]);

  } catch (erro) {
    mostrarErro(erro.message);
  } finally {
    containerCarregando.classList.add('oculto');
  }
}

function exibirPerfil(dados) {
  document.getElementById('avatar').src            = dados.avatar_url;
  document.getElementById('nome').textContent      = dados.name || dados.login;
  document.getElementById('usuario').textContent   = `@${dados.login}`;
  document.getElementById('usuario').href          = dados.html_url;
  document.getElementById('biografia').textContent = dados.bio || 'Sem biografia.';
  document.getElementById('qtdeRepositorios').textContent = dados.public_repos;
  document.getElementById('qtdeSeguidores').textContent   = dados.followers;
  document.getElementById('qtdeSeguindo').textContent     = dados.following;

  const blog = document.getElementById('blog');
  if (dados.blog) {
    blog.href = dados.blog.startsWith('http') ? dados.blog : `https://${dados.blog}`;
    blog.classList.remove('oculto');
  } else {
    blog.classList.add('oculto');
  }

  containerResultado.classList.remove('oculto');
}

async function carregarRepos(username) {
  const resposta = await fetch(`https://api.github.com/users/${username}/repos?per_page=6&sort=stars`);
  const repos    = await resposta.json();
  const lista    = document.getElementById('lista-repos');
  const contagem = {};

  lista.innerHTML = '';

  repos.forEach(repo => {
    lista.innerHTML += `
      <a href="${repo.html_url}" target="_blank" class="repo-item">
        <h4>${repo.name}</h4>
        <p>${repo.description || 'Sem descrição.'}</p>
      </a>`;

    if (repo.language) contagem[repo.language] = (contagem[repo.language] || 0) + 1;
  });

  exibirLinguagens(contagem);
  containerRepos.classList.remove('oculto');
}

function exibirLinguagens(contagem) {
  const lista  = document.getElementById('lista-linguagens');
  const total  = Object.values(contagem).reduce((s, v) => s + v, 0);
  const sorted = Object.entries(contagem).sort((a, b) => b[1] - a[1]);

  lista.innerHTML = '';

  sorted.forEach(([lang, qtd]) => {
    const pct = ((qtd / total) * 100).toFixed(1);
    lista.innerHTML += `
      <div class="lang-item">
        <div class="lang-label"><span>${lang}</span><span>${pct}%</span></div>
        <div class="lang-barra-fundo">
          <div class="lang-barra" data-width="${pct}%"></div>
        </div>
      </div>`;
  });

  setTimeout(() => {
    document.querySelectorAll('.lang-barra').forEach(b => b.style.width = b.dataset.width);
  }, 50);

  containerLinguagens.classList.remove('oculto');
}

async function carregarConexoes(username) {
  const [resS, resF] = await Promise.all([
    fetch(`https://api.github.com/users/${username}/followers?per_page=20`),
    fetch(`https://api.github.com/users/${username}/following?per_page=20`),
  ]);
  dadosSeguidores = await resS.json();
  dadosSeguindo   = await resF.json();

  renderizarConexoes(dadosSeguidores);
  containerConexoes.classList.remove('oculto');
}

function renderizarConexoes(lista) {
  const container = document.getElementById('lista-conexoes');
  container.innerHTML = lista.length
    ? lista.map(u => `
        <a href="${u.html_url}" target="_blank" class="conexao-item">
          <img src="${u.avatar_url}" alt="${u.login}">
          <span>${u.login}</span>
        </a>`).join('')
    : '<p>Nenhum usuário.</p>';
}

document.getElementById('aba-seguidores').addEventListener('click', function() {
  this.classList.add('ativa');
  document.getElementById('aba-seguindo').classList.remove('ativa');
  renderizarConexoes(dadosSeguidores);
});

document.getElementById('aba-seguindo').addEventListener('click', function() {
  this.classList.add('ativa');
  document.getElementById('aba-seguidores').classList.remove('ativa');
  renderizarConexoes(dadosSeguindo);
});

botao.addEventListener('click', () => {
  const termo = inputUsuario.value.trim();
  if (termo) buscarUsuario(termo);
});

inputUsuario.addEventListener('keydown', e => {
  if (e.key === 'Enter' && inputUsuario.value.trim()) buscarUsuario(inputUsuario.value.trim());
});