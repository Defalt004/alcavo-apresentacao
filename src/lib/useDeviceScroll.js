import { useEffect } from 'react';
import { scrollDistance, scrollDuration, scrollMode } from './deviceScroll';
import { detectEnv } from './useTier';

// Faz as capturas das demonstrações descerem dentro das molduras (só transform).
// 'hover': desce ao passar o mouse ou focar o card e volta ao sair. 'entrada': desce uma vez quando os
// aparelhos aparecem na tela (toque). 'parado': nada (estático, movimento reduzido ou antes do JS).
const VOLTA_MS = 900;

function imagens(card) {
  return card.querySelectorAll('img.device-rola');
}

function descer(card) {
  imagens(card).forEach((img) => {
    // Medido na hora: se a imagem ainda não carregou, a distância é 0 e nada se move.
    const d = scrollDistance(img.offsetHeight, img.parentElement.clientHeight);
    img.style.transitionDuration = `${scrollDuration(d)}ms`;
    img.style.transform = d > 0 ? `translate3d(0, ${-d}px, 0)` : '';
  });
}

function subir(card, imediato) {
  imagens(card).forEach((img) => {
    img.style.transitionDuration = imediato ? '0ms' : `${VOLTA_MS}ms`;
    img.style.transform = '';
  });
}

export default function useDeviceScroll(ref, tier) {
  useEffect(() => {
    const grade = ref.current;
    if (!grade) return undefined;
    const cards = [...grade.querySelectorAll('article.demo')];
    const modo = scrollMode(tier, detectEnv());
    if (modo === 'parado') {
      cards.forEach((c) => subir(c, true));
      return undefined;
    }

    const limpar = [];
    if (modo === 'hover') {
      cards.forEach((card) => {
        const entra = () => descer(card);
        const sai = (e) => {
          if (e.type === 'focusout' && card.contains(e.relatedTarget)) return;
          subir(card, false);
        };
        card.addEventListener('pointerenter', entra);
        card.addEventListener('pointerleave', sai);
        card.addEventListener('focusin', entra);
        card.addEventListener('focusout', sai);
        limpar.push(() => {
          card.removeEventListener('pointerenter', entra);
          card.removeEventListener('pointerleave', sai);
          card.removeEventListener('focusin', entra);
          card.removeEventListener('focusout', sai);
        });
      });
    } else {
      const io = new IntersectionObserver(
        (entradas) => {
          entradas.forEach((e) => {
            if (!e.isIntersecting) return;
            descer(e.target.closest('article.demo'));
            io.unobserve(e.target);
          });
        },
        { threshold: 0.5 },
      );
      cards.forEach((card) => io.observe(card.querySelector('.demo-aparelhos')));
      limpar.push(() => io.disconnect());
    }

    // Mudou a largura (não a altura da barra do celular): as molduras mudam de tamanho; volta ao topo.
    let largura = window.innerWidth;
    const aoRedimensionar = () => {
      if (window.innerWidth === largura) return;
      largura = window.innerWidth;
      cards.forEach((c) => subir(c, true));
    };
    window.addEventListener('resize', aoRedimensionar);
    limpar.push(() => window.removeEventListener('resize', aoRedimensionar));

    return () => {
      limpar.forEach((f) => f());
      cards.forEach((c) => subir(c, true));
    };
  }, [ref, tier]);
}
