'use strict';
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

async function json(url) {
  const r = await fetch(url + (url.includes('?') ? '&' : '?') + 't=' + Date.now(), { cache: 'no-store' });
  if (!r.ok) throw new Error(r.status);
  return r.json();
}

function fmt(s) {
  s = Math.max(0, Math.round(s || 0));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}

function render(e) {
  const turno = e.turno === 'tarde' ? 'tarde' : 'manha';
  document.body.classList.toggle('tarde', turno === 'tarde');
  $('capa-img').style.backgroundImage = `url(imagens/${e.imagem || turno}.webp)`;
  document.title = e.titulo + ' · Inspiração';
  $('selo').textContent = [e.data_extenso, turno === 'tarde' ? 'Pausa da tarde' : 'Pausa da manhã', e.tema].filter(Boolean).join(' · ');
  $('titulo').textContent = e.titulo;
  $('linha-fina').textContent = e.linha_fina || '';

  const t = $('texto');
  t.innerHTML = '';
  (e.texto || []).forEach((p, i) => {
    const el = document.createElement('p');
    el.textContent = p;
    t.appendChild(el);
    if (e.destaque && i === 1) {
      const d = document.createElement('p');
      d.className = 'destaque';
      d.textContent = e.destaque;
      t.appendChild(d);
    }
  });

  const aut = e.autores || [];
  $('dialogo-sec').hidden = !aut.length;
  $('dialogo').innerHTML = aut.map((a) =>
    `<div class="cartao"><span>${esc(a.campo || 'Ideia')}</span><b>${esc(a.nome)}</b><p>${esc(a.ideia)}</p></div>`).join('');

  const pr = e.pratica || [];
  $('pratica-sec').hidden = !pr.length;
  $('pratica').innerHTML = pr.map((x) => `<li>${esc(x)}</li>`).join('');

  $('pergunta-sec').hidden = !e.pergunta;
  $('pergunta').textContent = e.pergunta || '';

  const le = e.leituras || [];
  $('leituras-sec').hidden = !le.length;
  $('leituras').innerHTML = le.map((l) => `<li>${esc(l.autor)} — <i>${esc(l.obra)}</i></li>`).join('');

  const au = $('audio');
  if (e.audio) {
    $('ouvir').hidden = false;
    au.src = e.audio;
    $('dur').textContent = e.audio_duracao || '';
  } else {
    $('ouvir').hidden = true;
    au.removeAttribute('src');
  }
}

// Player
(() => {
  const au = $('audio'), bt = $('play');
  bt.onclick = () => (au.paused ? au.play() : au.pause());
  au.onplay = () => bt.classList.add('tocando');
  au.onpause = au.onended = () => bt.classList.remove('tocando');
  au.ontimeupdate = () => {
    $('tempo').textContent = fmt(au.currentTime);
    $('prog').style.width = (au.duration ? (au.currentTime / au.duration) * 100 : 0) + '%';
  };
  $('barra').onclick = (ev) => {
    if (!au.duration) return;
    const r = ev.currentTarget.getBoundingClientRect();
    au.currentTime = ((ev.clientX - r.left) / r.width) * au.duration;
  };
})();

async function iniciar() {
  const id = new URLSearchParams(location.search).get('e');
  let e;
  try {
    e = await json(id && /^[\w-]+$/.test(id) ? `data/edicoes/${id}.json` : 'data/hoje.json');
  } catch {
    try { e = await json('data/hoje.json'); } catch {
      $('selo').textContent = 'A primeira pausa ainda não foi publicada.';
      $('titulo').textContent = 'Inspiração';
      $('capa-img').style.backgroundImage = 'url(imagens/manha.webp)';
      return;
    }
  }
  render(e);
  try {
    const ind = await json('data/indice.json');
    if (ind.length) {
      $('arquivo-sec').hidden = false;
      $('arquivo').innerHTML = ind.slice(0, 40).map((x) => {
        const [a, m, d] = x.data.split('-');
        const rot = `${d}/${m} · ${x.turno === 'tarde' ? 'tarde' : 'manhã'}`;
        return `<li class="${x.id === e.id ? 'atual' : ''}"><a href="?e=${esc(x.id)}"><small>${rot}</small><b>${esc(x.titulo)}</b></a></li>`;
      }).join('');
    }
  } catch {}
}
iniciar();

// Instalação (PWA)
let pedido;
const btnInst = $('instalar');
const jaInstalado = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const ua = navigator.userAgent;
const ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
if (!jaInstalado) btnInst.hidden = false;
addEventListener('beforeinstallprompt', (ev) => { ev.preventDefault(); pedido = ev; btnInst.hidden = false; });
addEventListener('appinstalled', () => { pedido = null; btnInst.hidden = true; });
function passosInstalacao() {
  if (ios) {
    const outro = /CriOS|FxiOS|EdgiOS/.test(ua) ? '<p class="instalar-nota">No iPhone, a instalação funciona melhor pelo Safari.</p>' : '';
    return `<ol><li>Toque no botão <b>Compartilhar</b> (o quadrado com a seta para cima).</li><li>Role a lista e escolha <b>Adicionar à Tela de Início</b>.</li><li>Confirme em <b>Adicionar</b>.</li></ol>${outro}`;
  }
  if (/Android/.test(ua)) return '<ol><li>Abra o menu do navegador (os três pontinhos).</li><li>Escolha <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>.</li><li>Confirme.</li></ol>';
  if (/Safari/.test(ua) && !/Chrome|Chromium|Edg/.test(ua)) return '<ol><li>No menu <b>Arquivo</b> do Safari, escolha <b>Adicionar ao Dock</b>.</li><li>Confirme em <b>Adicionar</b>.</li></ol>';
  return '<ol><li>Procure o ícone de instalar na barra de endereço (um monitor com uma seta) ou abra o menu do navegador.</li><li>Escolha <b>Instalar Inspiração</b> ou <b>Instalar página como app</b>.</li><li>Confirme.</li></ol>';
}
btnInst.onclick = async () => {
  if (pedido) {
    pedido.prompt();
    const { outcome } = await pedido.userChoice;
    pedido = null;
    if (outcome === 'accepted') btnInst.hidden = true;
    return;
  }
  $('instalar-passos').innerHTML = passosInstalacao();
  const dlg = $('instalar-dlg');
  if (dlg.showModal) dlg.showModal(); else alert(dlg.textContent.replace(/\s+/g, ' ').trim());
};
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
