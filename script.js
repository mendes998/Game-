// Captura dos elementos do DOM
const input = document.getElementById('comando-input');
const output = document.getElementById('output');
const terminal = document.getElementById('terminal');
const promptArea = document.getElementById('prompt-area');
const barraPerigo = document.getElementById('barra-perigo');
const hudObjetivo = document.getElementById('hud-objetivo');
const botoesRapidos = document.getElementById('botoes-rapidos');

// --- SISTEMA DE ÁUDIO ---
const somAlarme = new Audio('alarme.mp3');
somAlarme.loop = true;
somAlarme.volume = 0.4;

function tocarAlarme() {
  somAlarme.play().catch(() => console.log("Áudio aguardando interação."));
}

function pararAlarme() {
  somAlarme.pause();
  somAlarme.currentTime = 0;
}

// --- ESTADO GLOBAL DO JOGO ---
const estadoDoJogo = {
  energiaSetor2: false,
  alertaAnomalia: 0,
  sistemaIniciado: false,
  jogoTerminado: false
};

// --- BANCO DE ARQUIVOS (O PUZZLE DA SENHA: 7391) ---
const arquivos = {
  "nota_de_turno.txt": "DR. VANCE: O código de EXPURGO do sistema é a única forma de destruir a anomalia se ela escapar. Os dois primeiros dígitos são [ 7 3 ], mas o resto ficou no servidor do Setor 2!",
  "alerta.log": "[ERRO CRÍTICO 04:12 AM] A entidade 'OMEN' se alimenta de eletricidade. Se ligarmos o Setor 2, ela vai tentar tomar o controle da rede em minutos.",
  "sobreviventes.txt": "Para ativar a limpeza total e vencer, digite o comando: purge <senha de 4 dígitos>. NÃO LIGUE O SETOR 2 A MENOS QUE ESTEJA PRONTO PARA CORRER.",
  "servidor_setor2.log": "ERRO: SERVIDOR OFFLINE. É necessário restaurar a energia (comando: power 2) para descriptografar este arquivo."
};

// --- SEQUÊNCIA DE BOOT AUTOMÁTICA ---
const mensagensBoot = [
  "INICIALIZANDO BIOS AETHELGARD v2.04...",
  "[ALERTA] QUARENTENA VIOLADA. ENTIDADE 'OMEN' DETECTADA NA MEMÓRIA.",
  "[OBJETIVO CRÍTICO] INICIE O PROTOCOLO DE EXPURGO ANTES DA INTRUSÃO TOTAL.",
  "SISTEMA PRONTO. Clique em [ ARQUIVOS ] ou digite 'ls' para investigar."
];

function executarBoot(index = 0) {
  if (index < mensagensBoot.length) {
    imprimir(mensagensBoot[index]);
    setTimeout(() => executarBoot(index + 1), Math.random() * 300 + 150);
  } else {
    promptArea.style.display = "flex";
    botoesRapidos.style.display = "flex";
    input.focus();
    estadoDoJogo.sistemaIniciado = true;
    hudObjetivo.innerHTML = "ENCONTRAR A SENHA E DIGITAR: purge <senha>";
  }
}

window.onload = () => executarBoot();

terminal.addEventListener('click', () => {
  if (estadoDoJogo.sistemaIniciado && !estadoDoJogo.jogoTerminado) input.focus();
});

input.addEventListener('keydown', function(event) {
  if (event.key === 'Enter' && !estadoDoJogo.jogoTerminado) {
    const comandoBruto = input.value.trim();
    if (comandoBruto !== '') processarComando(comandoBruto);
    input.value = '';
  }
});

function executarAcaoRapida(comando) {
  if (estadoDoJogo.jogoTerminado) return;
  processarComando(comando);
  input.focus();
}

// --- INTERPRETADOR DE COMANDOS ---
function processarComando(texto) {
  imprimir(`guest@setor-zero:~$ ${texto}`);

  const partes = texto.toLowerCase().split(' ');
  const comando = partes[0];
  const argumento = partes[1];

  // A cada comando com a energia ligada, a anomalia ataca e a barra sobe!
  if (estadoDoJogo.energiaSetor2) {
    estadoDoJogo.alertaAnomalia += 20;
    verificarAtaqueAnomalia();
  }

  switch(comando) {
    case 'help':
      imprimir("Comandos disponíveis:\n- ls : Lista arquivos do sistema\n- cat [arquivo] : Lê o conteúdo de um arquivo\n- power 2 : Liga a energia do Setor 2 (PERIGO!)\n- purge [senha] : ATIVA O EXPURGO E DESTRÓI A ANOMALIA (EX: purge 1234)\n- clear : Limpa a tela");
      break;

    case 'ls':
    case 'dir':
      imprimir("Arquivos encontrados na memória (Clique para ler):");
      imprimirLinkArquivo("nota_de_turno.txt");
      imprimirLinkArquivo("alerta.log");
      imprimirLinkArquivo("sobreviventes.txt");
      imprimirLinkArquivo("servidor_setor2.log");
      break;

    case 'cat':
    case 'read':
      if (!argumento) {
        imprimir("Erro de sintaxe: Especifique o arquivo. Exemplo: cat nota_de_turno.txt");
      } else if (argumento === "servidor_setor2.log") {
        // O SEGREDO DO JOGO: O arquivo muda se a energia estiver ligada!
        if (estadoDoJogo.energiaSetor2) {
          imprimir("--- LENDO: servidor_setor2.log ---\n[ENERGIA RESTAURADA - DESCRIPTOGRAFINDO...] Os dois últimos dígitos da senha de expurgo são [ 9 1 ]. RÁPIDO, DIGITE: purge 7391");
        } else {
          imprimir(arquivos["servidor_setor2.log"]);
        }
      } else if (arquivos[argumento]) {
        imprimir(`--- LENDO: ${argumento} ---\n` + arquivos[argumento]);
      } else {
        imprimir(`Erro: Arquivo '${argumento}' não encontrado.`);
      }
      break;

    case 'power':
      if (argumento === '2') {
        if (!estadoDoJogo.energiaSetor2) {
          estadoDoJogo.energiaSetor2 = true;
          imprimir("[AVISO CRÍTICO] Energia do Setor 2 restaurada! O arquivo 'servidor_setor2.log' agora está acessível!");
          imprimir("[ALERTA VERMELHO] A ENTIDADE DETECTOU A CORRENTE ELÉTRICA E ESTÁ INVADINDO O TERMINAL!");
          tocarAlarme();
        } else {
          imprimir("O Setor 2 já está ligado! Leia o arquivo 'servidor_setor2.log' rápido!");
        }
      } else {
        imprimir("Erro: Digite 'power 2' para ligar o Setor 2.");
      }
      break;

    // --- COMANDO DE VITÓRIA ---
    case 'purge':
    case 'expurgo':
      if (argumento === '7391') {
        vencerJogo();
      } else if (!argumento) {
        imprimir("Erro: Você precisa digitar a senha de 4 dígitos! Ex: purge 1234");
      } else {
        imprimir("[SENHA INCORRETA] O sistema rejeitou o código! A anomalia continua avançando!");
        estadoDoJogo.alertaAnomalia += 15;
        verificarAtaqueAnomalia();
      }
      break;

    case 'clear':
      output.innerHTML = '';
      return;

    default:
      imprimir(`Comando '${comando}' desconhecido. Digite 'help' ou use os botões.`);
  }

  terminal.scrollTop = terminal.scrollHeight;
}

// --- TELA DE VITÓRIA (O GRANDE FINAL) ---
function vencerJogo() {
  estadoDoJogo.jogoTerminado = true;
  pararAlarme();
  document.body.classList.remove('ataque-anomalia');
  document.body.style.backgroundColor = "#002200";
  
  hudObjetivo.innerHTML = "STATUS: ANOMALIA ERRADICADA COM SUCESSO!";
  hudObjetivo.style.color = "#00ff66";
  barraPerigo.style.width = "0%";
  barraPerigo.style.backgroundColor = "#00ff66";
  
  imprimir("<br><br>====================================================");
  imprimir("[CÓDIGO ACEITO] PROTOCOLO DE EXPURGO '7391' INICIADO.");
  imprimir("INJETANDO PULSO ELETROMAGNÉTICO NO NÚCLEO...");
  imprimir("ENTIDADE 'OMEN' DESINTEGRADA DOS SERVIDORES.");
  imprimir("====================================================");
  imprimir("<br>🏆 PARABÉNS! VOCÊ SALVOU O SETOR ZERO E A HUMANIDADE!");
  
  promptArea.style.display = "none";
  botoesRapidos.style.display = "none";
  terminal.scrollTop = terminal.scrollHeight;
}

// --- TELA DE DERROTA (GAME OVER) ---
function perderJogo() {
  estadoDoJogo.jogoTerminado = true;
  document.body.style.backgroundColor = "#220000";
  hudObjetivo.innerHTML = "STATUS: SISTEMA TOMADO PELA ANOMALIA!";
  
  imprimir("<br><br>====================================================");
  imprimir("[FALHA CRÍTICA] INTRUSÃO ATINGIU 100%!");
  imprimir("A ENTIDADE OMEN ASSUMIU O CONTROLE DA INTERNET GLOBAL.");
  imprimir("VOCÊ FOI TRANCADO DENTRO DO SETOR ZERO PARA SEMPRE.");
  imprimir("====================================================");
  imprimir("<br>💀 GAME OVER - RECARREGUE A PÁGINA PARA TENTAR DE NOVO.");
  
  promptArea.style.display = "none";
  botoesRapidos.style.display = "none";
  terminal.scrollTop = terminal.scrollHeight;
}

// --- FUNÇÕES AUXILIARES ---
function imprimirLinkArquivo(nomeArquivo) {
  const div = document.createElement('div');
  div.className = 'linha-output';
  div.innerHTML = `- <span class="texto-clicavel" onclick="executarAcaoRapida('cat ${nomeArquivo.toLowerCase()}')">${nomeArquivo}</span>`;
  output.appendChild(div);
}

function verificarAtaqueAnomalia() {
  if (estadoDoJogo.alertaAnomalia > 100) estadoDoJogo.alertaAnomalia = 100;
  barraPerigo.style.width = `${estadoDoJogo.alertaAnomalia}%`;
  
  if (estadoDoJogo.alertaAnomalia >= 50) barraPerigo.style.backgroundColor = "#ffaa00";
  if (estadoDoJogo.alertaAnomalia >= 80) {
    barraPerigo.style.backgroundColor = "#ff0000";
    hudObjetivo.innerHTML = "DIGITE RÁPIDO: purge 7391";
    hudObjetivo.style.color = "#ff0000";
  }

  if (estadoDoJogo.alertaAnomalia === 20 || estadoDoJogo.alertaAnomalia === 40) {
    document.body.classList.add('ataque-anomalia');
    setTimeout(() => {
      document.body.classList.remove('ataque-anomalia');
      imprimir("<br>[SISTEMA INTERCEPTADO]: Você não vai me apagar!");
      terminal.scrollTop = terminal.scrollHeight;
    }, 600);
  }

  // Se chegar a 100%, é GAME OVER!
  if (estadoDoJogo.alertaAnomalia >= 100) {
    perderJogo();
  }
}

function imprimir(texto) {
  const div = document.createElement('div');
  div.className = 'linha-output';
  div.setAttribute('data-text', texto.replace(/\n/g, ' '));
  div.innerHTML = texto.replace(/\n/g, '<br>');
  output.appendChild(div);
}