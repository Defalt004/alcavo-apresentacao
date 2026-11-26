import { useRef } from 'react';
import BrowserFrame from '../components/BrowserFrame';
import PhoneFrame from '../components/PhoneFrame';
import { demos } from '../content';
import useDeviceScroll from '../lib/useDeviceScroll';

function enderecoCurto(url) {
  return url.replace(/^https:\/\//, '').replace(/\/$/, '');
}

// Cada demonstração: o site no PC (moldura de navegador) com o celular sobreposto; no celular, só o
// aparelho. As capturas descem dentro das molduras (useDeviceScroll).
export default function Demos({ tier = null }) {
  const grade = useRef(null);
  useDeviceScroll(grade, tier);

  return (
    <section id="demonstracoes" className="demos" aria-labelledby="demonstracoes-titulo">
      <div className="demos-inner">
        <h2 id="demonstracoes-titulo">Veja o que dá para fazer no seu negócio</h2>
        <div className="demos-grid" ref={grade}>
          {demos.map((d, i) => (
            <article key={d.id} id={`demo-${d.id}`} className="demo">
              <div className="demo-aparelhos">
                <BrowserFrame endereco={enderecoCurto(d.url)} className="demo-pc">
                  <div className="device-janela">
                    <img
                      className="device-rola"
                      src={d.imagemPc}
                      width="1200"
                      height={d.alturaPc}
                      loading={i < 1 ? undefined : 'lazy'}
                      decoding="async"
                      alt={`Site de demonstração ${d.nome} no computador, ${d.segmento.toLowerCase()}`}
                    />
                  </div>
                </BrowserFrame>
                <PhoneFrame>
                  <img
                    className="device-rola"
                    src={d.imagemCel}
                    width="390"
                    height={d.alturaCel}
                    loading={i < 1 ? undefined : 'lazy'}
                    decoding="async"
                    alt={`Site de demonstração ${d.nome} no celular`}
                  />
                </PhoneFrame>
              </div>
              <div className="demo-corpo">
                <p className="demo-rotulo">Demonstração</p>
                <h3>{d.nome}</h3>
                <p className="demo-segmento">{d.segmento}</p>
                <p className="demo-destaque">{d.destaque}</p>
                <a className="demo-link" href={d.url} target="_blank" rel="noopener noreferrer">
                  Ver demonstração <span aria-hidden="true">↗</span>
                  <span className="sr-only"> de {d.nome} (abre em nova aba)</span>
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
