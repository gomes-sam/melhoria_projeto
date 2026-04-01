const inputUsername = document.getElementById('input-usuario');
const botao = document.getElementById('pesquisar-btn');
const avatar = document.getElementById('avatar');
const nome = document.getElementById('nome');
const usuario = document.getElementById('usuario');
const biografia = document.getElementById('biografia');
const qtdeRepositorios = document.getElementById('qtdeRepositorios');
const qtdeSeguidores = document.getElementById('qtdeSeguidores');
const qtdeSeguindo = document.getElementById('qtdeSeguindo');
const blog = document.getElementById('blog');
const containerErro = document.getElementById('erro');
const containerCarregando = document.getElementById('carregando');
const containerResultado = document.getElementById('container-resultado');

async function getInformacoesGithub(username) {
  try {
    containerCarregando.classList.remove('oculto');
    containerResultado.classList.add('oculto');
    containerErro.classList.add('oculto');

    const resposta = await fetch(`https://api.github.com/users/${username}`);

    if (!resposta.ok) {
      if (resposta.status === 400) {
        throw new Error("Usuário não encontrado");
      }

      throw new Error("Erro ao buscar usuário");
    }

    const usuario = await resposta.json();
    exibirInformacoesUsuario(usuario);
  } catch(error) {
    console.log(error);
    containerErro.textContent = error.message;
  } finally {
    containerCarregando.classList.add('oculto');
  }
}

function exibirInformacoesUsuario(usuario) {
  avatar.src = usuario.avatar_url;
  nome.textContent = usuario.name || "Nome não encontrado";
  usuario.textContent = `@${usuario.login}`;
  usuario.href = usuario.html_url || "#";
  biografia.textContent = usuario.bio || "Bio não encontrada"
  qtdeRepositorios.textContent = usuario.public_repos;
  qtdeSeguidores.textContent = usuario.followers;
  qtdeSeguindo.textContent = usuario.following;
  blog.href = usuario.blog || "#" ;
  blog.textContent = "Ver blog" || "Blog não encontrado";

    containerResultado.classList.remove('oculto');
}

botao.addEventListener('click', () => {
  const termoBusca = inputUsername.value.trim();

  if (termoBusca) {
    getInformacoesGithub(termoBusca);
  }
})