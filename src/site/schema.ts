/**
 * Dados estruturados (JSON-LD). Tudo aqui reflete conteúdo visível na página.
 */
import { SITE_URL, business, services, type Faq, type Service, type Repair } from './data.ts';
import { imageUrl } from './img.ts';

export const BUSINESS_ID = `${SITE_URL}/#empresa`;
export const WEBSITE_ID = `${SITE_URL}/#site`;

type Json = Record<string, unknown>;

export function businessSchema(): Json {
  const a = business.address;
  return {
    '@type': ['AutoBodyShop', 'AutoRepair'],
    '@id': BUSINESS_ID,
    name: business.name,
    legalName: business.legalName,
    taxID: business.cnpj,
    foundingDate: business.foundingDate,
    slogan: business.slogan,
    description: business.description,
    url: `${SITE_URL}/`,
    logo: {
      '@type': 'ImageObject',
      url: imageUrl('logo-soberanocar', 640),
      caption: 'Logotipo da Soberano Car',
    },
    image: [imageUrl('fachada-salao-principal'), imageUrl('cabine-de-pintura-usitalia'), imageUrl('banner-soberano-car')],
    telephone: business.phones.landline.e164,
    email: business.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: a.streetFull,
      addressLocality: a.city,
      addressRegion: a.state,
      postalCode: a.postalCode,
      addressCountry: a.country,
    },
    geo: { '@type': 'GeoCoordinates', latitude: business.geo.lat, longitude: business.geo.lng },
    hasMap: business.maps.place,
    areaServed: { '@type': 'City', name: 'São Paulo', sameAs: 'https://www.wikidata.org/wiki/Q174' },
    contactPoint: [
      {
        '@type': 'ContactPoint',
        contactType: 'customer service',
        telephone: business.phones.whatsapp.e164,
        contactOption: 'WhatsApp',
        areaServed: 'BR',
        availableLanguage: 'pt-BR',
      },
      {
        '@type': 'ContactPoint',
        contactType: 'customer service',
        telephone: business.phones.landline.e164,
        areaServed: 'BR',
        availableLanguage: 'pt-BR',
      },
    ],
    sameAs: [business.social.instagram, business.social.facebook, business.maps.place],
    knowsAbout: ['Funilaria automotiva', 'Pintura automotiva', 'Polimento automotivo', 'Recuperação de para-choques', 'Reparo estrutural de longarina'],
    amenityFeature: [
      { '@type': 'LocationFeatureSpecification', name: 'Cabine de pintura Usitalia', value: true },
      { '@type': 'LocationFeatureSpecification', name: 'Leva e traz', value: true },
      { '@type': 'LocationFeatureSpecification', name: 'Área total de 650 m² em três salões', value: true },
    ],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Serviços de funilaria e pintura',
      itemListElement: services.map((s) => ({
        '@type': 'Offer',
        itemOffered: { '@id': `${SITE_URL}/servicos/${s.slug}/#servico` },
      })),
    },
  };
}

export function websiteSchema(): Json {
  return {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    url: `${SITE_URL}/`,
    name: business.name,
    alternateName: 'Soberano Car Funilaria e Pintura',
    inLanguage: 'pt-BR',
    publisher: { '@id': BUSINESS_ID },
  };
}

export interface Crumb {
  name: string;
  path: string;
}

export function breadcrumbSchema(crumbs: Crumb[]): Json {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: `${SITE_URL}${c.path}`,
    })),
  };
}

export function webPageSchema(o: {
  path: string;
  title: string;
  description: string;
  image: string;
  type?: string;
  dateModified: string;
  crumbs?: Crumb[];
}): Json {
  const url = `${SITE_URL}${o.path}`;
  return {
    '@type': o.type ?? 'WebPage',
    '@id': `${url}#pagina`,
    url,
    name: o.title,
    description: o.description,
    inLanguage: 'pt-BR',
    isPartOf: { '@id': WEBSITE_ID },
    about: { '@id': BUSINESS_ID },
    primaryImageOfPage: { '@type': 'ImageObject', url: o.image },
    dateModified: o.dateModified,
    ...(o.crumbs ? { breadcrumb: breadcrumbSchema(o.crumbs) } : {}),
  };
}

export function faqSchema(faqs: Faq[], path: string): Json {
  return {
    '@type': 'FAQPage',
    '@id': `${SITE_URL}${path}#duvidas`,
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
}

export function serviceSchema(s: Service): Json {
  return {
    '@type': 'Service',
    '@id': `${SITE_URL}/servicos/${s.slug}/#servico`,
    name: s.h1,
    serviceType: s.name,
    description: s.capsule,
    url: `${SITE_URL}/servicos/${s.slug}/`,
    image: imageUrl(s.image),
    provider: { '@id': BUSINESS_ID },
    areaServed: { '@type': 'City', name: 'São Paulo' },
    availableChannel: {
      '@type': 'ServiceChannel',
      serviceUrl: `${SITE_URL}/servicos/${s.slug}/`,
      servicePhone: business.phones.whatsapp.e164,
      serviceLocation: { '@id': BUSINESS_ID },
    },
  };
}

export function gallerySchema(repairs: Repair[], path: string): Json {
  return {
    '@type': 'ImageGallery',
    '@id': `${SITE_URL}${path}#galeria`,
    name: 'Antes e depois dos reparos da Soberano Car',
    about: { '@id': BUSINESS_ID },
    associatedMedia: repairs.flatMap((r) => [
      { '@type': 'ImageObject', contentUrl: imageUrl(r.before), caption: `${r.title}, antes do reparo` },
      { '@type': 'ImageObject', contentUrl: imageUrl(r.after), caption: `${r.title}, depois do reparo: ${r.detail}` },
    ]),
  };
}

export const graph = (...nodes: Json[]): Json => ({ '@context': 'https://schema.org', '@graph': nodes });
