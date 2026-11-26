import { comparativo, demos, planos } from '../content';
import { contactHref } from '../lib/whatsapp';
import Seta from './Seta';

const nomeDemo = Object.fromEntries(demos.map((d) => [d.id, d.nome]));

function Marca({ tem }) {
  return tem ? (
    <>
      <span className="comparativo-sim" aria-hidden="true">
        ✓
      </span>
      <span className="sr-only">Inclui</span>
    </>
  ) : (
    <>
      <span className="comparativo-nao" aria-hidden="true">
        –
      </span>
      <span className="sr-only">Não inclui</span>
    </>
  );
}

function Exemplos({ p }) {
  return p.exemplos.length ? p.exemplos.map((id) => nomeDemo[id]).join(', ') : '–';
}

// Tabela "O que cada tamanho inclui", com os mesmos dados dos cartões. No computador é uma tabela; no
// celular vira um bloco por tamanho, para todos os itens aparecerem sem arrastar. A linha de valor só
// aparece se todo plano tiver `precoTexto` (no Site06 nunca: a apresentação não mostra valores).
export default function Comparativo() {
  const comValor = planos.every((p) => typeof p.precoTexto === 'string');
  return (
    <div className="comparativo" data-reveal>
      <h3 id="comparativo-titulo">{comparativo.titulo}</h3>
      <div className="comparativo-rolagem" role="region" aria-labelledby="comparativo-titulo" tabIndex={0}>
        <table className="comparativo-tabela">
          <thead>
            <tr>
              <td />
              {planos.map((p) => (
                <th key={p.id} scope="col" className={p.destaque ? 'comparativo-destaque' : undefined}>
                  {p.destaque && <span className="comparativo-selo">Recomendado</span>}
                  {p.nome}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {comparativo.linhas.map((l) => (
              <tr key={l.recurso}>
                <th scope="row">{l.recurso}</th>
                {l.tem.map((tem, i) => (
                  <td key={planos[i].id} className={planos[i].destaque ? 'comparativo-destaque' : undefined}>
                    <Marca tem={tem} />
                  </td>
                ))}
              </tr>
            ))}
            <tr className="comparativo-exemplos">
              <th scope="row">Exemplos para ver</th>
              {planos.map((p) => (
                <td key={p.id} className={p.destaque ? 'comparativo-destaque' : undefined}>
                  <Exemplos p={p} />
                </td>
              ))}
            </tr>
            {comValor && (
              <tr className="comparativo-valor">
                <th scope="row">Investimento</th>
                {planos.map((p) => (
                  <td key={p.id} className={p.destaque ? 'comparativo-destaque' : undefined}>
                    {p.precoTexto}
                  </td>
                ))}
              </tr>
            )}
            <tr className="comparativo-botoes">
              <td />
              {planos.map((p) => (
                <td key={p.id} className={p.destaque ? 'comparativo-destaque' : undefined}>
                  <a
                    className={`btn comparativo-cta ${p.destaque ? 'btn-primario' : 'btn-tinta'}`}
                    href={contactHref(p.placement)}
                    data-contact={p.placement}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Conversar
                    <Seta />
                    <span className="sr-only"> sobre o tamanho {p.nome} (abre o WhatsApp)</span>
                  </a>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      <div className="comparativo-cel">
        {planos.map((p, i) => (
          <article
            key={p.id}
            className={`comparativo-cel-tamanho${p.destaque ? ' comparativo-destaque' : ''}`}
            aria-labelledby={`comparativo-cel-${p.id}`}
          >
            <h4 id={`comparativo-cel-${p.id}`} className="comparativo-cel-nome">
              {p.destaque && <span className="comparativo-selo">Recomendado</span>}
              {p.nome}
            </h4>
            <ul className="comparativo-cel-lista">
              {comparativo.linhas.map((l) => (
                <li key={l.recurso}>
                  <span>{l.recurso}</span>
                  <Marca tem={l.tem[i]} />
                </li>
              ))}
            </ul>
            <p className="comparativo-cel-exemplo">
              <span>Exemplo para ver:</span> <Exemplos p={p} />
            </p>
            <a
              className={`btn comparativo-cel-cta ${p.destaque ? 'btn-primario' : 'btn-tinta'}`}
              href={contactHref(p.placement)}
              data-contact={p.placement}
              target="_blank"
              rel="noopener noreferrer"
            >
              Conversar sobre este
              <Seta />
              <span className="sr-only"> (tamanho {p.nome}, abre o WhatsApp)</span>
            </a>
          </article>
        ))}
      </div>
    </div>
  );
}
