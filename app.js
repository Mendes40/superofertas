(() => {
  const { telegram, pixelMeta } = window.CONFIG;
  const $ = (s) => document.querySelector(s);
  const todos = (s) => [...document.querySelectorAll(s)];

  // ?g=variados: o topo e os botões principais passam a ser do canal Variados.
  if (new URLSearchParams(location.search).get('g') === 'variados') {
    document.documentElement.dataset.canal = 'variados';
    todos('[data-canal="principal"]').forEach((a) => { a.dataset.canal = 'variados'; });
    $('h1').textContent = 'Oferta de tudo um pouco, direto no seu Telegram.';
    $('#titulo-casa').textContent = 'No canal Casa e Cozinha já passou';
    document.title = 'SuperOfertas: ofertas variadas no Telegram';
  }
  for (const a of todos('a[data-canal]')) {
    const canal = a.dataset.canal === 'variados' ? 'variados' : 'casa';
    a.href = telegram[canal];
    a.addEventListener('click', () => {
      if (window.fbq) window.fbq('track', 'Lead', { content_name: canal, content_category: 'telegram' });
    });
  }

  // No celular, o botão fixo só aparece quando o do topo sai da tela.
  const fixo = $('#fixo');
  new IntersectionObserver(([e]) => {
    const passou = !e.isIntersecting && e.boundingClientRect.top < 0;
    fixo.classList.toggle('visivel', passou);
    fixo.inert = !passou;
  }).observe($('#entrar'));

  // Medição: o Pixel só carrega depois do "Aceitar".
  if (!/^\d+$/.test(pixelMeta)) return;
  const CHAVE = 'aceite-medicao';
  const ler = () => { try { return localStorage.getItem(CHAVE); } catch { return null; } };
  const gravar = (v) => { try { localStorage.setItem(CHAVE, v); } catch { /* navegação privada */ } };
  function carregarPixel() {
    if (window.fbq) return;
    const f = (window.fbq = function () { f.callMethod ? f.callMethod.apply(f, arguments) : f.queue.push(arguments); });
    window._fbq = f; f.push = f; f.loaded = true; f.version = '2.0'; f.queue = [];
    const s = document.createElement('script');
    s.async = true; s.src = 'https://connect.facebook.net/en_US/fbevents.js';
    document.head.append(s);
    f('init', pixelMeta); f('track', 'PageView');
  }
  const aviso = $('#aviso');
  if (ler() === 'sim') carregarPixel();
  else if (ler() !== 'nao') aviso.hidden = false;
  $('#aceitar').onclick = () => { gravar('sim'); aviso.hidden = true; carregarPixel(); };
  $('#recusar').onclick = () => { gravar('nao'); aviso.hidden = true; };
  $('#rever').hidden = false;
  $('#rever').onclick = () => { aviso.hidden = false; };
  $('#texto-medicao').textContent = 'Se você aceitar, usamos o Pixel da Meta para saber quantas pessoas do anúncio tocaram no botão. Você pode mudar de ideia em "Rever cookies".';
})();
