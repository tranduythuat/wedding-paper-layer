// Xấp giấy: vuốt trái lật lớp trên, vuốt phải lật lại lớp trước.
// --p của mỗi lớp: 0 = đang nằm phẳng, 1 = đã lật đi.
import { animate, stagger } from '../lib/anime.js';
import { qsa } from '../utils/dom.js';

const THRESHOLD = 0.2; // kéo quá 20% bề rộng, hoặc hất nhanh, thì lật

export default function cards(root) {
  const sheets = qsa(':scope > .sheet', root);
  let index = 0;
  let drag = null;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tweens = new Map();
  const seen = new Set();
  // Chữ của mỗi lớp (ảnh giữ nguyên để luôn thấy khi lật)
  const lines = (el) => [...el.children].filter((c) => c.tagName !== 'IMG');

  const setP = (el, p) => {
    el.dataset.p = p;
    el.style.setProperty('--p', p);
    el.classList.toggle('is-flipped', p >= 1);
    // Độ sâu tính liên tục, để các lớp dưới trượt lên cùng nhịp với lớp đang lật
    let depth = 0;
    sheets.forEach((s) => {
      s.style.setProperty('--depth', depth);
      depth += 1 - Math.min(1, Math.max(0, Number(s.dataset.p) || 0));
    });
  };

  function tween(el, to, options = {}) {
    tweens.get(el)?.pause();
    const state = { p: Number(el.dataset.p) || 0 };
    if (reduced || state.p === to) return setP(el, to);
    tweens.set(el, animate(state, {
      p: to,
      // quãng còn lại càng ngắn thì chạy càng nhanh
      duration: 250 + 350 * Math.abs(to - state.p),
      ease: 'outCubic',
      onUpdate: () => setP(el, state.p),
      ...options,
    }));
  }

  // Lần đầu lật tới một lớp: các dòng chữ hiện lần lượt
  function enter(el) {
    if (reduced || seen.has(el)) return;
    seen.add(el);
    if (lines(el).length) {
      animate(lines(el), { opacity: [0, 1], translateY: [24, 0], duration: 700, delay: stagger(140, { start: 200 }), ease: 'outCubic' });
    } else {
      animate(el.querySelector('img'), { scale: [1.12, 1], duration: 1400, ease: 'outCubic' });
    }
  }

  const back = document.createElement('button');
  back.type = 'button';
  back.className = 'btn deck-back';
  back.textContent = '‹ Lật về';
  back.addEventListener('click', () => go(-1));
  root.after(back);

  function render() {
    back.hidden = index === 0;
    sheets.forEach((el, i) => {
      el.style.zIndex = sheets.length - i;
      el.inert = i !== index;
      tween(el, i < index ? 1 : 0);
    });
  }

  // function go(step) {
  //   index = Math.min(sheets.length - 1, Math.max(0, index + step));
  //   render();
  //   enter(sheets[index]);
  // }

  function show(i) {
    index = Math.min(sheets.length - 1, Math.max(0, i));
    render();
    enter(sheets[index]);
  }

  function go(step) {
    if (step > 0 && index < sheets.length - 1) {
      history.pushState({ sheet: index + 1 }, '');
      show(index + 1);
    } else if (step < 0 && index > 0) {
      history.back(); // popstate sẽ lật về
    } else {
      show(index);
    }
  }

  window.addEventListener('popstate', (e) => show(e.state?.sheet || 0));

  // đang kéo trang thì không cho webview xử lý thao tác đó
  root.addEventListener('touchmove', (e) => {
    if (drag?.el) e.preventDefault();
  }, { passive: false });

  root.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    if (e.target.closest('input, textarea, button')) return;
    tweens.get(sheets[index])?.pause();
    drag = { x: e.clientX, y: e.clientY, dx: 0, el: null };
  });

  root.addEventListener('pointermove', (e) => {
    if (!drag || !e.isPrimary) return;
    const dx = e.clientX - drag.x;
    if (!drag.el) {
      const dy = e.clientY - drag.y;
      if (Math.hypot(dx, dy) < 8) return;
      // Kéo dọc thì bỏ qua; lớp cuối không lật tiếp, lớp đầu không lật lại
      const step = dx < 0 ? 1 : -1;
      if (Math.abs(dy) > Math.abs(dx) || !sheets[index + step]) return (drag = null);
      drag.step = step;
      drag.el = sheets[step > 0 ? index : index - 1];
      tweens.get(drag.el)?.pause();
      root.setPointerCapture(e.pointerId);
      // Tính từ vị trí hiện tại để trang không bị giật khi bắt đầu kéo
      drag.x = e.clientX;
      drag.base = Number(drag.el.dataset.p) || 0;
    }
    drag.dx = e.clientX - drag.x;
    drag.v = (e.clientX - (drag.lx ?? e.clientX)) / (e.timeStamp - drag.lt || 1);
    drag.lx = e.clientX;
    drag.lt = e.timeStamp;
    setP(drag.el, Math.min(1, Math.max(0, drag.base - drag.dx / root.clientWidth)));
  });

  function end(e) {
    if (!drag?.el) {
      drag = null;
      return tween(sheets[index], 0);
    }
    const { step, dx, lt } = drag;
    const v = e.timeStamp - lt < 80 ? drag.v : 0; // vận tốc lúc nhả tay (px/ms)
    drag = null;
    const flick = -v * step;
    const passed = e.type === 'pointerup' && flick > -0.4 && (flick > 0.4 || (-dx * step) / root.clientWidth > THRESHOLD);
    go(passed ? step : 0);
  }
  root.addEventListener('pointerup', end);
  root.addEventListener('pointercancel', end);

  function onKey(e) {
    if (e.target.closest?.('input, textarea')) return;
    if (e.key === 'ArrowRight') go(1);
    if (e.key === 'ArrowLeft') go(-1);
  }
  document.addEventListener('keydown', onKey);

  if (!reduced) sheets.forEach((el) => lines(el).forEach((c) => (c.style.opacity = 0)));
  render();
  enter(sheets[0]);
  // Góc giấy khẽ nhấc lên để gợi ý vuốt
  if (sheets.length > 1) tween(sheets[0], 0.09, { delay: 2000, duration: 600, ease: 'inOutSine', loop: 1, alternate: true });

  return { go, destroy: () => { back.remove(); document.removeEventListener('keydown', onKey); } };
}
