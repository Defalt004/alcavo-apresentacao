import Head from 'next/head';
import Alcavo from '../src/Alcavo';
import { SITE_URL } from '../src/config/site.js';

const titulo = 'Alcavo · Sites para negócios locais';
const descricao =
  'Veja exemplos de sites que a Alcavo cria para negócios locais. Role a página, conheça os tamanhos e tire suas dúvidas pelo WhatsApp.';
const imagem = `${SITE_URL}/share.jpg`;
const alt = 'Alcavo: seu negócio no ar, com cara de quem sabe o que faz.';

export default function Home() {
  return (
    <>
      <Head>
        <title>{titulo}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="robots" content="noindex, nofollow" />
        <meta name="description" content={descricao} />
        <link rel="canonical" href={`${SITE_URL}/`} />
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <meta property="og:type" content="website" />
        <meta property="og:locale" content="pt_BR" />
        <meta property="og:site_name" content="Alcavo" />
        <meta property="og:title" content={titulo} />
        <meta property="og:description" content={descricao} />
        <meta property="og:url" content={`${SITE_URL}/`} />
        <meta property="og:image" content={imagem} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content={alt} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={titulo} />
        <meta name="twitter:description" content={descricao} />
        <meta name="twitter:image" content={imagem} />
      </Head>
      <Alcavo />
    </>
  );
}
