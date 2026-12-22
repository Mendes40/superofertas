(() => {
  const { grupos, pixelMeta } = window.CONFIG;
  const $ = (s) => document.querySelector(s);

  // ?g=variados coloca o canal Variados em primeiro; sem isso, Casa e Cozinha.
  const pedido = new URLSearchParams(location.search).get('g');
  if (pedido === 'variados') $('#grupos').prepend($('[data-grupo="variados"]'));

  const NOMES = { whatsapp: 'WhatsApp', telegram: 'Telegram' };
  for (const cartao of document.querySelectorAll('[data-grupo]')) {
    const grupo = cartao.dataset.grupo;
    const area = cartao.querySelector('.botoes');
    const canais = ['whatsapp', 'telegram'].filter((c) => /^https:\/\//.test(grupos[grupo]?.[c] ?? ''));
    canais.forEach((canal, i) => {
      const a = document.createElement('a');
      a.href = grupos[grupo][canal];
      a.className = i === 0 ? 'botao' : 'botao secundario';
      a.textContent = `Entrar pelo ${NOMES[canal]}`;
      a.setAttribute('aria-label', `Entrar no grupo ${cartao.querySelector('h2').textContent} pelo ${NOMES[canal]}`);
      a.addEventListener('click', () => medir(grupo, canal));
      area.append(a);
    });
    if (!canais.length) cartao.hidden = true;
  }

  // Medição: o Pixel só carrega depois do "Aceitar".
  const CHAVE = 'aceite-medicao';
  const ler = () => { try { return localStorage.getItem(CHAVE); } catch { return null; } };
  const gravar = (v) => { try { localStorage.setItem(CHAVE, v); } catch { /* navegação privada */ } };

  function medir(grupo, canal) {
    if (window.fbq) window.fbq('track', 'Lead', { content_name: grupo, content_category: canal });
  }

  function carregarPixel() {
    if (window.fbq) return;
    const f = (window.fbq = function () { f.callMethod ? f.callMethod.apply(f, arguments) : f.queue.push(arguments); });
    window._fbq = f; f.push = f; f.loaded = true; f.version = '2.0'; f.queue = [];
    const s = document.createElement('script');
    s.async = true; s.src = 'https://connect.facebook.net/en_US/fbevents.js';
    document.head.append(s);
    window.fbq('init', pixelMeta);
    window.fbq('track', 'PageView');
  }

  if (/^\d+$/.test(pixelMeta)) {
    const aviso = $('#aviso');
    if (ler() === 'sim') carregarPixel();
    else if (ler() !== 'nao') aviso.hidden = false;
    $('#aceitar').onclick = () => { gravar('sim'); aviso.hidden = true; carregarPixel(); };
    $('#recusar').onclick = () => { gravar('nao'); aviso.hidden = true; };
    $('#rever').hidden = false;
    $('#rever').onclick = () => { aviso.hidden = false; };
    $('#texto-medicao').textContent = 'Se você aceitar, usamos o Pixel da Meta para saber quantas pessoas do anúncio tocaram no botão. Você pode mudar de ideia em "Rever cookies".';
  }
})();
