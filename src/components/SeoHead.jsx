import { useEffect } from 'react';

const BASE_URL = 'https://study-lens-pro.vercel.app';

const MODE_SEO = {
  tutor: {
    title: 'Study-Lens Pro — Offline-First AI Study Tutor & Exam Prep',
    description:
      'Chat with Study-Lens Pro, a privacy-first AI study tutor powered by WebLLM. Study Commerce, Statistics, Economics, or your own notes offline.',
    path: '/',
  },
  concept: {
    title: 'Concept Guide | Study-Lens Pro',
    description:
      'Fresher-friendly, topic-by-topic concept breakdowns with key terms, worked examples, and quick understanding checks.',
    path: '/?mode=concept',
  },
  drills: {
    title: 'Practice Drills | Study-Lens Pro',
    description:
      'Progressive Easy, Medium, Hard, and Very Hard Theory practice drills with instant step-by-step feedback.',
    path: '/?mode=drills',
  },
  cheatsheet: {
    title: 'Cheat Sheet | Study-Lens Pro',
    description:
      'Auto-generated, printable, and copyable formulas and key-terms cheat sheets for rapid exam revision.',
    path: '/?mode=cheatsheet',
  },
  exam: {
    title: 'Mock Exam Generator | Study-Lens Pro',
    description:
      'Generate timed or untimed offline mock exams from built-in subjects or custom notes and track weak topics.',
    path: '/?mode=exam',
  },
};

function upsertMeta(attrName, attrValue, content) {
  let el = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export default function SeoHead({ activeMode = 'tutor' }) {
  useEffect(() => {
    const seo = MODE_SEO[activeMode] || MODE_SEO.tutor;
    const canonicalUrl = `${BASE_URL}${seo.path}`;

    document.title = seo.title;
    upsertMeta('name', 'description', seo.description);
    upsertMeta('property', 'og:title', seo.title);
    upsertMeta('property', 'og:description', seo.description);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:type', 'website');
    upsertMeta('property', 'og:site_name', 'Study-Lens Pro');
    upsertMeta('name', 'twitter:card', 'summary');
    upsertMeta('name', 'twitter:title', seo.title);
    upsertMeta('name', 'twitter:description', seo.description);

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);

    const ldId = 'study-lens-dynamic-ld';
    let script = document.getElementById(ldId);
    if (!script) {
      script = document.createElement('script');
      script.id = ldId;
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }

    const structuredData =
      activeMode === 'tutor'
        ? {
            '@context': 'https://schema.org',
            '@type': 'SoftwareApplication',
            name: 'Study-Lens Pro',
            url: BASE_URL,
            applicationCategory: 'EducationalApplication',
            operatingSystem: 'Web',
            description: seo.description,
          }
        : {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: [
              {
                '@type': 'Question',
                name: 'Does Study-Lens Pro work offline?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'Yes. Built-in subject packs, Knowledge Memory Bank, Practice Drills, Cheat Sheets, and Mock Exams work 100% offline, and WebLLM runs locally in your browser.',
                },
              },
            ],
          };

    script.textContent = JSON.stringify(structuredData);
  }, [activeMode]);

  return null;
}
