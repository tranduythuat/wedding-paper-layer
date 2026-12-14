// <div class="petals" data-module="petals"> : hoa lá rơi theo gió
import { animate } from '../lib/anime.js';

const COUNT = 28;
const shapes = [
  // cánh hoa
  '<path d="M10 1C18 5 19 14 10 19C1 14 2 5 10 1Z" fill="#e7bcb6"/>',
  // lá
  '<path d="M1 19C2 8 9 1 19 1C19 11 12 19 1 19Z" fill="#9daa8c"/><path d="M2 18L14 6" stroke="#fff" stroke-opacity=".5"/>',
  // bông hoa nhỏ
  [0, 72, 144, 216, 288].map((a) => `<ellipse cx="10" cy="5" rx="3.6" ry="5" fill="#eccac4" transform="rotate(${a} 10 10)"/>`).join('') + '<circle cx="10" cy="10" r="2.4" fill="#c9a15f"/>',
];
const rand = (min, max) => min + Math.random() * (max - min);

export default function petals(root) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const tweens = [];

  for (let i = 0; i < COUNT; i++) {
    const el = document.createElement('span');
    el.innerHTML = `<svg viewBox="0 0 20 20">${shapes[i % shapes.length]}</svg>`;
    const size = rand(9, 28);
    // cái nhỏ ở "xa": mờ hơn và rơi chậm hơn
    const near = (size - 9) / 19;
    el.style.width = `${size}px`;
    el.style.opacity = 0.5 + near * 0.4;
    root.append(el);

    const x = rand(-0.3, 1) * window.innerWidth;
    const duration = rand(9000, 13000) - near * 3000;
    const fall = animate(el, {
      translateX: [x, x + rand(100, 260)], // gió thổi sang phải
      translateY: [-40, window.innerHeight + 40],
      rotate: [0, rand(-360, 360)],
      duration,
      ease: 'linear',
      loop: true,
    });
    fall.seek(rand(0, duration)); // rải sẵn khắp màn hình

    // lật và chao qua lại
    const flutter = animate(el.firstChild, {
      translateX: [-14, 14],
      rotateY: [0, rand(60, 160)],
      duration: rand(1400, 2600),
      ease: 'inOutSine',
      loop: true,
      alternate: true,
    });
    tweens.push(fall, flutter);
  }

  return { destroy: () => { tweens.forEach((t) => t.pause()); root.replaceChildren(); } };
}
