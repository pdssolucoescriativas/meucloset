const STORAGE_KEY_API_URL = 'meu_closet_api_url';
const STORAGE_KEY_TEMA = 'meu_closet_tema';
const STORAGE_KEY_ARQUETIPO = 'meu_closet_arquetipo';
const STORAGE_KEY_QUOTE_CACHE = 'meu_closet_quote_cache';
const MAX_DIM = 1280;

const TEMAS_VALIDOS = ['rose', 'lavanda', 'oliva', 'terracota', 'noite'];

const ARQUETIPOS_CONFIG = {
  blogueira: {
    label: 'Blogueira',
    tema: 'rose',
    tag: 'Presença & EStilo',
    direcaoPadrao: 'Editorial fashion em tons pastéis e rosés suaves, detalhes dourados discretos, iluminação natural e enquadramento de corpo inteiro.'
  },
  esporte: {
    label: 'Esporte',
    tema: 'oliva',
    tag: 'Ritmo & Movimento',
    direcaoPadrao: 'Estilo esportivo e dinâmico em luz natural limpa, movimento fluido, postura ativa e foco no caimento funcional das peças.'
  },
  rock: {
    label: 'Rock',
    tema: 'noite',
    tag: 'Atitude & Rebeldia',
    direcaoPadrao: 'Estética urbana e marcante com contraste definido, iluminação dramática controlada, atitude confiante e foco nas texturas das peças.'
  },
  classica: {
    label: 'Clássica',
    tema: 'terracota',
    tag: 'Elegância & Sofisticação',
    direcaoPadrao: 'Estilo clássico e refinado com tons quentes e sofisticados, pose serena, luz suave e acabamento editorial.'
  },
  minimalista: {
    label: 'Minimalista',
    tema: 'lavanda',
    tag: 'Essência & Leveza',
    direcaoPadrao: 'Visual minimalista e sereno, composição equilibrada, espaço aberto e foco na pureza das linhas e cores das peças.'
  }
};

const CATEGORIAS_CONFIG = {
  modelo: {
    label: 'Modelo',
    subcategorias: ['corpo_inteiro', 'pose_editorial', 'casual_pe'],
    guiaTitulo: 'Foto Ideal para Modelo de Corpo Inteiro',
    guiaBadge: 'Modelo',
    guiaTexto: 'Enquadramento dos pés à cabeça, boa iluminação frontal, fundo simples e postura natural sem cortar nenhuma parte do corpo.'
  },
  cabeca: {
    label: 'Cabeça',
    subcategorias: ['bone', 'chapeu', 'boina', 'gorro_touca', 'viseira', 'lenco_cabeca']
  },
  tronco: {
    label: 'Tronco',
    subcategorias: ['camiseta', 'camisa', 'regata', 'cropped', 'body', 'polo', 'trico_sueter', 'cardiga']
  },
  inferiores: {
    label: 'Inferiores',
    subcategorias: ['calca_jeans', 'calca_alfaiataria', 'calca_moletom', 'bermuda', 'short', 'saia_curta', 'saia_midi', 'saia_longa']
  },
  peca_unica: {
    label: 'Peça Única',
    subcategorias: ['vestido', 'macacao', 'macaquinho', 'jardineira']
  },
  terceira_peca: {
    label: 'Terceira Peça',
    subcategorias: ['jaqueta', 'blazer', 'sobretudo', 'corta_vento', 'colete']
  },
  calcados: {
    label: 'Calçados',
    subcategorias: ['tenis', 'bota', 'coturno', 'sandalia', 'scarpin', 'mocassim', 'chinelo']
  },
  acessorios: {
    label: 'Acessórios',
    subcategorias: ['bolsa', 'mochila', 'cinto', 'oculos_sol', 'relogio', 'colar', 'brinco', 'lenco']
  }
};

const CATEGORIAS_LOOK = [
  'cabeca',
  'tronco',
  'inferiores',
  'peca_unica',
  'terceira_peca',
  'calcados',
  'acessorios'
];

let itenscloset = [];
let fotoCadastro = null;
let fotoPerfilNova = null;
let fotoEdicaoNova = null;
let itemEmEdicao = null;
let modoCadastro = 'peca'; // 'peca' | 'modelo'
let temaAtual = 'rose';
let arquetipoAtual = 'blogueira';
let perfilUsuario = {
  nome: '',
  idade: '',
  genero: '',
  fotoData: ''
};
let mensagemDiaAtual = '';
let selecaoLook = {
  modeloId: null,
  pecasPorCategoria: {},
  subfiltroPorCategoria: {}
};

document.addEventListener('DOMContentLoaded', () => {
  inicializarAparenciaLocal();
  definirDataHoje();
  popularSelectsCategorias();
  definirModoCadastro('peca');
  atualizarGuiaFotoIdeal('');
  atualizarUiPerfilUsuario();
  carregarMensagemDiaCacheOuFallback();
  registrarAtalhoConexao();
  registrarEventosModalEdicao();
  inicializarConexao();
});

function obterChaveDiaLocal() {
  const hoje = new Date();
  const yyyy = hoje.getFullYear();
  const mm = String(hoje.getMonth() + 1).padStart(2, '0');
  const dd = String(hoje.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function obterFallbackMensagemDia(arqKey) {
  const mapa = {
    blogueira: 'Hoje é um ótimo dia para criar uma combinação com a sua cara e aproveitar cada detalhe.',
    esporte: 'Movimento, energia e conforto: escolha o look que acompanha o seu ritmo hoje.',
    rock: 'Seu estilo é a sua assinatura — monte uma combinação autêntica e cheia de atitude.',
    classica: 'Elegância está nos detalhes bem escolhidos e na tranquilidade de ser quem você é.',
    minimalista: 'Menos excesso, mais intenção: escolha peças que tragam leveza ao seu dia.'
  };
  return mapa[arqKey] || mapa.blogueira;
}

function renderizarMensagemDia(texto) {
  const frase = String(texto || '').trim() || obterFallbackMensagemDia(arquetipoAtual);
  mensagemDiaAtual = frase;
  const el = document.getElementById('mensagemDiaTexto');
  if (el) el.textContent = frase;
}

function salvarMensagemDiaCache(texto, arqKey) {
  try {
    localStorage.setItem(STORAGE_KEY_QUOTE_CACHE, JSON.stringify({
      dia: obterChaveDiaLocal(),
      arquetipo: arqKey || arquetipoAtual,
      texto
    }));
  } catch (e) {
    // Ignora falha de storage
  }
}

function carregarMensagemDiaCacheOuFallback() {
  const fallback = obterFallbackMensagemDia(arquetipoAtual);
  try {
    const raw = localStorage.getItem(STORAGE_KEY_QUOTE_CACHE);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed.dia === obterChaveDiaLocal() && parsed.arquetipo === arquetipoAtual && parsed.texto) {
        renderizarMensagemDia(parsed.texto);
        return;
      }
    }
  } catch (e) {
    // Fallback abaixo
  }
  renderizarMensagemDia(fallback);
}

function normalizarTema(tema) {
  const limpo = String(tema || '').trim().toLowerCase();
  return TEMAS_VALIDOS.includes(limpo) ? limpo : 'rose';
}

function normalizarArquetipo(arq) {
  const limpo = String(arq || '').trim().toLowerCase();
  return ARQUETIPOS_CONFIG[limpo] ? limpo : 'blogueira';
}

function inferirArquetipoPorTema(tema) {
  const t = normalizarTema(tema);
  const encontrado = Object.entries(ARQUETIPOS_CONFIG).find(([, cfg]) => cfg.tema === t);
  return encontrado ? encontrado[0] : 'blogueira';
}

function aplicarTemaVisual(tema) {
  const validado = normalizarTema(tema);
  temaAtual = validado;
  document.documentElement.setAttribute('data-theme', validado);
}

function aplicarArquetipoVisual(arquetipo, aplicarTemaAssociado = true) {
  const validado = normalizarArquetipo(arquetipo);
  const cfg = ARQUETIPOS_CONFIG[validado];
  arquetipoAtual = validado;

  document.documentElement.setAttribute('data-arquetipo', validado);

  document.querySelectorAll('[data-arquetipo-choice]').forEach(btn => {
    const ativo = btn.getAttribute('data-arquetipo-choice') === validado;
    btn.classList.toggle('active', ativo);
  });

  const tagEl = document.getElementById('brandTagText');
  if (tagEl && cfg) tagEl.textContent = cfg.tag;

  const arqLabelEl = document.getElementById('perfilArquetipoValor');
  if (arqLabelEl && cfg) arqLabelEl.textContent = cfg.label;

  const headerTemaEl = document.getElementById('headerTemaResumo');
  if (headerTemaEl && cfg) headerTemaEl.textContent = `Tema ${cfg.label}`;

  if (aplicarTemaAssociado && cfg) {
    aplicarTemaVisual(cfg.tema);
    localStorage.setItem(STORAGE_KEY_TEMA, cfg.tema);
  }
}

function inicializarAparenciaLocal() {
  const arqSalvo = localStorage.getItem(STORAGE_KEY_ARQUETIPO);
  const temaSalvo = localStorage.getItem(STORAGE_KEY_TEMA);

  if (arqSalvo && ARQUETIPOS_CONFIG[arqSalvo]) {
    aplicarArquetipoVisual(arqSalvo, !temaSalvo);
    if (temaSalvo) aplicarTemaVisual(temaSalvo);
  } else if (temaSalvo) {
    aplicarTemaVisual(temaSalvo);
    aplicarArquetipoVisual(inferirArquetipoPorTema(temaSalvo), false);
  } else {
    aplicarArquetipoVisual('blogueira', true);
  }
}

async function selecionarArquétipo(arquetipo, opcoes = {}) {
  const { sincronizarPlanilha = true } = opcoes;
  const validado = normalizarArquetipo(arquetipo);
  const cfg = ARQUETIPOS_CONFIG[validado];

  aplicarArquetipoVisual(validado, true);
  localStorage.setItem(STORAGE_KEY_ARQUETIPO, validado);
  carregarMensagemDiaCacheOuFallback();

  if (sincronizarPlanilha && obterApiUrl() && cfg) {
    await sincronizarConfigPlanilha({ tema: validado, forcar_nova_mensagem: false });
  }
}

async function sincronizarConfigPlanilha(configParcial) {
  const apiUrl = obterApiUrl();
  if (!apiUrl || !configParcial || typeof configParcial !== 'object') return;

  try {
    const resp = await fetch(apiUrl, {
      method: 'POST',
      redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'salvar_config',
        config: configParcial
      })
    });
    const data = await resp.json();
    if (data && data.ok) {
      if (data.config) {
        aplicarConfigRemota(data.config, { preservarArquétipoLocal: true });
      }
      if (data.mensagem_dia) {
        renderizarMensagemDia(data.mensagem_dia);
        salvarMensagemDiaCache(data.mensagem_dia, arquetipoAtual);
      }
    }
  } catch (err) {
    console.warn('Não foi possível sincronizar preferências:', err.message || err);
  }
}

function formatarGeneroExibicao(genero) {
  const g = String(genero || '').trim().toLowerCase();
  if (!g) return 'Não informado';
  if (g === 'feminino') return 'Feminino';
  if (g === 'masculino') return 'Masculino';
  if (g === 'nao_binario' || g === 'não_binario' || g === 'nao binario' || g === 'não binario') {
    return 'Não binário';
  }
  if (g === 'prefiro_nao_informar' || g === 'prefiro nao informar') {
    return 'Prefiro não informar';
  }
  return formatarRotulo(g);
}

function atualizarAvatarEmTodoLugar(srcDataUrl, nomeLimpo) {
  const headerImg = document.getElementById('headerAvatarImg');
  const headerFallback = document.getElementById('headerAvatarFallback');
  const perfilImg = document.getElementById('perfilFotoPreviewImg');
  const perfilFallback = document.getElementById('perfilFotoFallbackLarge');

  const inicial = nomeLimpo ? nomeLimpo.charAt(0).toUpperCase() : '✨';

  if (headerFallback) headerFallback.textContent = inicial;
  if (perfilFallback) perfilFallback.textContent = inicial;

  if (srcDataUrl) {
    if (headerImg) {
      headerImg.src = srcDataUrl;
      headerImg.style.display = 'block';
    }
    if (headerFallback) headerFallback.style.display = 'none';

    if (perfilImg) {
      perfilImg.src = srcDataUrl;
      perfilImg.style.display = 'block';
    }
    if (perfilFallback) perfilFallback.style.display = 'none';
  } else {
    if (headerImg) {
      headerImg.removeAttribute('src');
      headerImg.style.display = 'none';
    }
    if (headerFallback) headerFallback.style.display = 'flex';

    if (!fotoPerfilNova) {
      if (perfilImg) {
        perfilImg.removeAttribute('src');
        perfilImg.style.display = 'none';
      }
      if (perfilFallback) perfilFallback.style.display = 'flex';
    }
  }
}

function atualizarUiPerfilUsuario() {
  const arqEl = document.getElementById('perfilArquetipoValor');
  const headerNomeEl = document.getElementById('headerNomeUsuario');

  const nomeLimpo = String(perfilUsuario.nome || '').trim();
  const idadeLimpa = String(perfilUsuario.idade || '').trim();
  const generoLimpo = String(perfilUsuario.genero || '').trim();
  const temaNome = ARQUETIPOS_CONFIG[arquetipoAtual]?.label || 'Blogueira';

  if (arqEl) arqEl.textContent = temaNome;
  if (headerNomeEl) headerNomeEl.textContent = nomeLimpo || 'Meu Perfil';

  const inputNome = document.getElementById('perfilNomeInput');
  const inputIdade = document.getElementById('perfilIdadeInput');
  const inputGenero = document.getElementById('perfilGeneroInput');

  if (inputNome && document.activeElement !== inputNome) inputNome.value = nomeLimpo;
  if (inputIdade && document.activeElement !== inputIdade) inputIdade.value = idadeLimpa;
  if (inputGenero && document.activeElement !== inputGenero) inputGenero.value = generoLimpo;

  atualizarAvatarEmTodoLugar(perfilUsuario.fotoData, nomeLimpo);
  atualizarResumoConexaoUsuario();
}

async function selecionarFotoPerfil(event) {
  const file = event.target.files && event.target.files[0];
  const nomeArqEl = document.getElementById('perfilFotoNomeArquivo');
  if (!file) return;

  try {
    const proc = await redimensionarImagem(file, 640);
    fotoPerfilNova = {
      base64: proc.base64,
      mime: proc.mime,
      nome: file.name,
      dataUrl: proc.dataUrl
    };
    const perfilImg = document.getElementById('perfilFotoPreviewImg');
    const perfilFallback = document.getElementById('perfilFotoFallbackLarge');
    if (perfilImg) {
      perfilImg.src = proc.dataUrl;
      perfilImg.style.display = 'block';
    }
    if (perfilFallback) perfilFallback.style.display = 'none';
    if (nomeArqEl) nomeArqEl.textContent = `Selecionada: ${file.name}`;
  } catch (err) {
    fotoPerfilNova = null;
    mostrarFeedbackPerfil(err.message, 'err');
  }
}

function mostrarFeedbackPerfil(msg, tipo) {
  const el = document.getElementById('feedbackPerfil');
  if (!el) return;
  el.className = 'feedback-box';
  if (!msg) {
    el.textContent = '';
    return;
  }
  el.textContent = msg;
  if (tipo) el.classList.add(tipo);
}

async function salvarPerfilUsuarioForm(event) {
  event.preventDefault();
  const apiUrl = obterApiUrl();
  const btn = document.getElementById('btnSalvarPerfil');

  const nomeVal = String(document.getElementById('perfilNomeInput')?.value || '').trim();
  const idadeVal = String(document.getElementById('perfilIdadeInput')?.value || '').trim();
  const generoVal = String(document.getElementById('perfilGeneroInput')?.value || '').trim();

  mostrarFeedbackPerfil('', '');

  if (idadeVal !== '') {
    const num = Number(idadeVal);
    if (!Number.isInteger(num) || num < 1 || num > 120) {
      mostrarFeedbackPerfil('Informe uma idade válida entre 1 e 120 anos.', 'err');
      return;
    }
  }

  perfilUsuario.nome = nomeVal;
  perfilUsuario.idade = idadeVal;
  perfilUsuario.genero = generoVal;
  if (fotoPerfilNova && fotoPerfilNova.dataUrl) {
    perfilUsuario.fotoData = fotoPerfilNova.dataUrl;
  }
  atualizarUiPerfilUsuario();

  if (!apiUrl) {
    mostrarFeedbackPerfil('Perfil atualizado neste aparelho! Conecte seu estúdio para sincronizar.', 'ok');
    return;
  }

  if (btn) {
    btn.disabled = true;
    btn.textContent = 'Salvando...';
  }

  const payloadConfig = {
    nome: nomeVal,
    idade: idadeVal,
    genero: generoVal,
    tema: arquetipoAtual
  };

  if (fotoPerfilNova) {
    payloadConfig.foto_base64 = fotoPerfilNova.base64;
    payloadConfig.foto_mime = fotoPerfilNova.mime;
    payloadConfig.foto_nome = fotoPerfilNova.nome;
  }

  try {
    const resp = await fetch(apiUrl, {
      method: 'POST',
      redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'salvar_config',
        config: payloadConfig
      })
    });
    const data = await resp.json();
    if (!data.ok) {
      throw new Error(data.error || 'Não foi possível salvar seu perfil agora.');
    }

    fotoPerfilNova = null;
    const nomeArqEl = document.getElementById('perfilFotoNomeArquivo');
    if (nomeArqEl) nomeArqEl.textContent = 'Nenhuma nova foto selecionada';

    if (data.config) {
      aplicarConfigRemota(data.config, { preservarArquétipoLocal: true });
    }
    if (data.mensagem_dia) {
      renderizarMensagemDia(data.mensagem_dia);
      salvarMensagemDiaCache(data.mensagem_dia, arquetipoAtual);
    }

    mostrarFeedbackPerfil('Seu perfil foi salvo com sucesso!', 'ok');
  } catch (err) {
    mostrarFeedbackPerfil(`Não foi possível salvar: ${err.message}`, 'err');
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = 'Salvar perfil';
    }
  }
}

function atualizarResumoConexaoUsuario() {
  const urlSalva = obterApiUrl();
  const statusEl = document.getElementById('usuarioStatusConexaoTexto');
  const linkEl = document.getElementById('usuarioLinkDiretoTexto');
  const btnCopiar = document.getElementById('btnUsuarioCopiarLink');
  const linkDireto = gerarLinkDiretoApi(urlSalva);

  if (statusEl) {
    statusEl.textContent = urlSalva ? 'Conectado' : 'Desconectado';
  }
  if (linkEl) {
    linkEl.textContent = linkDireto || 'Não disponível';
  }
  if (btnCopiar) {
    btnCopiar.disabled = !linkDireto;
  }
}

function aplicarConfigRemota(configObj, opcoes = {}) {
  if (!configObj || typeof configObj !== 'object') return;
  const { preservarArquétipoLocal = false } = opcoes;

  perfilUsuario = {
    nome: String(configObj.nome ?? perfilUsuario.nome ?? '').trim(),
    idade: String(configObj.idade ?? perfilUsuario.idade ?? '').trim(),
    genero: String(configObj.genero ?? perfilUsuario.genero ?? '').trim(),
    fotoData: String(configObj.foto_data ?? perfilUsuario.fotoData ?? '').trim()
  };

  if (configObj.tema) {
    const brutoTema = String(configObj.tema).trim().toLowerCase();
    const arqPorNome = ARQUETIPOS_CONFIG[brutoTema] ? brutoTema : '';
    const temaRemoto = arqPorNome ? ARQUETIPOS_CONFIG[arqPorNome].tema : normalizarTema(brutoTema);
    const arqInferido = arqPorNome || inferirArquetipoPorTema(temaRemoto);

    aplicarTemaVisual(temaRemoto);
    localStorage.setItem(STORAGE_KEY_TEMA, temaRemoto);

    if (!preservarArquétipoLocal) {
      aplicarArquetipoVisual(arqInferido, false);
      localStorage.setItem(STORAGE_KEY_ARQUETIPO, arqInferido);
      carregarMensagemDiaCacheOuFallback();
    }
  }

  atualizarUiPerfilUsuario();
}

function gerarLinkDiretoApi(apiUrl) {
  const limpo = String(apiUrl || '').trim();
  if (!limpo) return '';
  try {
    const urlBase = new URL(window.location.href);
    urlBase.searchParams.set('api', limpo);
    return urlBase.toString();
  } catch (e) {
    const sep = window.location.href.includes('?') ? '&' : '?';
    return `${window.location.href}${sep}api=${encodeURIComponent(limpo)}`;
  }
}

/* Gerador local de QR Code (Byte mode, correção L, até ~2953 bytes) sem rede externa */
const _QR_LOCAL = (() => {
  const EXP = new Uint8Array(256);
  const LOG = new Uint8Array(256);
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = x;
    LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  EXP[255] = EXP[0];

  const gfMul = (a, b) => (a && b ? EXP[(LOG[a] + LOG[b]) % 255] : 0);

  function rsGenerator(nsym) {
    let poly = [1];
    for (let i = 0; i < nsym; i++) {
      const next = new Array(poly.length + 1).fill(0);
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], EXP[i]);
      }
      poly = next;
    }
    return poly;
  }

  function rsEncode(data, nsym) {
    const gen = rsGenerator(nsym);
    const res = new Array(nsym).fill(0);
    for (let i = 0; i < data.length; i++) {
      const factor = data[i] ^ res[0];
      res.shift();
      res.push(0);
      for (let j = 0; j < nsym; j++) {
        res[j] ^= gfMul(gen[j], factor);
      }
    }
    return res;
  }

  const EC_L = [
    null,
    [1, 19, 7], [1, 34, 10], [1, 55, 15], [1, 80, 20], [1, 108, 26],
    [2, 68, 18], [2, 78, 20], [2, 97, 24], [2, 116, 30], [2, 68, 18],
    [4, 81, 20], [2, 92, 24], [4, 107, 26], [3, 115, 30], [5, 87, 22],
    [5, 98, 24], [1, 107, 28], [5, 120, 30], [3, 113, 28], [3, 107, 28],
    [4, 116, 28], [2, 111, 28], [4, 121, 30], [6, 117, 30], [8, 106, 26],
    [10, 114, 28], [8, 122, 30], [3, 117, 30], [7, 116, 30], [5, 115, 30],
    [13, 115, 30], [17, 115, 30], [17, 115, 30], [13, 115, 30], [12, 121, 30],
    [6, 121, 30], [17, 122, 30], [4, 122, 30], [20, 117, 30], [19, 118, 30]
  ];

  const ALIGN_CENTERS = [
    null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34],
    [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50], [6, 30, 54], [6, 32, 58], [6, 34, 62],
    [6, 26, 46, 66], [6, 26, 48, 70], [6, 26, 50, 74], [6, 30, 54, 78], [6, 30, 56, 82], [6, 30, 58, 86], [6, 34, 62, 90]
  ];

  const BCH_FORMAT = 0x537;
  const BCH_VERSION = 0x1f25;

  function bchEncode(data, poly, bits) {
    let reg = data << bits;
    const msb = 1 << (bits + (32 - Math.clz32(poly)) - 1);
    for (let i = bits + (32 - Math.clz32(poly)) - 1; i >= bits; i--) {
      if ((reg >> i) & 1) {
        reg ^= poly << (i - bits);
      }
    }
    return ((data << bits) | reg) & ((1 << (bits + (32 - Math.clz32(poly)))) - 1);
  }

  function escolherVersao(byteLen) {
    for (let v = 1; v <= 20; v++) {
      const [blocks, dataPerBlock, ecPerBlock] = EC_L[v];
      const totalDataBits = blocks * dataPerBlock * 8;
      const countBits = v <= 9 ? 8 : 16;
      const neededBits = 4 + countBits + byteLen * 8;
      if (neededBits <= totalDataBits) {
        return { version: v, blocks, dataPerBlock, ecPerBlock, totalDataBits, countBits };
      }
    }
    return null;
  }

  function montarMatriz(text) {
    const bytes = new TextEncoder().encode(text);
    const info = escolherVersao(bytes.length);
    if (!info) return null;

    const { version, blocks, dataPerBlock, ecPerBlock, totalDataBits, countBits } = info;
    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
    };

    pushBits(0b0100, 4);
    pushBits(bytes.length, countBits);
    for (let i = 0; i < bytes.length; i++) pushBits(bytes[i], 8);

    const remBits = totalDataBits - bits.length;
    pushBits(0, Math.min(4, remBits));
    while (bits.length % 8 !== 0) bits.push(0);

    const dataBytes = [];
    for (let i = 0; i < bits.length; i += 8) {
      let b = 0;
      for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
      dataBytes.push(b);
    }
    const totalDataBytes = totalDataBits / 8;
    let padToggle = 0;
    while (dataBytes.length < totalDataBytes) {
      dataBytes.push(padToggle ? 0x11 : 0xec);
      padToggle ^= 1;
    }

    const dataChunks = [];
    const ecChunks = [];
    for (let b = 0; b < blocks; b++) {
      const chunk = dataBytes.slice(b * dataPerBlock, (b + 1) * dataPerBlock);
      dataChunks.push(chunk);
      ecChunks.push(rsEncode(chunk, ecPerBlock));
    }

    const finalBytes = [];
    for (let i = 0; i < dataPerBlock; i++) {
      for (let b = 0; b < blocks; b++) finalBytes.push(dataChunks[b][i]);
    }
    for (let i = 0; i < ecPerBlock; i++) {
      for (let b = 0; b < blocks; b++) finalBytes.push(ecChunks[b][i]);
    }

    const size = version * 4 + 17;
    const grid = Array.from({ length: size }, () => new Int8Array(size));
    const fixed = Array.from({ length: size }, () => new Uint8Array(size));

    const setFixed = (r, c, val) => {
      if (r >= 0 && r < size && c >= 0 && c < size) {
        grid[r][c] = val ? 1 : 0;
        fixed[r][c] = 1;
      }
    };

    const drawFinder = (r0, c0) => {
      for (let r = -1; r <= 7; r++) {
        for (let c = -1; c <= 7; c++) {
          const inOuter = r === -1 || r === 7 || c === -1 || c === 7;
          const inRim = r === 0 || r === 6 || c === 0 || c === 6;
          const inCore = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          const dark = !inOuter && (inRim || inCore);
          setFixed(r0 + r, c0 + c, dark ? 1 : 0);
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    for (let i = 8; i < size - 8; i++) {
      setFixed(6, i, i % 2 === 0 ? 1 : 0);
      setFixed(i, 6, i % 2 === 0 ? 1 : 0);
    }

    const centers = ALIGN_CENTERS[version] || [];
    for (let i = 0; i < centers.length; i++) {
      for (let j = 0; j < centers.length; j++) {
        const cr = centers[i];
        const cc = centers[j];
        if ((cr < 9 && cc < 9) || (cr < 9 && cc > size - 10) || (cr > size - 10 && cc < 9)) continue;
        for (let r = -2; r <= 2; r++) {
          for (let c = -2; c <= 2; c++) {
            const dark = Math.abs(r) === 2 || Math.abs(c) === 2 || (r === 0 && c === 0);
            setFixed(cr + r, cc + c, dark ? 1 : 0);
          }
        }
      }
    }

    setFixed(size - 8, 8, 1);

    for (let i = 0; i < 9; i++) {
      if (i !== 6) {
        fixed[8][i] = 1;
        fixed[i][8] = 1;
      }
    }
    for (let i = 0; i < 8; i++) {
      fixed[8][size - 1 - i] = 1;
      fixed[size - 1 - i][8] = 1;
    }

    if (version >= 7) {
      const verBits = bchEncode(version, BCH_VERSION, 12);
      for (let i = 0; i < 18; i++) {
        const bit = (verBits >> i) & 1;
        const r = Math.floor(i / 3);
        const c = size - 11 + (i % 3);
        fixed[r][c] = 1;
        grid[r][c] = bit;
        fixed[c][r] = 1;
        grid[c][r] = bit;
      }
    }

    let bitIdx = 0;
    const totalBits = finalBytes.length * 8;
    let dir = -1;
    for (let col = size - 1; col > 0; col -= 2) {
      if (col === 6) col = 5;
      for (let count = 0; count < size; count++) {
        const row = dir === -1 ? size - 1 - count : count;
        for (let cOffset = 0; cOffset < 2; cOffset++) {
          const c = col - cOffset;
          if (!fixed[row][c]) {
            const val = bitIdx < totalBits ? ((finalBytes[bitIdx >> 3] >> (7 - (bitIdx & 7))) & 1) : 0;
            bitIdx++;
            grid[row][c] = val;
          }
        }
      }
      dir = -dir;
    }

    const maskFn = (r, c) => (r + c) % 2 === 0;
    const masked = Array.from({ length: size }, (_, r) => {
      const rowArr = new Uint8Array(size);
      for (let c = 0; c < size; c++) {
        rowArr[c] = fixed[r][c] ? grid[r][c] : (grid[r][c] ^ (maskFn(r, c) ? 1 : 0));
      }
      return rowArr;
    });

    const formatInfo = bchEncode((0b01 << 3) | 0, BCH_FORMAT, 10) ^ 0x5412;
    const fmtBits = [];
    for (let i = 14; i >= 0; i--) fmtBits.push((formatInfo >> i) & 1);

    const hCoords = [
      [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
      [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]
    ];
    for (let i = 0; i < 15; i++) {
      const [r, c] = hCoords[i];
      masked[r][c] = fmtBits[i];
    }

    const vCoords = [
      [size - 1, 8], [size - 2, 8], [size - 3, 8], [size - 4, 8], [size - 5, 8], [size - 6, 8], [size - 7, 8],
      [8, size - 8], [8, size - 7], [8, size - 6], [8, size - 5], [8, size - 4], [8, size - 3], [8, size - 2], [8, size - 1]
    ];
    for (let i = 0; i < 15; i++) {
      const [r, c] = vCoords[i];
      masked[r][c] = fmtBits[i];
    }

    return masked;
  }

  function drawToCanvas(canvas, placeholder, text, sizePx) {
    if (!canvas) return;
    if (!text) {
      canvas.style.display = 'none';
      if (placeholder) placeholder.style.display = '';
      return;
    }

    const matrix = montarMatriz(text);
    const ctx = canvas.getContext('2d');
    canvas.width = sizePx;
    canvas.height = sizePx;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, sizePx, sizePx);

    if (!matrix) {
      ctx.fillStyle = '#3b2630';
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Link longo para QR.', sizePx / 2, sizePx / 2 - 6);
      ctx.fillText('Use Copiar link direto.', sizePx / 2, sizePx / 2 + 12);
      canvas.style.display = 'block';
      if (placeholder) placeholder.style.display = 'none';
      return;
    }

    const quiet = 4;
    const totalModules = matrix.length + quiet * 2;
    const scale = Math.max(1, Math.floor(sizePx / totalModules));
    const drawnSize = totalModules * scale;
    const offset = Math.floor((sizePx - drawnSize) / 2);

    ctx.fillStyle = '#111111';
    for (let r = 0; r < matrix.length; r++) {
      for (let c = 0; c < matrix.length; c++) {
        if (matrix[r][c]) {
          ctx.fillRect(offset + (c + quiet) * scale, offset + (r + quiet) * scale, scale, scale);
        }
      }
    }

    canvas.style.display = 'block';
    if (placeholder) placeholder.style.display = 'none';
  }

  return { drawToCanvas };
})();

function atualizarLinkDiretoUi(apiUrl) {
  const previewEl = document.getElementById('linkDiretoPreview');
  const btnCopiar = document.getElementById('btnCopiarLinkDireto');
  const canvasConexao = document.getElementById('qrConexaoCanvas');
  const placeholderConexao = document.getElementById('qrConexaoPlaceholder');
  const canvasUsuario = document.getElementById('qrUsuarioCanvas');
  const placeholderUsuario = document.getElementById('qrUsuarioPlaceholder');
  const linkDireto = gerarLinkDiretoApi(apiUrl);

  if (!linkDireto) {
    if (previewEl) {
      previewEl.textContent = 'QR Code para outros aparelhos: conecte o estúdio para gerar';
    }
    if (btnCopiar) btnCopiar.disabled = true;
    _QR_LOCAL.drawToCanvas(canvasConexao, placeholderConexao, '', 160);
    _QR_LOCAL.drawToCanvas(canvasUsuario, placeholderUsuario, '', 144);
  } else {
    if (previewEl) {
      previewEl.textContent = 'QR Code pronto para escanear no celular:';
    }
    if (btnCopiar) btnCopiar.disabled = false;
    _QR_LOCAL.drawToCanvas(canvasConexao, placeholderConexao, linkDireto, 160);
    _QR_LOCAL.drawToCanvas(canvasUsuario, placeholderUsuario, linkDireto, 144);
  }

  atualizarResumoConexaoUsuario();
}

async function copiarLinkDiretoApi() {
  const apiUrl = obterApiUrl();
  const linkDireto = gerarLinkDiretoApi(apiUrl);
  if (!linkDireto) return;

  try {
    await navigator.clipboard.writeText(linkDireto);
    mostrarFeedbackConexao('Link direto copiado! Guarde nos favoritos ou abra em outro aparelho.', 'ok');
  } catch (e) {
    mostrarFeedbackConexao(`Link direto: ${linkDireto}`, 'ok');
  }
}

function obterApiUrl() {
  return String(localStorage.getItem(STORAGE_KEY_API_URL) || '').trim();
}
function definirVisibilidadePainelConexao(mostrar) {
  const painel = document.getElementById('painelConexao');
  if (!painel) return;
  painel.style.display = mostrar ? '' : 'none';
}

function atualizarBadgeConexao(conectado, textoCustom) {
  const badge = document.getElementById('badgeStatusConexao');
  if (!badge) return;
  badge.classList.toggle('connected', Boolean(conectado));
  badge.classList.toggle('disconnected', !conectado);
  badge.textContent = textoCustom || (conectado ? 'Conectado' : 'Desconectado');
  atualizarResumoConexaoUsuario();
}

function mostrarFeedbackConexao(msg, tipo) {
  const el = document.getElementById('feedbackConexao');
  if (!el) return;
  el.className = 'feedback-box';
  if (!msg) {
    el.textContent = '';
    return;
  }
  el.textContent = msg;
  if (tipo) el.classList.add(tipo);
}

function alternarPainelConexao(forcarEstado) {
  const painel = document.getElementById('painelConexao');
  if (!painel) return;
  const estaVisivel = painel.style.display !== 'none';
  const proximoEstado = typeof forcarEstado === 'boolean' ? forcarEstado : !estaVisivel;
  definirVisibilidadePainelConexao(proximoEstado);
}

function registrarAtalhoConexao() {
  document.addEventListener('keydown', event => {
    if (event.altKey && String(event.key || '').toLowerCase() === 'c') {
      event.preventDefault();
      alternarPainelConexao();
    }
  });
}

function registrarEventosModalEdicao() {
  const modal = document.getElementById('modalEditarPeca');
  if (modal) {
    modal.addEventListener('click', event => {
      if (event.target === modal) {
        fecharModalEdicao();
      }
    });
  }

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      const ativo = document.getElementById('modalEditarPeca')?.classList.contains('open');
      if (ativo) fecharModalEdicao();
    }
  });
}

function inicializarConexao() {
  let urlSalva = obterApiUrl();
  const params = new URLSearchParams(window.location.search || '');
  const apiParam = String(params.get('api') || '').trim();

  if (!urlSalva && apiParam && /^https:\/\/script\.google\.com\/macros\/s\/.+\/exec/i.test(apiParam)) {
    urlSalva = apiParam;
    localStorage.setItem(STORAGE_KEY_API_URL, urlSalva);
  }

  const input = document.getElementById('apiUrlInput');
  if (input) input.value = urlSalva;
  atualizarLinkDiretoUi(urlSalva);

  if (!urlSalva) {
    atualizarBadgeConexao(false, 'Desconectado');
    definirVisibilidadePainelConexao(true);
    const statusEl = document.getElementById('statusConsulta');
    if (statusEl) {
      statusEl.textContent = 'Conecte o link do seu estúdio para visualizar suas peças.';
    }
    return;
  }

  atualizarBadgeConexao(true, 'Conectado');
  definirVisibilidadePainelConexao(false);
  carregarItenscloset();
}

async function salvarConexaoApi() {
  const input = document.getElementById('apiUrlInput');
  const btn = document.getElementById('btnSalvarConexao');
  const url = String(input?.value || '').trim();

  mostrarFeedbackConexao('', '');

  if (!url || !/^https:\/\/script\.google\.com\/macros\/s\/.+\/exec/i.test(url)) {
    mostrarFeedbackConexao('Informe um link válido do seu estúdio publicado.', 'err');
    return;
  }

  if (btn) {
    btn.disabled = true;
    btn.textContent = 'Conectando...';
  }

  try {
    const sep = url.includes('?') ? '&' : '?';
    const resp = await fetch(`${url}${sep}action=ping&t=${Date.now()}`, { redirect: 'follow' });
    const data = await resp.json();
    if (!data.ok) {
      throw new Error(data.error || 'Não foi possível validar a conexão com o estúdio.');
    }

    localStorage.setItem(STORAGE_KEY_API_URL, url);
    atualizarLinkDiretoUi(url);
    atualizarBadgeConexao(true, 'Conectado');
    mostrarFeedbackConexao('Estúdio conectado e salvo neste aparelho!', 'ok');
    definirVisibilidadePainelConexao(false);

    if (data.config) {
      aplicarConfigRemota(data.config);
    }
    if (data.mensagem_dia) {
      renderizarMensagemDia(data.mensagem_dia);
      salvarMensagemDiaCache(data.mensagem_dia, arquetipoAtual);
    }
    await sincronizarConfigPlanilha({ link: url, tema: arquetipoAtual });

    await carregarItenscloset();
  } catch (err) {
    atualizarBadgeConexao(false, 'Falha na conexão');
    mostrarFeedbackConexao(`Não foi possível conectar: ${err.message}`, 'err');
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = 'Conectar estúdio';
    }
  }
}

function limparConexaoApi() {
  localStorage.removeItem(STORAGE_KEY_API_URL);
  const input = document.getElementById('apiUrlInput');
  if (input) input.value = '';
  atualizarLinkDiretoUi('');
  itenscloset = [];
  perfilUsuario = { nome: '', idade: '', genero: '', fotoData: '' };
  atualizarUiPerfilUsuario();
  atualizarBadgeConexao(false, 'Desconectado');
  mostrarFeedbackConexao('Conexão removida deste aparelho. Cole o link do seu estúdio para conectar novamente.', 'err');
  definirVisibilidadePainelConexao(true);
  renderizarConsulta([]);
  renderizarMiniaturasLook();
}

function definirDataHoje() {
  const el = document.getElementById('dataInput');
  if (!el) return;
  const hoje = new Date();
  const yyyy = hoje.getFullYear();
  const mm = String(hoje.getMonth() + 1).padStart(2, '0');
  const dd = String(hoje.getDate()).padStart(2, '0');
  el.value = `${yyyy}-${mm}-${dd}`;
}

function formatarRotulo(valor) {
  const limpo = String(valor || '').trim();
  if (!limpo) return '';
  return limpo
    .replace(/_/g, ' ')
    .replace(/\b\w/g, ch => ch.toUpperCase());
}

function popularSelectsCategorias() {
  const filtroCat = document.getElementById('filtroCategoria');
  const cadCat = document.getElementById('categoriaInput');
  const editCat = document.getElementById('editCategoriaInput');

  if (filtroCat) {
    filtroCat.innerHTML = '<option value="todas">Todas as categorias</option>';
    Object.entries(CATEGORIAS_CONFIG).forEach(([key, cfg]) => {
      if (key === 'modelo') return;
      const opt = document.createElement('option');
      opt.value = key;
      opt.textContent = cfg.label;
      filtroCat.appendChild(opt);
    });
  }

  if (cadCat) {
    cadCat.innerHTML = '<option value="">Selecione...</option>';
    Object.entries(CATEGORIAS_CONFIG).forEach(([key, cfg]) => {
      if (key === 'modelo') return;
      const opt = document.createElement('option');
      opt.value = key;
      opt.textContent = cfg.label;
      cadCat.appendChild(opt);
    });
  }

  if (editCat) {
    editCat.innerHTML = '<option value="">Selecione...</option>';
    Object.entries(CATEGORIAS_CONFIG).forEach(([key, cfg]) => {
      if (key === 'modelo') return;
      const opt = document.createElement('option');
      opt.value = key;
      opt.textContent = cfg.label;
      editCat.appendChild(opt);
    });
  }
}

function trocarAba(aba) {
  const mapa = {
    consulta: { tab: 'tabConsulta', sec: 'sectionConsulta' },
    cadastro: { tab: 'tabCadastro', sec: 'sectionCadastro' },
    look: { tab: 'tabLook', sec: 'sectionLook' },
    usuario: { tab: 'btnEngrenagemUsuario', sec: 'sectionUsuario' }
  };

  Object.entries(mapa).forEach(([key, ids]) => {
    const ativa = key === aba;
    document.getElementById(ids.tab)?.classList.toggle('active', ativa);
    document.getElementById(ids.sec)?.classList.toggle('active', ativa);
  });

  if (aba === 'consulta' || aba === 'look' || aba === 'usuario') {
    if (obterApiUrl()) {
      carregarItenscloset();
    } else if (aba !== 'usuario') {
      definirVisibilidadePainelConexao(true);
    }
  }
}

function definirModoCadastro(modo) {
  modoCadastro = modo === 'modelo' ? 'modelo' : 'peca';
  const isModelo = modoCadastro === 'modelo';

  document.getElementById('btnModoPeca')?.classList.toggle('active', !isModelo);
  document.getElementById('btnModoModelo')?.classList.toggle('active', isModelo);

  const catSelect = document.getElementById('categoriaInput');
  const subSelect = document.getElementById('subcategoriaInput');
  const dispSelect = document.getElementById('disponivelInput');
  const blocoAvancado = document.getElementById('blocoOpcoesAvancadas');
  const obsInput = document.getElementById('obsInput');

  const grupoCat = document.getElementById('grupoCategoriaPeca');
  const grupoSub = document.getElementById('grupoSubcategoriaPeca');
  const grupoDisp = document.getElementById('grupoDisponivelPeca');
  const grupoObs = document.getElementById('grupoObsPeca');

  if (catSelect) {
    catSelect.disabled = isModelo;
    catSelect.required = !isModelo;
    if (isModelo) catSelect.value = '';
  }
  if (grupoCat) grupoCat.classList.toggle('is-disabled', isModelo);

  if (subSelect) {
    subSelect.disabled = true;
    subSelect.required = !isModelo;
    subSelect.innerHTML = isModelo
      ? '<option value="">Não aplicável para modelo</option>'
      : '<option value="">Selecione a categoria primeiro...</option>';
  }
  if (grupoSub) grupoSub.classList.toggle('is-disabled', isModelo);

  if (dispSelect) {
    dispSelect.disabled = isModelo;
    if (isModelo) dispSelect.value = '1';
  }
  if (grupoDisp) grupoDisp.classList.toggle('is-disabled', isModelo);

  if (blocoAvancado) {
    if (isModelo) {
      blocoAvancado.open = false;
      ['estiloInput', 'climaInput', 'ocasiaoInput', 'corInput'].forEach(id => {
        const el = document.getElementById(id);
        if (el) {
          el.value = '';
          el.disabled = true;
        }
      });
    } else {
      ['estiloInput', 'climaInput', 'ocasiaoInput', 'corInput'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.disabled = false;
      });
    }
    blocoAvancado.classList.toggle('is-disabled', isModelo);
  }

  if (obsInput) {
    obsInput.disabled = isModelo;
    if (isModelo) obsInput.value = '';
  }
  if (grupoObs) grupoObs.classList.toggle('is-disabled', isModelo);

  atualizarGuiaFotoIdeal(isModelo ? 'modelo' : (catSelect?.value || ''));
}

function aoMudarCategoria() {
  if (modoCadastro === 'modelo') return;
  const catKey = document.getElementById('categoriaInput')?.value || '';
  const subSelect = document.getElementById('subcategoriaInput');
  if (!subSelect) return;

  subSelect.innerHTML = '';
  if (!catKey || !CATEGORIAS_CONFIG[catKey]) {
    subSelect.disabled = true;
    subSelect.innerHTML = '<option value="">Selecione a categoria primeiro...</option>';
    atualizarGuiaFotoIdeal('');
    return;
  }

  subSelect.disabled = false;
  subSelect.innerHTML = '<option value="">Selecione...</option>';
  CATEGORIAS_CONFIG[catKey].subcategorias.forEach(sub => {
    const opt = document.createElement('option');
    opt.value = sub;
    opt.textContent = formatarRotulo(sub);
    subSelect.appendChild(opt);
  });

  atualizarGuiaFotoIdeal(catKey);
}

function atualizarGuiaFotoIdeal(catKey = '') {
  const titulo = document.getElementById('fotoIdealTitulo');
  const badge = document.getElementById('fotoIdealBadge');
  const texto = document.getElementById('fotoIdealTexto');
  if (!titulo || !badge || !texto) return;

  if (catKey === 'modelo') {
    titulo.textContent = CATEGORIAS_CONFIG.modelo.guiaTitulo;
    badge.textContent = 'Modelo';
    texto.textContent = CATEGORIAS_CONFIG.modelo.guiaTexto;
    return;
  }

  titulo.textContent = 'Recomendação de Foto Ideal para Peça';
  badge.textContent = catKey ? CATEGORIAS_CONFIG[catKey].label : 'Peça';
  texto.textContent =
    'Fotografe a peça em superfície plana ou cabide, com boa iluminação natural, sem sombras duras e com o recorte ou estampa bem visíveis.';
}

async function redimensionarImagem(file, maxDim = MAX_DIM) {
  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Não foi possível ler a imagem escolhida.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Arquivo de imagem inválido.'));
    el.src = dataUrl;
  });

  let { width, height } = img;
  if (width > maxDim || height > maxDim) {
    const ratio = Math.min(maxDim / width, maxDim / height);
    width = Math.round(width * ratio);
    height = Math.round(height * ratio);
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(img, 0, 0, width, height);

  const isPng = file.type === 'image/png';
  const mime = isPng ? 'image/png' : 'image/jpeg';
  const outUrl = isPng ? canvas.toDataURL('image/png') : canvas.toDataURL('image/jpeg', 0.88);
  const base64 = outUrl.split(',')[1] || '';

  return { base64, mime, dataUrl: outUrl };
}

async function selecionarFotoCadastro(event) {
  const file = event.target.files && event.target.files[0];
  const imgEl = document.getElementById('previewCadastroImg');
  const lblEl = document.getElementById('previewCadastroLabel');

  if (!file) {
    fotoCadastro = null;
    if (imgEl) imgEl.style.display = 'none';
    if (lblEl) {
      lblEl.style.display = 'inline';
      lblEl.textContent = 'Nenhuma imagem selecionada';
    }
    return;
  }

  try {
    const proc = await redimensionarImagem(file);
    fotoCadastro = {
      base64: proc.base64,
      mime: proc.mime,
      nome: file.name,
      dataUrl: proc.dataUrl
    };
    if (imgEl) {
      imgEl.src = proc.dataUrl;
      imgEl.style.display = 'block';
    }
    if (lblEl) lblEl.style.display = 'none';
  } catch (err) {
    fotoCadastro = null;
    mostrarFeedbackCadastro(err.message, 'err');
  }
}

async function enviarCadastro(event) {
  event.preventDefault();
  const apiUrl = obterApiUrl();

  if (!apiUrl) {
    definirVisibilidadePainelConexao(true);
    mostrarFeedbackCadastro('Conecte o link do seu estúdio antes de salvar.', 'err');
    return;
  }

  if (!fotoCadastro) {
    mostrarFeedbackCadastro('Escolha uma foto antes de salvar.', 'err');
    return;
  }

  const isModelo = modoCadastro === 'modelo';
  const categoria = isModelo ? 'modelo' : (document.getElementById('categoriaInput')?.value || '');
  const subcategoria = isModelo ? 'corpo_inteiro' : (document.getElementById('subcategoriaInput')?.value || '');

  if (!categoria || (!isModelo && !subcategoria)) {
    mostrarFeedbackCadastro('Escolha a categoria e a subcategoria.', 'err');
    return;
  }

  const btn = document.getElementById('btnSalvarCadastro');
  if (btn) {
    btn.disabled = true;
    btn.textContent = 'Salvando no closet...';
  }
  mostrarFeedbackCadastro('', '');

  const payload = {
    data: document.getElementById('dataInput')?.value || '',
    categoria,
    subcategoria,
    estilo: isModelo ? '' : (document.getElementById('estiloInput')?.value || ''),
    clima: isModelo ? '' : (document.getElementById('climaInput')?.value || ''),
    ocasiao: isModelo ? '' : (document.getElementById('ocasiaoInput')?.value || ''),
    cor: isModelo ? '' : (document.getElementById('corInput')?.value || ''),
    obs: isModelo ? '' : (document.getElementById('obsInput')?.value.trim() || ''),
    disponivel: isModelo ? 1 : Number(document.getElementById('disponivelInput')?.value ?? 1),
    imagem_base64: fotoCadastro.base64,
    imagem_mime: fotoCadastro.mime,
    imagem_nome: fotoCadastro.nome
  };

  try {
    const resp = await fetch(apiUrl, {
      method: 'POST',
      redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    });

    const data = await resp.json();
    if (!data.ok) {
      throw new Error(data.error || 'Não foi possível salvar agora.');
    }

    if (!data.imagem_enviada) {
      mostrarFeedbackCadastro(
        `Item salvo, mas a foto não pôde ser armazenada:\n${data.imagem_erro || 'Tente novamente em instantes.'}`,
        'err'
      );
    } else {
      mostrarFeedbackCadastro('Salvo com sucesso no seu Closet!', 'ok');
      document.getElementById('formCadastro')?.reset();
      fotoCadastro = null;
      const imgEl = document.getElementById('previewCadastroImg');
      const lblEl = document.getElementById('previewCadastroLabel');
      if (imgEl) imgEl.style.display = 'none';
      if (lblEl) {
        lblEl.style.display = 'inline';
        lblEl.textContent = 'Nenhuma imagem selecionada';
      }
      definirDataHoje();
      definirModoCadastro(modoCadastro);
    }
  } catch (err) {
    mostrarFeedbackCadastro(`Não foi possível salvar: ${err.message}`, 'err');
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = 'Salvar no Closet';
    }
  }
}

function mostrarFeedbackCadastro(msg, tipo) {
  const el = document.getElementById('feedbackCadastro');
  if (!el) return;
  el.className = 'feedback-box';
  if (!msg) {
    el.textContent = '';
    return;
  }
  el.textContent = msg;
  if (tipo) el.classList.add(tipo);
}

async function carregarItenscloset() {
  const statusEl = document.getElementById('statusConsulta');
  const apiUrl = obterApiUrl();

  if (!apiUrl) {
    definirVisibilidadePainelConexao(true);
    if (statusEl) statusEl.textContent = 'Conecte o link do seu estúdio para ver suas peças.';
    return;
  }

  try {
    const sep = apiUrl.includes('?') ? '&' : '?';
    const resp = await fetch(`${apiUrl}${sep}t=${Date.now()}`, { redirect: 'follow' });
    const data = await resp.json();
    if (!data.ok) throw new Error(data.error || 'Não foi possível carregar suas peças.');

    if (data.config) {
      aplicarConfigRemota(data.config);
    }
    if (data.mensagem_dia) {
      renderizarMensagemDia(data.mensagem_dia);
      salvarMensagemDiaCache(data.mensagem_dia, arquetipoAtual);
    }

    itenscloset = Array.isArray(data.itens) ? data.itens : [];
    const totalPecas = itenscloset.filter(i => String(i.categoria).toLowerCase() !== 'modelo').length;
    if (statusEl) {
      statusEl.textContent = `${totalPecas} peça(s) no seu closet.`;
    }
    aplicarFiltrosConsulta();
    renderizarMiniaturasLook();
  } catch (err) {
    if (statusEl) statusEl.textContent = `Não foi possível carregar o closet: ${err.message}`;
  }
}

function obterSrcImagemItem(item) {
  if (!item) return '';
  if (item.img_data) return String(item.img_data);
  const raw = String(item.img || '').trim();
  if (/^https?:\/\//i.test(raw)) return raw;
  return '';
}

function aoMudarFiltroCategoriaConsulta() {
  const cat = document.getElementById('filtroCategoria')?.value || 'todas';
  const subSelect = document.getElementById('filtroSubcategoria');
  if (!subSelect) return;

  subSelect.innerHTML = '<option value="todas">Todas as subcategorias</option>';

  if (cat === 'todas') {
    subSelect.disabled = true;
    aplicarFiltrosConsulta();
    return;
  }

  const configuradas = CATEGORIAS_CONFIG[cat]?.subcategorias || [];
  const existentes = itenscloset
    .filter(item => String(item.categoria).toLowerCase() === cat.toLowerCase())
    .map(item => String(item.subcategoria || '').trim())
    .filter(Boolean);

  const todasSub = [...new Set([...configuradas, ...existentes])];
  todasSub.forEach(sub => {
    const opt = document.createElement('option');
    opt.value = sub;
    opt.textContent = formatarRotulo(sub);
    subSelect.appendChild(opt);
  });

  subSelect.disabled = false;
  aplicarFiltrosConsulta();
}

function aplicarFiltrosConsulta() {
  const termo = (document.getElementById('buscaTexto')?.value || '').trim().toLowerCase();
  const cat = document.getElementById('filtroCategoria')?.value || 'todas';
  const sub = document.getElementById('filtroSubcategoria')?.value || 'todas';
  const disp = document.getElementById('filtroDisponivel')?.value || 'todos';

  const filtrados = itenscloset.filter(item => {
    const catItem = String(item.categoria || '').trim().toLowerCase();
    if (catItem === 'modelo') return false;

    const bateCat = cat === 'todas' || catItem === cat.toLowerCase();
    const subItem = String(item.subcategoria || '').trim().toLowerCase();
    const bateSub = cat === 'todas' || sub === 'todas' || subItem === sub.toLowerCase();
    const bateDisp = disp === 'todos' || String(Number(item.disponivel) === 1 ? 1 : 0) === disp;

    const texto = [
      item.subcategoria,
      item.estilo,
      item.clima,
      item.ocasiao,
      item.cor,
      item.obs
    ].join(' ').toLowerCase();
    const bateTexto = !termo || texto.includes(termo);

    return bateCat && bateSub && bateDisp && bateTexto;
  });

  renderizarConsulta(filtrados);
}

function renderizarConsulta(lista) {
  const container = document.getElementById('listaConsulta');
  if (!container) return;

  if (!lista.length) {
    container.innerHTML = '<p class="hint">Nenhuma peça encontrada com os filtros atuais.</p>';
    return;
  }

  container.innerHTML = lista.map(item => {
    const src = obterSrcImagemItem(item);
    const dispAtivado = Number(item.disponivel) === 1;
    const subTitulo = formatarRotulo(item.subcategoria) || 'Peça';
    const catLabel = CATEGORIAS_CONFIG[String(item.categoria || '').toLowerCase()]?.label || formatarRotulo(item.categoria);

    const caracteristicas = [
      catLabel ? `Categoria: ${catLabel}` : '',
      item.estilo ? `Estilo: ${formatarRotulo(item.estilo)}` : '',
      item.clima ? `Clima: ${formatarRotulo(item.clima)}` : '',
      item.ocasiao ? `Ocasião: ${formatarRotulo(item.ocasiao)}` : '',
      item.cor ? `Cor: ${formatarRotulo(item.cor)}` : '',
      item.obs ? `Obs: ${item.obs}` : '',
      item.data ? `Data: ${item.data}` : ''
    ].filter(Boolean);

    return `
      <article class="item-card">
        <div class="item-card-top">
          <span class="subcat-corner">${escapeHtml(subTitulo)}</span>
          <div class="item-card-actions">
            <button
              type="button"
              class="card-action-btn"
              onclick="abrirModalEdicaoPeca(${item.id})"
              title="Editar peça"
            >
              ✏️
            </button>
            <button
              type="button"
              class="card-action-btn danger"
              onclick="excluirPecaItem(${item.id}, this)"
              title="Excluir peça"
            >
              ❌
            </button>
          </div>
        </div>
        ${src ? `<img class="item-photo" src="${src}" alt="${escapeHtml(subTitulo)}" loading="lazy" onerror="this.style.display='none'">` : ''}
        <div class="item-body">
          ${
            caracteristicas.length
              ? `
                <details class="item-details-box">
                  <summary class="item-details-summary">Detalhes (${caracteristicas.length})</summary>
                  <ul class="attr-list">${caracteristicas.map(c => `<li>${escapeHtml(c)}</li>`).join('')}</ul>
                </details>
              `
              : ''
          }
          <div class="switch-row">
            <span class="switch-label">Disponível</span>
            <label class="switch-toggle">
              <input
                type="checkbox"
                ${dispAtivado ? 'checked' : ''}
                onchange="alternarDisponibilidadeItem(${item.id}, this.checked ? 1 : 0, this)"
              />
              <span class="switch-slider"></span>
            </label>
          </div>
        </div>
      </article>
    `;
  }).join('');
}

function popularSubcategoriasEdicao(catKey, subAtual = '') {
  const subSelect = document.getElementById('editSubcategoriaInput');
  if (!subSelect) return;

  subSelect.innerHTML = '';
  if (!catKey || !CATEGORIAS_CONFIG[catKey]) {
    subSelect.innerHTML = '<option value="">Selecione a categoria primeiro...</option>';
    return;
  }

  const configuradas = CATEGORIAS_CONFIG[catKey].subcategorias || [];
  const todas = [...new Set([...configuradas, ...(subAtual ? [subAtual] : [])])];

  subSelect.innerHTML = '<option value="">Selecione...</option>';
  todas.forEach(sub => {
    const opt = document.createElement('option');
    opt.value = sub;
    opt.textContent = formatarRotulo(sub);
    if (String(sub).toLowerCase() === String(subAtual).toLowerCase()) {
      opt.selected = true;
    }
    subSelect.appendChild(opt);
  });
}

function aoMudarCategoriaEdicao() {
  const catKey = document.getElementById('editCategoriaInput')?.value || '';
  popularSubcategoriasEdicao(catKey, '');
}

function abrirModalEdicaoPeca(id) {
  const item = itenscloset.find(i => Number(i.id) === Number(id));
  if (!item) return;

  itemEmEdicao = item;
  fotoEdicaoNova = null;
  mostrarFeedbackEdicao('', '');

  document.getElementById('editPecaId').value = String(item.id);
  const catNorm = String(item.categoria || '').trim().toLowerCase();
  const catSelect = document.getElementById('editCategoriaInput');
  if (catSelect) {
    catSelect.value = CATEGORIAS_CONFIG[catNorm] ? catNorm : '';
  }

  popularSubcategoriasEdicao(catSelect?.value || '', String(item.subcategoria || '').trim());

  const dataInput = document.getElementById('editDataInput');
  if (dataInput) {
    const rawData = String(item.data || '').trim();
    dataInput.value = /^\d{4}-\d{2}-\d{2}$/.test(rawData) ? rawData : '';
  }

  const dispSelect = document.getElementById('editDisponivelInput');
  if (dispSelect) {
    dispSelect.value = Number(item.disponivel) === 0 ? '0' : '1';
  }

  const estiloEl = document.getElementById('editEstiloInput');
  const climaEl = document.getElementById('editClimaInput');
  const ocasiaoEl = document.getElementById('editOcasiaoInput');
  const corEl = document.getElementById('editCorInput');
  const obsEl = document.getElementById('editObsInput');
  const fotoInput = document.getElementById('editFotoInput');

  if (estiloEl) estiloEl.value = String(item.estilo || '').trim().toLowerCase();
  if (climaEl) climaEl.value = String(item.clima || '').trim().toLowerCase();
  if (ocasiaoEl) ocasiaoEl.value = String(item.ocasiao || '').trim().toLowerCase();
  if (corEl) corEl.value = String(item.cor || '').trim().toLowerCase();
  if (obsEl) obsEl.value = String(item.obs || '').trim();
  if (fotoInput) fotoInput.value = '';

  const imgEl = document.getElementById('previewEdicaoImg');
  const lblEl = document.getElementById('previewEdicaoLabel');
  const srcAtual = obterSrcImagemItem(item);

  if (srcAtual && imgEl) {
    imgEl.src = srcAtual;
    imgEl.style.display = 'block';
    if (lblEl) lblEl.style.display = 'none';
  } else {
    if (imgEl) {
      imgEl.removeAttribute('src');
      imgEl.style.display = 'none';
    }
    if (lblEl) {
      lblEl.style.display = 'inline';
      lblEl.textContent = 'Sem foto cadastrada';
    }
  }

  const modal = document.getElementById('modalEditarPeca');
  if (modal) {
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
  }
}

function fecharModalEdicao() {
  const modal = document.getElementById('modalEditarPeca');
  if (modal) {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
  }
  document.body.classList.remove('modal-open');
  itemEmEdicao = null;
  fotoEdicaoNova = null;
  mostrarFeedbackEdicao('', '');
}

function mostrarFeedbackEdicao(msg, tipo) {
  const el = document.getElementById('feedbackEdicaoPeca');
  if (!el) return;
  el.className = 'feedback-box';
  if (!msg) {
    el.textContent = '';
    return;
  }
  el.textContent = msg;
  if (tipo) el.classList.add(tipo);
}

async function selecionarFotoEdicao(event) {
  const file = event.target.files && event.target.files[0];
  const imgEl = document.getElementById('previewEdicaoImg');
  const lblEl = document.getElementById('previewEdicaoLabel');
  if (!file) return;

  try {
    const proc = await redimensionarImagem(file);
    fotoEdicaoNova = {
      base64: proc.base64,
      mime: proc.mime,
      nome: file.name,
      dataUrl: proc.dataUrl
    };
    if (imgEl) {
      imgEl.src = proc.dataUrl;
      imgEl.style.display = 'block';
    }
    if (lblEl) lblEl.style.display = 'none';
  } catch (err) {
    fotoEdicaoNova = null;
    mostrarFeedbackEdicao(err.message, 'err');
  }
}

async function salvarEdicaoPeca(event) {
  event.preventDefault();
  const apiUrl = obterApiUrl();
  if (!apiUrl) {
    definirVisibilidadePainelConexao(true);
    mostrarFeedbackEdicao('Conecte o link do seu estúdio antes de salvar.', 'err');
    return;
  }

  const id = Number(document.getElementById('editPecaId')?.value || 0);
  const categoria = String(document.getElementById('editCategoriaInput')?.value || '').trim();
  const subcategoria = String(document.getElementById('editSubcategoriaInput')?.value || '').trim();

  if (!id || !categoria || !subcategoria) {
    mostrarFeedbackEdicao('Selecione a categoria e a subcategoria da peça.', 'err');
    return;
  }

  const btn = document.getElementById('btnSalvarEdicaoPeca');
  if (btn) {
    btn.disabled = true;
    btn.textContent = 'Salvando...';
  }
  mostrarFeedbackEdicao('', '');

  const payload = {
    action: 'atualizar_peca',
    id,
    data: String(document.getElementById('editDataInput')?.value || '').trim(),
    categoria,
    subcategoria,
    estilo: String(document.getElementById('editEstiloInput')?.value || '').trim(),
    clima: String(document.getElementById('editClimaInput')?.value || '').trim(),
    ocasiao: String(document.getElementById('editOcasiaoInput')?.value || '').trim(),
    cor: String(document.getElementById('editCorInput')?.value || '').trim(),
    obs: String(document.getElementById('editObsInput')?.value || '').trim(),
    disponivel: Number(document.getElementById('editDisponivelInput')?.value ?? 1)
  };

  if (fotoEdicaoNova) {
    payload.imagem_base64 = fotoEdicaoNova.base64;
    payload.imagem_mime = fotoEdicaoNova.mime;
    payload.imagem_nome = fotoEdicaoNova.nome;
  }

  try {
    const resp = await fetch(apiUrl, {
      method: 'POST',
      redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    });

    const data = await resp.json();
    if (!data.ok) {
      throw new Error(data.error || 'Não foi possível atualizar a peça.');
    }

    await carregarItenscloset();
    fecharModalEdicao();
  } catch (err) {
    mostrarFeedbackEdicao(`Erro ao salvar alterações: ${err.message}`, 'err');
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = 'Salvar alterações';
    }
  }
}

async function excluirPecaItem(id, btnEl) {
  const apiUrl = obterApiUrl();
  if (!apiUrl) {
    definirVisibilidadePainelConexao(true);
    return;
  }

  const item = itenscloset.find(i => Number(i.id) === Number(id));
  const nomePeca = formatarRotulo(item?.subcategoria) || `Peça #${id}`;

  const confirmou = window.confirm(`Deseja realmente excluir "${nomePeca}" do seu closet?`);
  if (!confirmou) return;

  if (btnEl) {
    btnEl.disabled = true;
    btnEl.textContent = 'Excluindo...';
  }

  try {
    const resp = await fetch(apiUrl, {
      method: 'POST',
      redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'excluir_peca',
        id: Number(id)
      })
    });

    const data = await resp.json();
    if (!data.ok) {
      throw new Error(data.error || 'Não foi possível excluir a peça.');
    }

    Object.keys(selecaoLook.pecasPorCategoria).forEach(cat => {
      if (Number(selecaoLook.pecasPorCategoria[cat]?.id) === Number(id)) {
        delete selecaoLook.pecasPorCategoria[cat];
      }
    });

    await carregarItenscloset();
  } catch (err) {
    if (btnEl) {
      btnEl.disabled = false;
      btnEl.textContent = 'Excluir';
    }
    alert(`Não foi possível excluir a peça: ${err.message}`);
  }
}

async function alternarDisponibilidadeItem(id, novoStatus, inputEl) {
  const apiUrl = obterApiUrl();
  if (!apiUrl) {
    definirVisibilidadePainelConexao(true);
    return;
  }

  if (inputEl) inputEl.disabled = true;
  try {
    const resp = await fetch(apiUrl, {
      method: 'POST',
      redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'toggle_disponivel',
        id,
        disponivel: novoStatus
      })
    });
    const data = await resp.json();
    if (!data.ok) throw new Error(data.error || 'Não foi possível atualizar a disponibilidade.');
    await carregarItenscloset();
  } catch (err) {
    if (inputEl) {
      inputEl.checked = novoStatus !== 1;
      inputEl.disabled = false;
    }
    alert(`Não foi possível atualizar agora: ${err.message}`);
  }
}

function renderizarMiniaturasLook() {
  const modelos = itenscloset.filter(i => String(i.categoria).toLowerCase() === 'modelo');
  const modeloBox = document.getElementById('miniaturasModelo');
  const summaryModelo = document.getElementById('summaryModeloLook');

  if (summaryModelo) {
    const selecionado = modelos.find(m => Number(m.id) === Number(selecaoLook.modeloId));
    summaryModelo.textContent = selecionado
      ? `Modelo escolhido (${formatarRotulo(selecionado.subcategoria || 'corpo inteiro')})`
      : 'Modelo de Corpo Inteiro';
  }

  if (modeloBox) {
    modeloBox.innerHTML = modelos.length
      ? modelos.map(m => {
          const selected = Number(selecaoLook.modeloId) === Number(m.id) ? 'selected' : '';
          const src = obterSrcImagemItem(m);
          return `
            <button type="button" class="thumb-btn ${selected}" onclick="selecionarModeloLook(${m.id})">
              ${src ? `<img src="${src}" alt="Modelo" loading="lazy" onerror="this.style.display='none'">` : ''}
              <span class="thumb-caption">${escapeHtml(formatarRotulo(m.subcategoria || 'modelo'))}</span>
            </button>
          `;
        }).join('')
      : '<span class="hint">Nenhum modelo cadastrado ainda.</span>';
  }

  const categoriasContainer = document.getElementById('categoriasLookContainer');
  if (!categoriasContainer) return;

  const categoriasComItens = CATEGORIAS_LOOK.filter(cat =>
    itenscloset.some(i => String(i.categoria).toLowerCase() === cat)
  );

  if (!categoriasComItens.length) {
    categoriasContainer.innerHTML = '<p class="hint" style="margin-top: 0.75rem;">Nenhuma peça cadastrada nas categorias ainda.</p>';
    atualizarResumoLook();
    return;
  }

  categoriasContainer.innerHTML = categoriasComItens.map(cat => {
    const label = CATEGORIAS_CONFIG[cat]?.label || formatarRotulo(cat);
    const pecasDaCat = itenscloset.filter(i => String(i.categoria).toLowerCase() === cat);
    const subfiltroAtual = selecaoLook.subfiltroPorCategoria[cat] || 'todas';

    const subcategoriasDisponiveis = [...new Set(
      pecasDaCat.map(p => String(p.subcategoria || '').trim()).filter(Boolean)
    )];

    const pecasFiltradas = subfiltroAtual === 'todas'
      ? pecasDaCat
      : pecasDaCat.filter(p => String(p.subcategoria || '').trim() === subfiltroAtual);

    const escolhida = selecaoLook.pecasPorCategoria[cat];

    return `
      <details class="collapsible-panel">
        <summary>
          <span>${escapeHtml(label)}${escolhida ? ` • ${escapeHtml(formatarRotulo(escolhida.subcategoria || label))}` : ''}</span>
        </summary>
        <div class="panel-body">
          <div class="look-cat-toolbar">
            <select
              class="input-control look-subfilter"
              onchange="aoMudarSubfiltroLook('${cat}', this.value)"
            >
              <option value="todas" ${subfiltroAtual === 'todas' ? 'selected' : ''}>Todas as subcategorias</option>
              ${subcategoriasDisponiveis.map(sub => `
                <option value="${escapeHtml(sub)}" ${subfiltroAtual === sub ? 'selected' : ''}>
                  ${escapeHtml(formatarRotulo(sub))}
                </option>
              `).join('')}
            </select>
            <button type="button" class="btn-secondary" onclick="limparCategoriaLook('${cat}')">Limpar</button>
          </div>
          <div class="thumbs-grid">
            ${pecasFiltradas.map(p => {
              const isSel = escolhida && Number(escolhida.id) === Number(p.id) ? 'selected' : '';
              const src = obterSrcImagemItem(p);
              return `
                <button type="button" class="thumb-btn ${isSel}" onclick="selecionarPecaLook('${cat}', ${p.id})">
                  ${src ? `<img src="${src}" alt="${escapeHtml(formatarRotulo(p.subcategoria || cat))}" loading="lazy" onerror="this.style.display='none'">` : ''}
                  <span class="thumb-caption">${escapeHtml(formatarRotulo(p.subcategoria || cat))}</span>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      </details>
    `;
  }).join('');

  atualizarResumoLook();
}

function aoMudarSubfiltroLook(cat, subvalor) {
  selecaoLook.subfiltroPorCategoria[cat] = subvalor || 'todas';
  renderizarMiniaturasLook();
}

function selecionarModeloLook(id) {
  selecaoLook.modeloId = Number(selecaoLook.modeloId) === Number(id) ? null : id;
  renderizarMiniaturasLook();
}

function selecionarPecaLook(cat, id) {
  const item = itenscloset.find(i => Number(i.id) === Number(id));
  if (!item) return;
  if (selecaoLook.pecasPorCategoria[cat] && Number(selecaoLook.pecasPorCategoria[cat].id) === Number(item.id)) {
    delete selecaoLook.pecasPorCategoria[cat];
  } else {
    selecaoLook.pecasPorCategoria[cat] = item;
  }
  renderizarMiniaturasLook();
}

function limparCategoriaLook(cat) {
  delete selecaoLook.pecasPorCategoria[cat];
  delete selecaoLook.subfiltroPorCategoria[cat];
  renderizarMiniaturasLook();
}

function limparSelecaoLook() {
  selecaoLook = {
    modeloId: null,
    pecasPorCategoria: {},
    subfiltroPorCategoria: {}
  };
  renderizarMiniaturasLook();
}

function atualizarResumoLook() {
  const resumoEl = document.getElementById('resumoLookSelecionado');
  if (!resumoEl) return;

  const modelo = itenscloset.find(i => Number(i.id) === Number(selecaoLook.modeloId));
  const pecas = Object.entries(selecaoLook.pecasPorCategoria);

  if (!modelo && !pecas.length) {
    resumoEl.innerHTML = '<span class="hint">Escolha um modelo e ao menos uma peça para montar seu look.</span>';
    return;
  }

  const linhasPecas = pecas.map(([cat, item]) => {
    const catLabel = CATEGORIAS_CONFIG[cat]?.label || formatarRotulo(cat);
    const sub = formatarRotulo(item.subcategoria) || '-';
    const cor = item.cor ? `, ${formatarRotulo(item.cor)}` : '';
    return `<li><strong>${escapeHtml(catLabel)}:</strong> ${escapeHtml(sub)}${escapeHtml(cor)}</li>`;
  }).join('');

  resumoEl.innerHTML = `
    <div><strong>Modelo:</strong> ${modelo ? escapeHtml(formatarRotulo(modelo.subcategoria || 'corpo inteiro')) : 'Não selecionado'}</div>
    <ul style="margin-top: 0.35rem; padding-left: 1.1rem;">${linhasPecas || '<li>Nenhuma peça selecionada</li>'}</ul>
  `;
}

async function gerarPromptLook() {
  const errEl = document.getElementById('errorLook');
  const statusEl = document.getElementById('statusLook');
  const btn = document.getElementById('btnGerarPrompt');
  const apiUrl = obterApiUrl();

  if (errEl) {
    errEl.className = 'error-box';
    errEl.textContent = '';
  }

  if (!apiUrl) {
    definirVisibilidadePainelConexao(true);
    if (errEl) {
      errEl.textContent = 'Conecte o link do seu estúdio antes de gerar o prompt.';
      errEl.classList.add('show');
    }
    return;
  }

  const modelo = itenscloset.find(i => Number(i.id) === Number(selecaoLook.modeloId));
  const pecas = Object.entries(selecaoLook.pecasPorCategoria);

  if (!modelo || !modelo.img) {
    if (errEl) {
      errEl.textContent = 'Escolha um modelo com foto cadastrada.';
      errEl.classList.add('show');
    }
    return;
  }

  if (!pecas.length) {
    if (errEl) {
      errEl.textContent = 'Escolha ao menos uma peça nas categorias.';
      errEl.classList.add('show');
    }
    return;
  }

  if (btn) btn.disabled = true;
  if (statusEl) statusEl.textContent = 'Montando direção do look e gerando prompt...';

  try {
    const direcaoPadraoArq = ARQUETIPOS_CONFIG[arquetipoAtual]?.direcaoPadrao ||
      'Editorial fashion em tons pastéis e rosés suaves, detalhes dourados discretos, iluminação natural e enquadramento de corpo inteiro.';
    const direcaoArte = document.getElementById('direcaoArteInput')?.value.trim() || direcaoPadraoArq;

    const payload = {
      action: 'gerar_prompt_look',
      modeloId: modelo.id,
      pecasIds: pecas.map(([, item]) => item.id),
      direcaoArte
    };

    const resp = await fetch(apiUrl, {
      method: 'POST',
      redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    });

    const data = await resp.json();
    if (!data.ok || !data.prompt) {
      throw new Error(data.error || 'Não foi possível gerar o prompt agora.');
    }

    const outEl = document.getElementById('promptResultado');
    if (outEl) outEl.textContent = data.prompt;
    if (statusEl) statusEl.textContent = 'Prompt pronto para copiar.';
  } catch (err) {
    if (statusEl) statusEl.textContent = '';
    if (errEl) {
      errEl.textContent = `Não foi possível gerar o prompt: ${err.message}`;
      errEl.classList.add('show');
    }
  } finally {
    if (btn) btn.disabled = false;
  }
}

async function copiarPromptLook() {
  const texto = document.getElementById('promptResultado')?.textContent || '';
  if (!texto.trim()) return;
  try {
    await navigator.clipboard.writeText(texto);
    const statusEl = document.getElementById('statusLook');
    if (statusEl) statusEl.textContent = 'Prompt copiado para a área de transferência.';
  } catch (e) {
    alert('Não foi possível copiar automaticamente.');
  }
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
