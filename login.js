// ==============================
// 5. Obter referências dos campos e botões
// ==============================
const inputCadastroNome = document.getElementById('cadastro-nome');
const inputCadastroEmail = document.getElementById('cadastro-email');
const inputCadastroSenha = document.getElementById('cadastro-senha');

const btnCadastrar = document.getElementById('btn-cadastrar');

const inputLoginEmail = document.getElementById('login-email');
const inputLoginSenha = document.getElementById('login-senha');

const btnLogin = document.getElementById('btn-login');

let usuarioLogado = null; // 🔥 Agora a variável global existe!

// ==============================
// 6. Função para Salvar Cadastro
// ==============================
function salvarCadastro() {
    const nome = inputCadastroNome.value.trim();
    const email = inputCadastroEmail.value.trim();
    const senha = inputCadastroSenha.value.trim();

    if (nome === '' || email === '' || senha === '') {
        alert('Por favor, preencha todos os campos do cadastro.');
        return;
    }

    const novoUsuario = {
        nome: nome,
        email: email,
        senha: senha
    };

    let usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];

    const emailExistente = usuarios.some(u => u.email === email);

    if (emailExistente) {
        alert('Este e-mail já está cadastrado. Tente fazer login.');
        return;
    }

    usuarios.push(novoUsuario);
    localStorage.setItem('usuarios', JSON.stringify(usuarios));

    alert('Cadastro realizado com sucesso! Agora você pode fazer o login.');

    mostrarLogin();

    inputCadastroNome.value = '';
    inputCadastroEmail.value = '';
    inputCadastroSenha.value = '';
}

// ==============================
// 7. Função para Validar Login
// ==============================
function fazerLogin() {
    const emailDigitado = inputLoginEmail.value.trim();
    const senhaDigitada = inputLoginSenha.value.trim();

    if (emailDigitado === '' || senhaDigitada === '') {
        alert('Por favor, preencha o email e a senha.');
        return;
    }

    let usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];

    const usuarioEncontrado = usuarios.find(usuario =>
        usuario.email === emailDigitado && usuario.senha === senhaDigitada
    );

    if (usuarioEncontrado) {

        localStorage.setItem('usuarioLogado', JSON.stringify(usuarioEncontrado));

        // agora recebe o login imediatamente
        usuarioLogado = usuarioEncontrado;

        alert(`Login realizado com sucesso! Bem-vindo(a), ${usuarioEncontrado.nome}.`);

        window.location.href = "texto.html";

        inputLoginEmail.value = '';
        inputLoginSenha.value = '';
    } else {
        alert('Email ou senha incorretos.');
    }
}

// ==============================
// 8. Eventos
// ==============================
btnCadastrar.addEventListener('click', salvarCadastro);
btnLogin.addEventListener('click', fazerLogin);
