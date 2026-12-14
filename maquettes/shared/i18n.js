/*
 * Textes FR/EN communs aux 5 maquettes + bascule de langue.
 * Utilisé par toutes les pages : <script src="../shared/i18n.js" defer></script>
 *
 * Usage dans le HTML :
 *   <h2 data-i18n="about.title"></h2>
 *   <input data-i18n-placeholder="contact.name">
 *   <button data-set-lang="fr">FR</button> <button data-set-lang="en">EN</button>
 *
 * API :
 *   AY.t('about.title')            -> texte dans la langue courante
 *   AY.lang                        -> 'fr' | 'en'
 *   AY.setLang('en')               -> bascule immédiate + événement 'ay:langchange'
 *   AY.onToggle = (lang) => {...}  -> à surcharger pour animer la bascule
 *                                     (appeler AY.setLang(lang) au bon moment)
 *   AY.add({fr:{...}, en:{...}})   -> ajouter des clés propres à une maquette
 *   AY.info                        -> email, téléphone, SIRET, lien CGU, paires de langues
 */
(function () {
  const dict = {
    fr: {
      'nav.home': 'Accueil',
      'nav.services': 'Services',
      'nav.contact': 'Contact',
      'hero.tagline': 'Traduction – Sous-titrage – Adaptation',
      'hero.scroll': 'Découvrir',
      'about.title': 'À propos',
      'about.text': "Je suis une traductrice passionnée. Mon amour des langues me pousse à être très méticuleuse. Je suis aussi très flexible : au fil des années, je me suis essayée à de nombreux types de documents, en particulier pendant mes études, ce qui m'a donné de solides compétences de recherche et l'envie de m'attaquer à presque n'importe quel sujet. Je suis très attentive aux détails et je m'attache à faire passer le message avec précision, clarté et sensibilité culturelle.",
      'about.photo': 'Photo à venir',
      'about.qualifications': 'Diplômes',
      'about.master': 'Master Traduction et communication multilingue',
      'about.bachelor': 'Licence Langues étrangères appliquées',
      'about.tools': 'Outils',
      'trusted.title': "Ils m'ont fait confiance",
      'trusted.quote': "« Yasmine était chargée de missions de révision, de traduction et d'analyse. Elle a assumé ses responsabilités avec très peu d'encadrement. Le poste demandait de la recherche et la capacité de travailler en autonomie. Réussir à ce poste exigeait un engagement fort, de la rigueur et du sérieux, des qualités dont Yasmine a largement fait preuve. Je suis heureux de la recommander et je peux témoigner non seulement de ses compétences en révision et en traduction, mais aussi de son éthique de travail, de sa culture et de son professionnalisme. »",
      'trusted.quote.note': "Traduit de l'anglais",
      'trusted.author': 'Steve Dawn',
      'trusted.role': 'Regional Editor Supervisor & Managing Editor, Discovery Publisher',
      'footer.siret': 'SIRET',
      'footer.terms': 'CGU',
      'footer.legal': 'Mentions légales',
      'services.title': 'Services',
      'services.translation': 'Traduction',
      'services.subtitling': 'Sous-titrage',
      'services.postediting': 'Post-édition',
      'services.price.translation': '0,08 € / mot',
      'services.price.subtitling': '10,00 € / minute',
      'services.price.postediting': '0,04 € / mot',
      'services.cta': 'Demander un devis',
      'services.note': 'Tarifs susceptibles d’évoluer selon les spécificités du projet',
      'contact.title': 'Me contacter',
      'contact.subtitle': 'Dites-moi ce que je peux faire pour vous, je vous réponds au plus vite !',
      'contact.name': 'Nom',
      'contact.email': 'E-mail',
      'contact.type': 'Type de demande',
      'contact.type.translation': 'Devis traduction',
      'contact.type.subtitling': 'Devis sous-titrage',
      'contact.type.postediting': 'Devis post-édition',
      'contact.type.other': 'Collaboration / autre',
      'contact.message': 'Comment puis-je vous aider ?',
      'contact.send': 'Envoyer',
      'contact.sent': 'Message envoyé. Je reviens vers vous très vite.',
      'legal.title': 'Mentions légales',
      'legal.editor.h': 'Éditrice du site',
      'legal.editor.p': "AYasmine Translation, entreprise individuelle. [Nom complet à compléter]. SIRET : 919 892 448 00029. Contact : ayasminetranslation@gmail.com.",
      'legal.host.h': 'Hébergement',
      'legal.host.p': "[Nom de l'hébergeur, adresse et téléphone à compléter].",
      'legal.ip.h': 'Propriété intellectuelle',
      'legal.ip.p': "Les textes, le logo et les visuels de ce site sont la propriété d'AYasmine Translation, sauf les logos des clients et des logiciels, qui appartiennent à leurs détenteurs respectifs.",
      'legal.data.h': 'Données personnelles',
      'legal.data.p': "Les informations envoyées via le formulaire de contact servent uniquement à répondre à votre demande. Elles ne sont ni cédées ni revendues. Vous pouvez demander leur suppression à tout moment par e-mail.",
      'legal.back': "Retour à l'accueil"
    },
    en: {
      'nav.home': 'Home',
      'nav.services': 'Services',
      'nav.contact': 'Contact me',
      'hero.tagline': 'Translation – Subtitling – Adaptation',
      'hero.scroll': 'Discover',
      'about.title': 'About me',
      'about.text': 'I am a passion-driven translator. My love for languages pushes me to be very meticulous. I am also very flexible. Over the years, I have tried my hands at many different types of documents, especially during my academic studies, which has resulted in great research skills and the eagerness to tackle almost any subject. I pay great attention to detail and focus on getting the message across with precision, clarity, and cultural awareness.',
      'about.photo': 'Photo coming soon',
      'about.qualifications': 'Qualifications',
      'about.master': 'Masters in Translation and Multilingual Communication',
      'about.bachelor': 'Bachelors in Applied Foreign Languages',
      'about.tools': 'Tools',
      'trusted.title': 'They trusted me',
      'trusted.quote': '“Yasmine was responsible for editing, translation, and analysis tasks. Yasmine fulfilled employment responsibilities with little supervision. The position required research, as well as the ability to work autonomously. Success in this position depended upon strong commitment, diligence and seriousness, which were largely met by Yasmine. I am glad to act as a referral to Yasmine and can speak for not only her editing and translation skills, but also her work ethic, literacy, and professionalism.”',
      'trusted.quote.note': '',
      'trusted.author': 'Steve Dawn',
      'trusted.role': 'Regional Editor Supervisor & Managing Editor at Discovery Publisher',
      'footer.siret': 'SIRET',
      'footer.terms': 'Terms and conditions',
      'footer.legal': 'Legal mentions',
      'services.title': 'Services',
      'services.translation': 'Translation',
      'services.subtitling': 'Subtitling',
      'services.postediting': 'Post-editing',
      'services.price.translation': '€0.08 / word',
      'services.price.subtitling': '€10.00 / minute',
      'services.price.postediting': '€0.04 / word',
      'services.cta': 'Get a quote',
      'services.note': 'Rates are subject to change according to project specificities',
      'contact.title': 'Contact me',
      'contact.subtitle': 'Tell me about what I can do for you, I’ll get back to you as soon as possible!',
      'contact.name': 'Name',
      'contact.email': 'Email',
      'contact.type': 'Request type',
      'contact.type.translation': 'Translation quote',
      'contact.type.subtitling': 'Subtitling quote',
      'contact.type.postediting': 'Post-editing quote',
      'contact.type.other': 'Collaboration / other',
      'contact.message': 'How can I help you?',
      'contact.send': 'Send',
      'contact.sent': 'Message sent. I’ll get back to you very soon.',
      'legal.title': 'Legal mentions',
      'legal.editor.h': 'Site publisher',
      'legal.editor.p': 'AYasmine Translation, sole proprietorship. [Full name to be completed]. SIRET: 919 892 448 00029. Contact: ayasminetranslation@gmail.com.',
      'legal.host.h': 'Hosting',
      'legal.host.p': '[Host name, address and phone number to be completed].',
      'legal.ip.h': 'Intellectual property',
      'legal.ip.p': 'The texts, logo and visuals of this site belong to AYasmine Translation, except client and software logos, which belong to their respective owners.',
      'legal.data.h': 'Personal data',
      'legal.data.p': 'Information sent through the contact form is only used to answer your request. It is never shared or sold. You can ask for its deletion at any time by email.',
      'legal.back': 'Back to home'
    }
  };

  // Données fixes (identiques dans les deux langues)
  const info = {
    email: 'ayasminetranslation@gmail.com',
    phone: '(+33) 7 49 45 04 67',
    phoneHref: 'tel:+33749450467',
    siret: '919 892 448 00029',
    cgu: '../assets/cgu.pdf',
    pairs: {
      translation: ['EN (US) → FR', 'EN (UK) → FR', 'FR → EN (US)', 'FR → EN (UK)'],
      subtitling: ['EN (US) → FR', 'EN (UK) → FR', 'FR → EN (US)', 'FR → EN (UK)'],
      postediting: ['EN (US) / EN (UK)', '& FR']
    }
  };

  const KEY = 'ay-lang';
  const stored = (() => { try { return localStorage.getItem(KEY); } catch (e) { return null; } })();
  const initial = stored || ((navigator.language || 'fr').toLowerCase().startsWith('fr') ? 'fr' : 'en');

  const AY = {
    lang: initial,
    info,
    t(key) { return (dict[AY.lang] && dict[AY.lang][key]) ?? dict.en[key] ?? key; },
    add(extra) {
      for (const l of Object.keys(extra)) Object.assign(dict[l] || (dict[l] = {}), extra[l]);
      AY.apply();
    },
    apply(root = document) {
      document.documentElement.lang = AY.lang;
      root.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = AY.t(el.dataset.i18n); });
      root.querySelectorAll('[data-i18n-placeholder]').forEach(el => { el.placeholder = AY.t(el.dataset.i18nPlaceholder); });
      root.querySelectorAll('[data-i18n-aria]').forEach(el => { el.setAttribute('aria-label', AY.t(el.dataset.i18nAria)); });
      root.querySelectorAll('[data-set-lang]').forEach(el => {
        const on = el.dataset.setLang === AY.lang;
        el.setAttribute('aria-pressed', String(on));
        el.classList.toggle('is-active', on);
      });
    },
    setLang(lang) {
      if (lang !== 'fr' && lang !== 'en') return;
      AY.lang = lang;
      try { localStorage.setItem(KEY, lang); } catch (e) {}
      AY.apply();
      document.dispatchEvent(new CustomEvent('ay:langchange', { detail: { lang } }));
    },
    onToggle(lang) { AY.setLang(lang); }
  };
  window.AY = AY;

  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-set-lang]');
    if (!btn) return;
    e.preventDefault();
    if (btn.dataset.setLang !== AY.lang) AY.onToggle(btn.dataset.setLang);
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => AY.apply());
  else AY.apply();
})();
