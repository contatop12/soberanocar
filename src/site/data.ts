/**
 * Fonte única de dados da Soberano Car.
 * Tudo que aparece no site, no JSON-LD, no sitemap e no llms.txt sai daqui —
 * assim nome, endereço e telefone (NAP) ficam idênticos em todos os lugares.
 *
 * Dados verificados: site original (soberanocar.com.br) e cadastro público do CNPJ.
 */

export const SITE_URL = 'https://soberanocar.com.br';

export const business = {
  name: 'Soberano Car',
  legalName: 'SOBERANOCAR LTDA',
  cnpj: '19.722.656/0001-46',
  foundingDate: '2014-02-14',
  slogan: 'Deixe seu carro na mão de quem entende.',
  description:
    'Oficina de funilaria e pintura automotiva em São Paulo (Jardim Ipanema, Zona Oeste), com mais de 30 anos de experiência no ramo. Faz funilaria, pintura e repintura, polimento e recuperação de peças, atende seguradoras e locadoras e oferece leva e traz.',
  experienceYears: 30,
  areaTotal: 650,
  address: {
    street: 'Av. Alexios Jafet, 346',
    streetFull: 'Avenida Alexios Jafet, 346',
    district: 'Jardim Ipanema',
    region: 'Zona Oeste',
    city: 'São Paulo',
    state: 'SP',
    postalCode: '05187-010',
    country: 'BR',
  },
  geo: { lat: -23.4521077, lng: -46.7502598 },
  phones: {
    whatsapp: { display: '(11) 95428-4367', e164: '+5511954284367', wa: '5511954284367' },
    landline: { display: '(11) 3473-5536', e164: '+551134735536' },
    landline2: { display: '(11) 3473-5890', e164: '+551134735890' },
  },
  email: 'contato@soberanocar.com.br',
  emailAlt: 'soberanocar@outlook.com',
  social: {
    instagram: 'https://www.instagram.com/sbr_funilaria/',
    facebook: 'https://www.facebook.com/SoberanoCar',
  },
  maps: {
    /** ficha da empresa no Google Maps (avaliações) */
    place: 'https://maps.google.com/?cid=17545643420159933085',
    directions:
      'https://www.google.com/maps/dir/?api=1&destination=Soberano+Car+-+Funilaria+e+Pintura%2C+Av.+Alexios+Jafet%2C+346+-+Jardim+Ipanema%2C+S%C3%A3o+Paulo+-+SP%2C+05187-010',
    embed:
      'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3660.231636878635!2d-46.75244848527855!3d-23.452107684737218!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x94cefc74fe25f47f%3A0xf37ea5bad64d7a9d!2sSoberano%20Car%20-%20Funilaria%20e%20Pintura!5e0!3m2!1spt-BR!2sbr!4v1617580088417!5m2!1spt-BR!2sbr',
  },
  gtmId: 'GTM-KD6492V',
} as const;

export const addressLine = `${business.address.street} – ${business.address.district}, ${business.address.city} – ${business.address.state}, ${business.address.postalCode}`;

export function waLink(text = 'Olá! Vim pelo site da Soberano Car e gostaria de um orçamento.'): string {
  return `https://wa.me/${business.phones.whatsapp.wa}?text=${encodeURIComponent(text)}`;
}

/* ------------------------------------------------------------------ */
/* Antes e depois                                                     */
/* ------------------------------------------------------------------ */

export type RepairTag = 'colisao-frontal' | 'lateral' | 'traseira' | 'estrutural' | 'pintura-completa';

export const repairTags: Record<RepairTag, string> = {
  'colisao-frontal': 'Colisão frontal',
  lateral: 'Lateral',
  traseira: 'Traseira',
  estrutural: 'Estrutural',
  'pintura-completa': 'Pintura completa',
};

export interface Repair {
  id: string;
  title: string;
  detail: string;
  before: string;
  after: string;
  tags: RepairTag[];
}

export const repairs: Repair[] = [
  {
    id: 'kwid-frente',
    title: 'Renault Kwid',
    detail: 'Frente danificada em colisão, refeita com funilaria e pintura.',
    before: 'antes-kwid-frente',
    after: 'depois-kwid-frente',
    tags: ['colisao-frontal'],
  },
  {
    id: 'onix-frente',
    title: 'Chevrolet Onix',
    detail: 'Colisão frontal: frente recuperada com funilaria e pintura.',
    before: 'antes-onix-frente',
    after: 'depois-onix-frente',
    tags: ['colisao-frontal'],
  },
  {
    id: 'fusca',
    title: 'Volkswagen Fusca',
    detail: 'Funilaria nas áreas danificadas e pintura completa em vermelho.',
    before: 'antes-fusca',
    after: 'depois-fusca',
    tags: ['pintura-completa'],
  },
  {
    id: 'tampa-saveiro',
    title: 'Volkswagen Saveiro',
    detail: 'Tampa traseira amassada recuperada e repintada.',
    before: 'antes-tampa-saveiro',
    after: 'depois-tampa-saveiro',
    tags: ['traseira'],
  },
  {
    id: 'longarina',
    title: 'Reparo de longarina',
    detail: 'Reparo estrutural na longarina dianteira, a base que sustenta a frente do carro.',
    before: 'antes-longarina',
    after: 'depois-longarina',
    tags: ['estrutural'],
  },
  {
    id: 'hb20-lado-esquerdo',
    title: 'Hyundai HB20 — lado esquerdo',
    detail: 'Para-choque e para-lama ralados recuperados, com pintura na cor original.',
    before: 'antes-hb20-lado-esquerdo',
    after: 'depois-hb20-lado-esquerdo',
    tags: ['lateral'],
  },
  {
    id: 'hb20-lado-direito',
    title: 'Hyundai HB20 — lado direito',
    detail: 'Amassado na lateral desempenado e repintado.',
    before: 'antes-hb20-lado-direito',
    after: 'depois-hb20-lado-direito',
    tags: ['lateral'],
  },
  {
    id: 'uno-lado-esquerdo',
    title: 'Fiat Uno — lado esquerdo',
    detail: 'Lateral esquerda refeita com funilaria e pintura.',
    before: 'antes-uno-lado-esquerdo',
    after: 'depois-uno-lado-esquerdo',
    tags: ['lateral'],
  },
];

export const repairById = (id: string): Repair => {
  const r = repairs.find((x) => x.id === id);
  if (!r) throw new Error(`repair ${id} não existe`);
  return r;
};

/* ------------------------------------------------------------------ */
/* Serviços                                                           */
/* ------------------------------------------------------------------ */

export interface Faq {
  q: string;
  a: string;
}

export interface Service {
  slug: string;
  name: string;
  /** título da página (title tag) */
  title: string;
  metaDescription: string;
  h1: string;
  /** resumo curto usado na home e nos cards */
  summary: string;
  image: string;
  imageAlt: string;
  /** "answer capsule": resposta direta de 50–100 palavras para a pergunta principal */
  capsuleQuestion: string;
  capsule: string;
  when: { title: string; items: string[] };
  howTitle: string;
  how: { title: string; text: string }[];
  extra: { title: string; paragraphs: string[] };
  repairs: string[];
  faqs: Faq[];
}

export const services: Service[] = [
  {
    slug: 'funilaria',
    name: 'Funilaria',
    title: 'Funilaria em São Paulo – Zona Oeste | Soberano Car',
    metaDescription:
      'Funilaria automotiva no Jardim Ipanema, São Paulo: amassados, colisões e reparo estrutural mantendo a originalidade do carro. Orçamento por foto no WhatsApp.',
    h1: 'Funilaria em São Paulo',
    summary:
      'Reparos de lataria, de amassados leves a colisões, com profissionais que buscam manter a originalidade do veículo.',
    image: 'funilaria-soberano-car',
    imageAlt: 'Funileiro da Soberano Car lixando a lataria de um carro com lixadeira orbital',
    capsuleQuestion: 'O que é funilaria automotiva?',
    capsule:
      'Funilaria é o reparo da lataria do carro: desamassar, desempenar e reconstruir painéis, portas, para-lamas, tampas e partes estruturais danificadas por batidas ou corrosão. Na Soberano Car, cada peça é avaliada para decidir entre reparar ou substituir, sempre buscando manter a originalidade do veículo. Depois da funilaria vem a preparação e a pintura, feitas na mesma oficina, para que o reparo não fique aparente.',
    when: {
      title: 'Quando o carro precisa de funilaria',
      items: [
        'Amassados de estacionamento, portas e para-lamas batidos',
        'Colisões frontais ou traseiras, com dano em capô, tampa ou para-choque',
        'Danos estruturais, como longarina e colunas',
        'Pontos de ferrugem e corrosão na lataria',
        'Sinistros cobertos por seguradora',
      ],
    },
    howTitle: 'Como fazemos a funilaria',
    how: [
      { title: 'Avaliação', text: 'O carro é examinado de perto para mapear todo o dano, inclusive o que não aparece por fora.' },
      { title: 'Desmontagem', text: 'Peças e acabamentos ao redor da área são retirados para o reparo ser feito por completo.' },
      { title: 'Reparo da lataria', text: 'Desempeno, solda e alinhamento da chapa; o que não tem reparo seguro é substituído.' },
      { title: 'Preparação', text: 'Massa, lixamento e primer no subsolo do salão principal, área dedicada à preparação.' },
      { title: 'Pintura e montagem', text: 'Pintura em cabine, montagem das peças e conferência de folgas e alinhamento.' },
    ],
    extra: {
      title: 'Reparo que mantém a originalidade',
      paragraphs: [
        'Um bom trabalho de funilaria não deixa marca: as folgas entre as peças continuam iguais, a superfície fica sem ondulações e a pintura acompanha o tom do restante do carro. Por isso a Soberano Car trata funilaria e pintura como uma etapa só, na mesma estrutura, com profissionais experientes nas duas frentes.',
        'Também fazemos reparos estruturais, como o de longarina, a peça que sustenta a frente do carro e absorve parte do impacto em uma colisão. Esse tipo de reparo exige medição e cuidado, porque afeta a segurança e o alinhamento do veículo.',
        'Atendemos clientes particulares, seguradoras e locadoras de veículos. Se o carro estiver segurado, o reparo bem executado é aceito por qualquer companhia de seguro.',
      ],
    },
    repairs: ['kwid-frente', 'longarina', 'tampa-saveiro', 'onix-frente'],
    faqs: [
      {
        q: 'Quanto custa um serviço de funilaria?',
        a: 'Cada veículo é avaliado de forma individual, sempre buscando o valor justo para o reparo necessário. Você pode mandar fotos pelo WhatsApp para uma estimativa e depois trazer o carro para o orçamento final.',
      },
      {
        q: 'Vocês fazem funilaria pelo seguro?',
        a: 'Sim. A Soberano Car atende seguradoras e locadoras de veículos, além de clientes particulares.',
      },
      {
        q: 'Dá para perceber que o carro passou pela funilaria?',
        a: 'Quando o reparo é bem executado, não. O objetivo é manter a originalidade: folgas iguais, lataria sem ondulações e pintura no mesmo tom do restante do carro.',
      },
      {
        q: 'Vocês fazem reparo de longarina?',
        a: 'Sim. Fazemos reparos estruturais, como o de longarina, que exigem cuidado porque afetam a segurança e o alinhamento do veículo.',
      },
    ],
  },
  {
    slug: 'pintura-automotiva',
    name: 'Pintura',
    title: 'Pintura Automotiva em São Paulo | Soberano Car',
    metaDescription:
      'Pintura e repintura automotiva em cabine Usitalia no Jardim Ipanema, São Paulo. Peças avulsas ou pintura completa com acabamento de concessionária.',
    h1: 'Pintura automotiva em São Paulo',
    summary:
      'Pintura e repintura para o carro voltar com aquele aspecto de quem acabou de sair da concessionária.',
    image: 'pintura-repintura-soberanocar',
    imageAlt: 'Pintor aplicando tinta prata com pistola em um para-lama com área isolada por fita',
    capsuleQuestion: 'Como é feita a pintura automotiva na Soberano Car?',
    capsule:
      'A pintura começa pela preparação da superfície (lixamento, massa quando necessário e primer), segue para a aplicação da tinta e do verniz dentro de uma cabine de pintura e termina com polimento e acabamento. A Soberano Car pinta em cabine Usitalia no salão principal e mantém uma cabine auxiliar para períodos de maior demanda. O serviço vale para uma peça avulsa, para várias peças ou para a pintura completa do carro.',
    when: {
      title: 'Quando vale pintar ou repintar',
      items: [
        'Depois de um reparo de funilaria',
        'Riscos profundos que atravessaram o verniz',
        'Verniz queimado, descascando ou com manchas de sol',
        'Peças com tom diferente do restante do carro',
        'Restauração ou mudança completa da pintura',
      ],
    },
    howTitle: 'Etapas da pintura',
    how: [
      { title: 'Preparação', text: 'Lixamento, correção de imperfeições e aplicação de primer na área que vai ser pintada.' },
      { title: 'Isolamento', text: 'Vidros, borrachas e peças vizinhas são protegidos com papel e fita.' },
      { title: 'Tinta e verniz', text: 'Aplicação em cabine de pintura, ambiente fechado que reduz poeira e garante uma secagem uniforme.' },
      { title: 'Acabamento', text: 'Polimento da área pintada no terceiro salão, dedicado a lavagem, polimento e acabamento.' },
    ],
    extra: {
      title: 'Cabine de pintura Usitalia',
      paragraphs: [
        'A pintura é feita em cabine, um ambiente fechado e com circulação de ar controlada. Isso evita que poeira grude na tinta fresca e ajuda a secagem a ser uniforme, o que se traduz em um acabamento liso e brilhante.',
        'O salão principal da Soberano Car tem cabine de pintura Usitalia no térreo, ao lado do laboratório e da área de montagem. O segundo salão tem uma cabine auxiliar, usada quando a demanda aumenta, para que os prazos combinados no orçamento sejam cumpridos.',
        'Fazemos desde a pintura de uma peça, como um para-choque ou uma porta, até a pintura completa do carro, como no Fusca que aparece na nossa galeria de antes e depois.',
      ],
    },
    repairs: ['fusca', 'hb20-lado-direito', 'uno-lado-esquerdo'],
    faqs: [
      {
        q: 'A cor da peça pintada fica igual ao resto do carro?',
        a: 'Esse é o objetivo de todo trabalho de repintura: a peça pintada precisa acompanhar o tom do restante do carro, para que o reparo não fique aparente.',
      },
      {
        q: 'Vocês pintam o carro inteiro?',
        a: 'Sim. Fazemos desde a pintura de uma única peça até a pintura completa do veículo.',
      },
      {
        q: 'Onde a pintura é feita?',
        a: 'Em cabine de pintura Usitalia, no salão principal da oficina. Também há uma cabine auxiliar no segundo salão.',
      },
    ],
  },
  {
    slug: 'polimento',
    name: 'Polimento',
    title: 'Polimento Automotivo em São Paulo | Soberano Car',
    metaDescription:
      'Polimento automotivo no Jardim Ipanema, São Paulo: remoção de riscos leves, manchas e marcas do tempo para devolver brilho à pintura. Peça um orçamento.',
    h1: 'Polimento automotivo em São Paulo',
    summary:
      'Remoção de riscos, manchas e marcas causadas pelo tempo e por cuidados inadequados. Carro com aspecto de novo.',
    image: 'recuperacao-soberanocar',
    imageAlt: 'Profissional polindo a lataria de um carro com politriz e boina amarela',
    capsuleQuestion: 'O que o polimento automotivo resolve?',
    capsule:
      'O polimento remove uma camada microscópica do verniz para nivelar a superfície da pintura. Com isso, saem riscos superficiais, marcas de lavagem, manchas e a opacidade causada pelo sol e pelo tempo, e o brilho volta. Riscos que atravessaram o verniz e chegaram à tinta não saem só com polimento; nesse caso a peça precisa de repintura. A Soberano Car faz polimento em um salão dedicado a lavagem, polimento e acabamento.',
    when: {
      title: 'Quando o polimento é indicado',
      items: [
        'Pintura opaca ou sem brilho',
        'Riscos finos e marcas de lavagem (os "riscos de teia")',
        'Manchas causadas por sol, chuva ou resíduos',
        'Antes de vender o carro',
        'Acabamento final depois de uma pintura',
      ],
    },
    howTitle: 'Como é o polimento',
    how: [
      { title: 'Lavagem', text: 'O carro é lavado e descontaminado para o polimento não arrastar sujeira sobre a pintura.' },
      { title: 'Análise da pintura', text: 'Avaliamos os riscos para separar o que sai no polimento do que precisa de repintura.' },
      { title: 'Polimento', text: 'Politriz e produtos adequados a cada etapa nivelam o verniz e devolvem o brilho.' },
      { title: 'Acabamento', text: 'Limpeza final e conferência da pintura sob boa iluminação.' },
    ],
    extra: {
      title: 'Um salão só para acabamento',
      paragraphs: [
        'O polimento é feito no terceiro salão da Soberano Car, com 100 m², dedicado à lavagem, ao polimento e ao acabamento dos veículos. Separar essa etapa das áreas de funilaria e preparação evita que poeira de lixamento caia sobre uma pintura que acabou de ser polida.',
        'Polimento também é a última etapa de toda pintura que sai da oficina: é ele que iguala o brilho da peça nova com o restante do carro.',
      ],
    },
    repairs: ['fusca', 'hb20-lado-esquerdo'],
    faqs: [
      {
        q: 'Polimento tira qualquer risco?',
        a: 'Não. O polimento remove riscos superficiais, que estão no verniz. Se o risco chegou à tinta ou ao metal, a peça precisa de repintura.',
      },
      {
        q: 'Polimento desgasta a pintura?',
        a: 'Remove uma camada muito fina do verniz. Por isso deve ser feito por profissionais, com avaliação prévia da pintura.',
      },
      {
        q: 'Onde é feito o polimento?',
        a: 'No terceiro salão da oficina, com 100 m², dedicado a lavagem, polimento e acabamento.',
      },
    ],
  },
  {
    slug: 'recuperacao-de-pecas',
    name: 'Recuperação de peças',
    title: 'Recuperação de Para-choque em São Paulo | Soberano Car',
    metaDescription:
      'Recuperação de para-choques, molduras e acabamentos no Jardim Ipanema, São Paulo. Reparo minucioso em vez de troca da peça. Orçamento por foto no WhatsApp.',
    h1: 'Recuperação de para-choques e peças',
    summary:
      'Recuperação minuciosa de para-choques, molduras e acabamentos em geral, sem precisar trocar a peça.',
    image: 'funilaria-soberanocar',
    imageAlt: 'Mão de profissional conferindo o acabamento do para-choque e do farol de um carro preto',
    capsuleQuestion: 'Dá para recuperar um para-choque em vez de trocar?',
    capsule:
      'Na maioria dos casos, sim. Para-choques e molduras plásticas com ralados, trincas e deformações podem ser recuperados com reparo do plástico, preparação e pintura, mantendo a peça original do carro. A troca só é indicada quando a peça está muito danificada ou os pontos de fixação se perderam. A Soberano Car avalia cada peça e faz a recuperação de forma minuciosa, incluindo molduras e acabamentos em geral.',
    when: {
      title: 'O que dá para recuperar',
      items: [
        'Para-choques ralados, amassados ou trincados',
        'Molduras e frisos danificados',
        'Retrovisores e acabamentos plásticos',
        'Peças com encaixes soltos ou deformados',
      ],
    },
    howTitle: 'Como recuperamos uma peça',
    how: [
      { title: 'Avaliação', text: 'Verificamos trincas, deformações e pontos de fixação para decidir entre recuperar ou trocar.' },
      { title: 'Reparo do material', text: 'Correção da deformação e reparo das trincas no plástico.' },
      { title: 'Preparação', text: 'Lixamento, massa e primer próprios para peças plásticas.' },
      { title: 'Pintura e montagem', text: 'Pintura na cor do carro, polimento e reinstalação da peça.' },
    ],
    extra: {
      title: 'Por que recuperar em vez de trocar',
      paragraphs: [
        'A peça original já tem o encaixe exato do seu carro. Recuperá-la evita esperar por peça de reposição e, em muitos casos, custa menos do que comprar uma nova e pintá-la.',
        'É um trabalho feito de forma minuciosa: o reparo precisa ficar firme e invisível depois da pintura. Os ralados no para-choque e no para-lama do HB20 da nossa galeria são um exemplo de peça recuperada.',
      ],
    },
    repairs: ['hb20-lado-esquerdo', 'kwid-frente'],
    faqs: [
      {
        q: 'Para-choque trincado tem conserto?',
        a: 'Em muitos casos, sim. A avaliação mostra se a trinca e os pontos de fixação permitem um reparo seguro ou se a troca é o melhor caminho.',
      },
      {
        q: 'Recuperar é mais barato do que trocar?',
        a: 'Muitas vezes, sim, porque evita a compra da peça nova. O valor depende do dano, e cada caso é avaliado individualmente.',
      },
      {
        q: 'Quais peças vocês recuperam?',
        a: 'Para-choques, molduras e acabamentos em geral.',
      },
    ],
  },
];

export const serviceBySlug = (slug: string): Service => {
  const s = services.find((x) => x.slug === slug);
  if (!s) throw new Error(`service ${slug} não existe`);
  return s;
};

/* ------------------------------------------------------------------ */
/* Diferenciais, processo, estrutura, depoimentos, FAQ                */
/* ------------------------------------------------------------------ */

export const strengths = [
  {
    title: 'Especialização',
    text: 'Profissionais experientes e capacitados para lidar com todas as frentes de funilaria e pintura.',
    icon: 'wrench',
  },
  {
    title: 'Agilidade',
    text: 'Etapas otimizadas e ferramentas que permitem uma entrega mais rápida e eficiente.',
    icon: 'gauge',
  },
  {
    title: 'Atendimento',
    text: 'Nossa filosofia de trabalho é unir qualidade e bom atendimento ao cliente.',
    icon: 'handshake',
  },
] as const;

export const processSteps = [
  {
    title: 'Mande fotos pelo WhatsApp',
    text: 'Com as imagens do dano, passamos uma estimativa de custo. Também dá para mandar por e-mail.',
  },
  {
    title: 'Avaliação presencial',
    text: 'O carro é avaliado na oficina para fecharmos o orçamento final. Sem tempo? Buscamos o carro.',
  },
  {
    title: 'Agendamento',
    text: 'Trabalhamos com agenda, por isso conseguimos cumprir o prazo combinado no orçamento.',
  },
  {
    title: 'Reparo',
    text: 'Funilaria, preparação e pintura em cabine, cada etapa no seu próprio espaço.',
  },
  {
    title: 'Acabamento e entrega',
    text: 'Lavagem e polimento no salão de acabamento. Depois, você retira ou levamos até você.',
  },
] as const;

export interface Hall {
  name: string;
  number: string;
  area: number;
  areaNote?: string;
  text: string;
  photos: { image: string; caption: string }[];
}

export const halls: Hall[] = [
  {
    name: 'Salão principal',
    number: '317',
    area: 400,
    areaNote: 'dois andares com mais de 200 m² cada',
    text: 'No térreo ficam a recepção, o escritório, o laboratório, a área de montagem e a cabine de pintura. No subsolo, a área de preparação e funilaria.',
    photos: [
      { image: 'fachada-salao-principal', caption: 'Fachada do salão principal' },
      { image: 'imagem-panoramica-salao-principal', caption: 'Vista panorâmica do salão principal' },
      { image: 'piso-terreo-salao-principal', caption: 'Piso térreo' },
      { image: 'sub-solo-area-de-preparacao', caption: 'Subsolo: área de preparação' },
      { image: 'cabine-de-pintura-usitalia', caption: 'Cabine de pintura Usitalia' },
    ],
  },
  {
    name: 'Segundo salão',
    number: '346',
    area: 150,
    text: 'Salão auxiliar para a guarda dos veículos, com cabine de pintura e maquinário auxiliar para os períodos de maior demanda.',
    photos: [
      { image: 'salao-auxiliar', caption: 'Área interna do segundo salão' },
      { image: 'cabine-auxiliar', caption: 'Cabine de pintura auxiliar' },
    ],
  },
  {
    name: 'Terceiro salão',
    number: '269',
    area: 100,
    text: 'Onde os carros prontos passam por lavagem, polimento e acabamento antes da entrega.',
    photos: [{ image: 'area-de-lavagem-e-polimento', caption: 'Área de lavagem e polimento' }],
  },
];

export const testimonials = [
  {
    name: 'Rodrigo Soares',
    text: 'Oficina muito boa, super recomento, trabalho de qualidade prazo de entrega muito bom fizeram uma reparo no meu carro que ninguém percebe que já houve alguma batida.',
  },
  {
    name: 'Jefferson Faustino',
    text: 'Melhor opção na região. Ótimo atendimento, trabalho impecável. Atenção total com os clientes. Sempre que precisar já sei para onde ir. Valew!',
  },
  {
    name: 'Djalma Silva',
    text: 'Superou as expectativas. Trabalho impecável, preço justo, atendimento profissional e de uma cortesia ímpar. Com certeza a melhor funilaria de São Paulo!',
  },
] as const;

export const homeFaqs: Faq[] = [
  {
    q: 'Qual o valor cobrado pelos serviços?',
    a: 'Cada veículo deve ser avaliado de forma individual, sempre buscando o valor justo para o reparo necessário.',
  },
  {
    q: 'Qual o prazo para execução de reparos no meu carro?',
    a: 'Buscamos sempre otimizar o tempo que o carro fica com a gente. Por isso trabalhamos com agendamento, o que nos permite cumprir os prazos combinados no fechamento do orçamento.',
  },
  {
    q: 'Consigo fazer seguro depois de ter meu carro reparado?',
    a: 'Sim. Todo reparo bem executado é aceito por qualquer companhia de seguro.',
  },
  {
    q: 'Posso fazer um orçamento por WhatsApp?',
    a: 'Sim. Passamos uma estimativa de custo por imagens, via WhatsApp ou e-mail. Mas é sempre importante que o veículo passe por uma avaliação presencial para darmos o orçamento final.',
  },
  {
    q: 'Vocês atendem seguradoras e locadoras?',
    a: 'Sim. Além de clientes particulares, a Soberano Car atende seguradoras e locadoras de veículos.',
  },
  {
    q: 'Vocês buscam e levam o carro?',
    a: 'Sim. Se você não tiver tempo de trazer o carro, buscamos e levamos. Combine a retirada pelo WhatsApp (11) 95428-4367.',
  },
  {
    q: 'Onde fica a Soberano Car?',
    a: 'Na Avenida Alexios Jafet, no Jardim Ipanema, Zona Oeste de São Paulo (região do Jaraguá). Os três salões ficam lado a lado, nos números 317 (principal), 346 (segundo salão) e 269 (terceiro salão).',
  },
  {
    q: 'Qual é a estrutura da oficina?',
    a: 'São 650 m² divididos em três salões: o principal, com cabine de pintura Usitalia, laboratório e área de preparação e funilaria; um salão auxiliar com segunda cabine de pintura; e um salão de lavagem, polimento e acabamento.',
  },
];

/* ------------------------------------------------------------------ */
/* Navegação                                                          */
/* ------------------------------------------------------------------ */

export const nav = [
  { href: '/#servicos', label: 'Serviços', id: 'servicos' },
  { href: '/antes-e-depois/', label: 'Antes e depois', id: 'antes-e-depois' },
  { href: '/#estrutura', label: 'Estrutura', id: 'estrutura' },
  { href: '/#duvidas', label: 'Dúvidas', id: 'duvidas' },
  { href: '/#contato', label: 'Contato', id: 'contato' },
] as const;
