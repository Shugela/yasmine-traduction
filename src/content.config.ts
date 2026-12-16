import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Tout texte visible est obligatoire : un champ vidé bloque la publication avec un message clair.
const text = z.string().trim().min(1, 'Ce texte ne peut pas être vide');
const meta = z.object({ title: text, description: text }).strict();
const headword = { title: text, gram: text, phon: text, eq: text };
const from = (name: string) => glob({ pattern: '*.yaml', base: `./src/content/${name}` });

const site = defineCollection({
  loader: from('site'),
  schema: z
    .object({
      nav: z.object({ home: text, about: text, services: text, contact: text }).strict(),
      ui: z
        .object({ skip: text, navLabel: text, langLabel: text, menu: text, thumbsLabel: text, other: text, see: text, ex: text })
        .strict(),
      footer: z.object({ siret: text, terms: text, legal: text }).strict(),
      invite: z.object({ text, close: text }).strict(),
      notFound: z.object({ title: text, text, back: text }).strict(),
    })
    .strict(),
});

const home = defineCollection({
  loader: from('home'),
  schema: z
    .object({
      meta,
      h1: text,
      logoAlt: text,
      hero: z.object({ tagline: text, scroll: text }).strict(),
      about: z
        .object({
          ...headword,
          text,
          photo: text,
          fig: text,
          hint: text,
          qualifications: text,
          master: text,
          bachelor: text,
          tools: text,
        })
        .strict(),
      gloss: z.array(z.object({ word: text, eq: text, gram: text }).strict()),
      trusted: z
        .object({
          ...headword,
          clients: text,
          testimonial: text,
          quote: text,
          note: z.string().default(''), // « Traduit de l'anglais » : vide en anglais
          author: text,
          role: text,
        })
        .strict(),
    })
    .strict(),
});

const serviceItem = z.object({ name: text, gram: text, phon: text, eq: text }).strict();

const services = defineCollection({
  loader: from('services'),
  schema: z
    .object({
      meta,
      ...headword,
      pairs: text,
      rate: text,
      cta: text,
      note: text,
      units: z.object({ word: text, minute: text }).strict(),
      items: z.object({ translation: serviceItem, subtitling: serviceItem, postediting: serviceItem }).strict(),
    })
    .strict(),
});

const contact = defineCollection({
  loader: from('contact'),
  schema: z
    .object({
      meta,
      ...headword,
      subtitle: text,
      fields: z.object({ name: text, email: text, type: text, message: text }).strict(),
      choose: text,
      types: z.object({ translation: text, subtitling: text, postediting: text, other: text }).strict(),
      send: text,
      sent: text,
      error: text,
      thanks: z.object({ meta, title: text, text, back: text }).strict(),
    })
    .strict(),
});

const legal = defineCollection({
  loader: from('legal'),
  schema: z
    .object({
      meta,
      ...headword,
      sections: z.array(z.object({ heading: text, body: text }).strict()).min(1),
      back: text,
    })
    .strict(),
});

const rate = z.object({ amount: z.number().positive(), unit: z.enum(['word', 'minute']) }).strict();
const pairs = z.array(text).min(1);

const business = defineCollection({
  loader: from('business'),
  schema: z
    .object({
      name: text,
      email: z.email(),
      phone: text,
      phoneHref: z.string().startsWith('tel:'),
      siret: text,
      cgu: text,
      photo: z.string().default(''),
      rates: z.object({ translation: rate, subtitling: rate, postediting: rate }).strict(),
      pairs: z.object({ translation: pairs, subtitling: pairs, postediting: pairs }).strict(),
    })
    .strict(),
});

export const collections = { site, home, services, contact, legal, business };
