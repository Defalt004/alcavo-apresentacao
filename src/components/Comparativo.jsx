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

// Tabela "O que cada tamanho inclui", com os mesmos dados dos cartões. A linha de valor só aparece se
// todo plano tiver `precoTexto` (no Site06 nunca: a apresentação não mostra valores).
export default function Comparativo() {
  const comValor = planos.every((p) => typeof p.precoTexto === 'string');
  return (
    <div className="comparativo" data-reveal>
      <h3 id="comparativo-titulo">{comparativo.titulo}</h3>
      <p className="comparativo-dica">
        Arraste a tabela para o lado para ver os outros tamanhos <span aria-hidden="true">→</span>
      </p>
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
                  {p.exemplos.length ? p.exemplos.map((id) => nomeDemo[id]).join(', ') : '–'}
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
    </div>
  );
}
