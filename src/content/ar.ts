/**
 * The Arabic dictionary. Its type is {@link Dictionary}, derived from the
 * English dictionary, so the keys must match exactly: a missing, extra or
 * misspelled key fails the type check, and the values are free translations.
 *
 * Placeholder translations until the client supplies the final Arabic text.
 * The wording rules of the brief (the service is always coaching, تدريب)
 * apply to the Arabic copy as well.
 */

import type { Dictionary } from './en';

export const ar: Dictionary = {
  brand: {
    name: 'GameNGrow',
    tagline: 'نمو موجّه، داخل اللعبة وخارجها',
  },
  a11y: {
    skipToContent: 'تخطَّ إلى المحتوى الرئيسي',
    homeLink: 'الصفحة الرئيسية لـ GameNGrow',
    mainNav: 'القائمة الرئيسية',
    mobileNav: 'قائمة الجوال',
    openMenu: 'فتح القائمة',
    closeMenu: 'إغلاق القائمة',
  },
  nav: {
    home: 'الرئيسية',
    services: 'الخدمات',
    about: 'من نحن',
    faq: 'الأسئلة الشائعة',
    contact: 'اتصل بنا',
    book: 'احجز جلسة',
    bookShort: 'احجز',
  },
  languageSwitch: {
    label: 'English',
    description: 'اعرض هذه الصفحة بالإنجليزية',
  },
  price: {
    perPerson: 'للشخص الواحد',
    currencyMenu: 'اعرض الأسعار بعملة',
    taxNote: 'الأسعار ثابتة، دون إضافة أي ضريبة.',
  },
  footer: {
    lead: 'GameNGrow. تدريب قائم على الألعاب مع المدرب علي ج للأعمار من 7 إلى 25 عامًا وأسرهم.',
    notice: 'تدريب غير سريري ومبني على أسس سريرية، وليس خدمة طوارئ.',
    explore: 'استكشف',
    legal: 'معلومات قانونية',
    contact: 'تواصل',
    whatsappAustralia: 'واتساب (أستراليا)',
    whatsappJordan: 'واتساب (الأردن)',
    whatsappPending: 'الرقم قريبًا',
    crisis: 'الدعم في الأزمات',
  },
  home: {
    titleFirst: 'تدريب',
    titleSecond: 'قائم على الألعاب',
    lead: 'عبر الإنترنت مع المدرب علي ج للأعمار من 7 إلى 25 عامًا.',
    policy: 'يحجز ولي الأمر لمن هم دون 18 عامًا.',
    press: 'اضغط للبدء',
    pressLabel: 'اضغط للبدء وتعرّف على طريقة جلسات التدريب',
    stepsLabel: 'ثلاث درجات إلى GameNGrow',
    steps: {
      how: { cue: 'ابدأ', label: 'تعرّف كيف نعمل' },
      formats: { cue: 'التالي', label: 'اختر نوع الجلسة' },
      book: { cue: 'انطلق', label: 'احجز جلسة' },
    },
  },
  routes: {
    home: {
      title: 'الرئيسية',
      lead: 'تدريب عبر الإنترنت يستخدم ألعاب الفيديو لمساعدة الشباب على النمو، داخل اللعبة وخارجها.',
    },
    services: {
      title: 'الخدمات',
      lead: 'جلسات فردية، ومجموعات منظمة، ونادٍ اجتماعي، واستشارة تعريفية مدفوعة، للأعمار من 7 إلى 25 عامًا.',
    },
    about: {
      title: 'من نحن',
      lead: 'تعرّف على علي، المدرب الذي يقف خلف GameNGrow، وكيف تسير الجلسات.',
    },
    faq: {
      title: 'الأسئلة الشائعة',
      lead: 'إجابات عن صيغ الجلسات والأعمار والأسعار والحجز.',
    },
    contact: {
      title: 'اتصل بنا',
      lead: 'راسل المدرب على واتساب من أستراليا أو الأردن.',
    },
    book: {
      title: 'احجز جلسة',
      lead: 'اختر نوع الجلسة والوقت المناسب لتوقيتك المحلي. يتولى أولياء الأمور الحجز لمن هم دون 18 عامًا.',
    },
    privacy: {
      title: 'سياسة الخصوصية',
      lead: 'سيُنشر نص سياسة الخصوصية الكامل هنا قبل الإطلاق.',
    },
    terms: {
      title: 'شروط الخدمة',
      lead: 'سيُنشر نص شروط الخدمة الكامل هنا قبل الإطلاق.',
    },
    crisis: {
      title: 'الدعم في الأزمات',
      lead: 'ستُنشر هنا قائمة بمصادر الدعم في الأزمات لكل دولة قبل الإطلاق.',
    },
  },
  seo: {
    title: 'GameNGrow | نمو موجّه، داخل اللعبة وخارجها',
    description:
      'تدريب عبر الإنترنت يعتمد على ألعاب الفيديو للاعبين الشباب من 7 إلى 25 عامًا وأسرهم. جلسات فردية وجماعية بالإنجليزية والعربية، تُحجز بتوقيتك المحلي.',
  },
};
