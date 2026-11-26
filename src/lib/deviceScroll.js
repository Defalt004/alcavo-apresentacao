// Descida das telas das demonstrações (PC e celular). Funções puras: o hook useDeviceScroll só mede e aplica.

// Quanto subir a imagem para mostrar o fim da página dentro da janela do aparelho (nunca negativo).
export function scrollDistance(imgHeight, windowHeight) {
  return Math.max(0, Math.round(imgHeight - windowHeight));
}

// Tempo da descida em ms: cerca de 900 px/s, entre 2,5 s e 7 s.
export function scrollDuration(distance) {
  return Math.min(7000, Math.max(2500, Math.round(distance / 0.9)));
}

// 'hover' (ponteiro fino), 'entrada' (toque: desce uma vez ao aparecer) ou 'parado'.
export function scrollMode(tier, env) {
  if (tier === null || tier === 'estatico' || env.reduceMotion) return 'parado';
  if (env.touch || tier === 'leve') return 'entrada';
  return 'hover';
}
