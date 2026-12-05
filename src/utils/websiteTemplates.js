/**
 * Tenant-aware 1-Click Auto-Fill Template Generators for Full Website CMS
 */

function ctxFields(ctx = {}) {
  const portalName = ctx.portalName || ctx.name || 'जनसेवा पोर्टल';
  const portalEnglishName = ctx.portalEnglishName || ctx.portalName || ctx.name || 'Citizen Portal';
  const leaderName = ctx.leaderName || ctx.fullName || ctx.name || 'जनप्रतिनिधि';
  const designation = ctx.designation || 'जनप्रतिनिधि / जनसेवक';
  const party = ctx.party || portalName;
  const constituency = ctx.constituency || 'आदर्श विधानसभा क्षेत्र';
  const phone = ctx.phone || ctx.mobileNumber || '+91 98765 43210';
  const email = ctx.email || `office@${(ctx.slug || 'campaign').toLowerCase()}.in`;
  const officeAddress =
    ctx.officeAddress || `जनसंपर्क कार्यालय, ${constituency}`;

  return {
    portalName,
    portalEnglishName,
    leaderName,
    designation,
    party,
    constituency,
    phone,
    email,
    officeAddress,
  };
}

export function generateIdentityDefaults(ctx) {
  const c = ctxFields(ctx);
  const year = new Date().getFullYear();
  return {
    portalName: c.portalName,
    portalEnglishName: c.portalEnglishName,
    leaderName: c.leaderName,
    designation: c.designation,
    party: c.party,
    constituency: c.constituency,
    subtitle: `${c.designation} • ${c.party}`,
    tagline: `${c.constituency} में पारदर्शी विकास, जनसंवाद और सशक्त भविष्य का संकल्प।`,
    footerText: `© ${year} ${c.portalEnglishName} — ${c.leaderName}. All rights reserved.`,
  };
}

export function generateHeroDefaults(ctx) {
  const c = ctxFields(ctx);
  return {
    heroKicker: `${c.portalName} • ${c.constituency}`,
    heroTitle: 'सशक्त समाज, पारदर्शी विकास और',
    heroHighlight: 'जनता से सीधा संवाद',
    heroDescription: `${c.leaderName} के नेतृत्व में शिक्षा, स्वच्छ पेयजल, आधुनिक सड़कें, किसान कल्याण और 48 घंटे में जनसमस्या समाधान के लिए समर्पित डिजिटल जनसेवा मंच।`,
    heroPrimaryCta: 'नागरिक योजनाएं देखें',
    heroSecondaryCta: 'सीधा संवाद करें',
  };
}

export function generateImpactStatsDefaults() {
  return [
    { prefix: '', value: 15, suffix: '+', label: 'वर्ष जनसेवा अनुभव' },
    { prefix: '', value: 80000, suffix: '+', label: 'सक्रिय परिवार जुड़े' },
    { prefix: '', value: 76, suffix: '+', label: 'ग्राम पंचायत जनसंपर्क' },
    { prefix: '₹', value: 25, suffix: ' Cr+', label: 'स्वीकृत विकास कार्य' },
  ];
}

export function generateHeaderFooterDefaults(ctx) {
  const c = ctxFields(ctx);
  return {
    navLabels: {
      home: 'Home',
      about: 'About',
      gallery: 'Gallery',
      schemes: 'Schemes',
      social: 'Social',
      connect: 'Connect',
    },
    headerCtaLabel: 'जन-संवाद',
    mobileCtaLabel: 'जनसमस्या / सुझाव भेजें',
    supportBarBadge: `${c.portalEnglishName} Citizen Desk`,
    supportBarTitle: 'कोई सुझाव या जनसमस्या है? सीधे कार्यालय से जुड़ें',
    supportBarSubtitle:
      'क्षेत्रीय समस्याओं के त्वरित निवारण और सरकारी योजनाओं की सहायता के लिए हमारी टीम सदैव उपलब्ध है।',
    supportBarCtaLabel: 'संदेश भेजें',
    exploreHeading: 'Explore',
    schemesHeading: 'Citizen Schemes',
    officeContactHeading: 'Office Contact',
    privacyLinkLabel: 'Privacy Policy',
    supportLinkLabel: 'Citizen Support',
  };
}

export function generateHomeSectionsDefaults(ctx) {
  const c = ctxFields(ctx);
  return {
    aboutKicker: 'About Leader',
    aboutTitle: `${c.leaderName} — जनसेवा, पारदर्शिता और विकास का संकल्प`,
    aboutHighlight1Title: '48 घंटे जनसुनवाई निवारण',
    aboutHighlight1Desc: 'नागरिक शिकायतों और सुझावों की त्वरित ऑनलाइन मॉनिटरिंग।',
    aboutHighlight2Title: 'योजना सहायता केंद्र',
    aboutHighlight2Desc: 'आयुष्मान, पेंशन, आधार व छात्रवृत्ति के लिए सीधा मार्गदर्शन।',
    aboutCtaLabel: 'पूरी जीवनी और विज़न पढ़ें',
    achievementsKicker: 'Key Achievements',
    achievementsTitle: 'क्षेत्रीय विकास कार्य एवं प्रमुख उपलब्धियां',
    achievementsSubtitle:
      'पेयजल, सड़क निर्माण, युवा खेलकूद और जनकल्याणकारी अभियानों की प्रमाणित प्रगति।',
    achievementsAllLabel: 'सभी उपलब्धियां',
    timelineKicker: 'Journey Through Time',
    timelineTitle: 'संघर्ष से जनसेवा तक की प्रेरणादायी यात्रा',
    timelineSubtitle:
      'चिकित्सा सेवा, सामाजिक संगठन और डिजिटल जननेतृत्व के महत्वपूर्ण पड़ाव।',
    galleryKicker: 'Media Gallery',
    galleryTitle: 'जनसंपर्क एवं कार्यक्रमों की झलकियां',
    gallerySubtitle:
      'क्षेत्रीय भ्रमण, लोकार्पण समारोह और जन-संवाद कार्यक्रमों का फोटो संग्रह।',
    galleryCtaLabel: 'View Full Gallery',
    socialKicker: 'Live Social Feed',
    socialTitle: 'Latest Social Media Updates',
    socialSubtitle:
      'Facebook Page और Instagram Business से सीधे सिंक होने वाले ताज़ा अपडेट्स, फोटो व रील्स।',
    socialCtaLabel: 'Full Social Wall',
    schemesKicker: 'Citizen Welfare',
    schemesTitle: 'सरकारी योजनाएं एवं नागरिक सेवाएं',
    schemesSubtitle:
      'पात्रता, आवश्यक दस्तावेज और ऑनलाइन आवेदन प्रक्रिया की सरल जानकारी।',
    schemesCtaLabel: 'सभी योजनाएं देखें',
    schemesHelpBadge: 'Citizen Help Desk',
    schemesHelpTitle: 'क्या आपको किसी योजना के आवेदन में सहायता चाहिए?',
    schemesHelpDesc:
      'हमारे जनसंपर्क कार्यालय द्वारा आयुष्मान कार्ड, पेंशन, आधार व छात्रवृत्ति फॉर्म में निःशुल्क मार्गदर्शन उपलब्ध है।',
    schemesHelpCta: 'सहायता केंद्र से जुड़ें',
  };
}

export function generateInnerPagesDefaults(ctx) {
  const c = ctxFields(ctx);
  return {
    aboutPage: {
      bannerKicker: 'About Leader',
      bannerTitle: c.leaderName,
      bannerSubtitle: `${c.designation} • ${c.party}`,
      bioBadge: 'Biography',
      bioHeading: 'जीवन परिचय एवं जनसेवा यात्रा',
      visionBadge: 'Vision & Mission',
      visionTitle: `मिशन ${new Date().getFullYear() + 1} — आत्मनिर्भर एवं समृद्ध ${c.constituency}`,
      milestonesHeading: 'प्रमुख पड़ाव (Milestones)',
      schemesBtnLabel: 'Government Schemes',
      connectBtnLabel: 'Connect With Office',
    },
    galleryPage: {
      bannerKicker: 'Media Collection',
      bannerTitle: 'Media Gallery',
      bannerSubtitle: 'जनसंपर्क, विकास कार्यों एवं सामाजिक कार्यक्रमों की झलकियां',
      allCategoryLabel: 'All',
      allTypeLabel: 'All',
      photosTypeLabel: 'Photos',
      videosTypeLabel: 'Videos',
      emptyMessage: 'इस श्रेणी में अभी कोई मीडिया उपलब्ध नहीं है।',
    },
    schemesPage: {
      bannerKicker: 'Citizen Welfare',
      bannerTitle: 'Government Schemes',
      bannerSubtitle:
        'केंद्र एवं राज्य सरकार की प्रमुख जनकल्याणकारी योजनाओं की संपूर्ण जानकारी',
      allCategoryLabel: 'All',
    },
    socialPage: {
      bannerKicker: 'Digital Presence',
      bannerTitle: 'Latest Social Media Updates',
      bannerSubtitle:
        'Facebook और Instagram से सीधे सिंक किए गए लाइव पोस्ट, फोटो, वीडियो और रील्स',
      channelsPrompt: 'Connect with our official social channels:',
      fbFollowLabel: 'Follow on Facebook',
      igFollowLabel: 'Follow on Instagram',
    },
    connectPage: {
      bannerKicker: 'Citizen Support',
      bannerTitle: 'Connect With Us',
      bannerSubtitle:
        'जनसमस्याओं, सुझावों एवं कार्यालय संपर्क के लिए सीधा संवाद मंच',
      formBadge: 'Direct Message',
      formHeading: 'अपना संदेश या सुझाव भेजें',
      submitLabel: 'Submit Message',
      officeBadge: 'Office Info',
      officeHeading: 'जनसंपर्क कार्यालय',
      socialHeading: 'Social Channels',
      successMessage:
        'आपका संदेश सफलतापूर्वक प्राप्त हो गया है। हमारी टीम शीघ्र ही आपसे संपर्क करेगी।',
    },
    privacyPage: {
      bannerKicker: 'Legal & Compliance',
      bannerTitle: 'Privacy Policy',
      bannerSubtitle: '',
    },
  };
}

export function generateLeaderBiography(ctx) {
  const c = ctxFields(ctx);
  return [
    `परिचय: ${c.leaderName} (${c.designation}, ${c.party}) समाज के जमीनी मुद्दों और ${c.constituency} के आमजन की आवश्यकताओं से जुड़े एक समर्पित जनसेवक हैं, जिन्होंने अपने सार्वजनिक जीवन की शुरुआत सेवा कार्यों, युवा संगठन और ग्रामीण विकास के संकल्प के साथ की।`,
    `संगठन और जनसंपर्क: बूथ स्तर से लेकर विधानसभा स्तर तक कार्यकर्ताओं के साथ मिलकर हजारों परिवारों से सीधा संवाद स्थापित किया गया। प्रत्येक ग्राम पंचायत व शहरी वार्ड में नियमित जन-सुनवाई चौपाल के माध्यम से समस्याओं का त्वरित निस्तारण सुनिश्चित किया गया।`,
    `बुनियादी विकास एवं कल्याणकारी पहल: ${c.constituency} में पक्की सड़कों, हैंडपंप एवं सौर पेयजल इकाइयों, स्मार्ट क्लासरूम और निःशुल्क स्वास्थ्य चिकित्सा शिविरों का निरंतर विस्तार किया गया।`,
    `युवा, किसान एवं महिला सशक्तिकरण: ${c.portalName} डिजिटल मंच के माध्यम से युवाओं को रोजगार/कौशल मार्गदर्शन, किसानों को सरकारी योजनाओं का लाभ और हर नागरिक को 48 घंटे में पारदर्शी सहायता उपलब्ध कराई जा रही है।`,
  ].join('\n\n');
}

export function generateLeaderVision(ctx) {
  const c = ctxFields(ctx);
  return {
    visionTitle: `मिशन ${new Date().getFullYear() + 1} — आत्मनिर्भर एवं समृद्ध ${c.constituency}`,
    message: `${c.constituency} के प्रत्येक ग्राम पंचायत और वार्ड में पक्की सड़कें, हर घर शुद्ध नल-जल, युवाओं के लिए आधुनिक डिजिटल लाइब्रेरी व कौशल केंद्र, स्वास्थ्य सेवाओं का सुदृढ़ीकरण और 48 घंटे में पारदर्शी जनसमस्या निवारण प्रणाली स्थापित करना।`,
  };
}

export function generateAboutHighlights() {
  return [
    { label: 'जनसेवा अनुभव', value: '15+ वर्ष' },
    { label: 'सक्रिय परिवार', value: '80,000+' },
    { label: 'ग्राम पंचायतें', value: '76+' },
    { label: 'विकास बजट', value: '₹25 Cr+' },
  ];
}

export function generateMilestonesTimeline(ctx) {
  const c = ctxFields(ctx);
  return [
    {
      year: String(new Date().getFullYear()),
      periodLabel: `2021 – वर्तमान`,
      title: `${c.portalName} डिजिटल नेतृत्व एवं क्षेत्रीय विकास मिशन`,
      description: `${c.constituency} में डिजिटल जनसंवाद पोर्टल की शुरुआत और सड़क, शिक्षा व पेयजल की प्रमुख परियोजनाओं का सफल संचालन।`,
      imageUrl: '',
    },
    {
      year: '2018',
      periodLabel: '2015 – 2020',
      title: 'सामाजिक संगठन से जननेता तक का सफर',
      description: 'युवा मंडलों, शिक्षा जागरूकता और ग्रामीण अधिकार अभियानों के माध्यम से समाज के अंतिम व्यक्ति के उत्थान हेतु निरंतर कार्य।',
      imageUrl: '',
    },
    {
      year: '2012',
      periodLabel: '2010 – 2014',
      title: 'चिकित्सा एवं समाज सेवा की नींव',
      description: 'स्वास्थ्य सेवाओं में सक्रिय योगदान के साथ ग्रामीण क्षेत्रों में निःशुल्क स्वास्थ्य परीक्षण एवं रक्तदान शिविरों का आयोजन।',
      imageUrl: '',
    },
  ];
}

export function generateStarterAchievements() {
  return [
    {
      id: `ach-${Date.now()}-1`,
      year: '2026',
      title: 'पेयजल एवं सोलर ऊर्जा विस्तार परियोजनाएं',
      description: 'पेयजल समस्या के स्थायी समाधान हेतु क्षेत्र के ग्रामीण व शहरी इलाकों में हैंडपंप एवं सोलर पंप स्थापित किए गए।',
      imageUrl: '',
      category: 'पेयजल व ऊर्जा',
    },
    {
      id: `ach-${Date.now()}-2`,
      year: '2025',
      title: 'जनसंवाद एवं परिवार संपर्क अभियान',
      description: 'बूथ एवं पंचायत स्तर पर घर-घर संपर्क और डिजिटल जनसंवाद कार्यक्रम के माध्यम से नए परिवारों का सक्रिय जुड़ाव।',
      imageUrl: '',
      category: 'जनसंपर्क',
    },
    {
      id: `ach-${Date.now()}-3`,
      year: '2025',
      title: 'संपर्क सड़कों का निर्माण एवं स्वीकृति',
      description: 'ग्रामीण अंचलों को मुख्य मार्गों, विद्यालयों और स्वास्थ्य केंद्रों से जोड़ने के लिए पक्की सड़कें स्वीकृत।',
      imageUrl: '',
      category: 'सड़क निर्माण',
    },
  ];
}

export function generateStarterSchemes() {
  return [
    {
      id: 'sarkari-naukri-latest-jobs',
      title: 'सरकारी नौकरियों की जानकारी (Latest Jobs)',
      category: 'Education',
      status: 'Ongoing',
      imageUrl: '',
      summary: 'राज्य एवं केंद्र सरकार की नवीनतम भर्तियों, प्रतियोगी परीक्षाओं, एडमिट कार्ड और रोजगार मेलों की जानकारी एक स्थान पर उपलब्ध।',
      eligibility: [
        'आवेदक भारत का नागरिक एवं संबंधित पद के अनुसार 10वीं / 12वीं / स्नातक उत्तीर्ण होना चाहिए।',
        'आयु सीमा संबंधित भर्ती बोर्ड के नियमानुसार होनी चाहिए।',
      ],
      documents: ['आधार कार्ड एवं पासपोर्ट साइज फोटो', 'शैक्षणिक योग्यता प्रमाण पत्र', 'निवास व जाति प्रमाण पत्र'],
      process: ['आधिकारिक पोर्टल पर OTR पंजीकरण करें।', 'फॉर्म भरकर दस्तावेज अपलोड करें।', 'आवेदन का प्रिंटआउट सुरक्षित रखें।'],
      benefitsAndFees: 'कार्यालय सहायता केंद्र पर युवाओं को निःशुल्क फॉर्म मार्गदर्शन उपलब्ध है।',
      officialUrl: 'https://www.ncs.gov.in/',
    },
    {
      id: 'pension-vibhag',
      title: 'पेंशन विभाग (सामाजिक सुरक्षा पेंशन योजना)',
      category: 'Social Welfare',
      status: 'Ongoing',
      imageUrl: '',
      summary: 'वृद्धावस्था पेंशन, विधवा पेंशन एवं दिव्यांगजन पेंशन योजनाओं के अंतर्गत पात्र नागरिकों को प्रतिमाह सीधा बैंक खाते में आर्थिक सहायता।',
      eligibility: ['60 वर्ष+ वरिष्ठ नागरिक / पात्र निराश्रित महिला एवं दिव्यांगजन।', 'वार्षिक आय शासन सीमा के अंतर्गत हो।'],
      documents: ['आधार कार्ड', 'बैंक खाता पासबुक (DBT सक्रिय)', 'आयु / आय / दिव्यांगता प्रमाण पत्र'],
      process: ['सामाजिक सुरक्षा पेंशन पोर्टल या जनसेवा केंद्र से आवेदन करें।', 'सत्यापन उपरांत प्रतिमाह पेंशन खाते में आएगी।'],
      benefitsAndFees: 'आवेदन निःशुल्क है; पात्र लाभार्थियों को प्रतिमाह आर्थिक सहायता मिलती है।',
      officialUrl: 'https://nsap.nic.in/',
    },
    {
      id: 'ayushman-bharat-pm-jay',
      title: 'आयुष्मान भारत - प्रधानमंत्री जन आरोग्य योजना (PM-JAY)',
      category: 'Health',
      status: 'Ongoing',
      imageUrl: '',
      summary: 'पात्र परिवारों को सूचीबद्ध सरकारी एवं निजी अस्पतालों में प्रतिवर्ष ₹5 लाख तक का निःशुल्क कैशलेस उपचार।',
      eligibility: ['SECC-2011 सूचीबद्ध एवं राशन कार्ड धारक परिवार।', '70 वर्ष+ सभी वरिष्ठ नागरिक (वय वंदना कार्ड)।'],
      documents: ['आधार कार्ड (मोबाइल लिंक)', 'राशन कार्ड / समग्र आईडी'],
      process: ['beneficiary.nha.gov.in पर पात्रता जांचें।', 'आधार OTP से e-KYC पूर्ण कर कार्ड डाउनलोड करें।'],
      benefitsAndFees: 'प्रति परिवार प्रति वर्ष ₹5,00,000 तक कैशलेस उपचार।',
      officialUrl: 'https://pmjay.gov.in/',
    },
    {
      id: 'aadhaar-card-enrolment',
      title: 'आधार कार्ड आवेदन (Aadhaar Enrolment & Update)',
      category: 'Other',
      status: 'Ongoing',
      imageUrl: '',
      summary: 'नया आधार नामांकन, पता सुधार, मोबाइल अपडेट और बायोमेट्रिक नवीनीकरण की संपूर्ण प्रक्रिया।',
      eligibility: ['भारत में निवास करने वाला प्रत्येक नागरिक पात्र है।'],
      documents: ['पहचान प्रमाण (POI)', 'पता प्रमाण (POA)', 'जन्मतिथि प्रमाण (DOB)'],
      process: ['myaadhaar.uidai.gov.in से अपॉइंटमेंट बुक करें।', 'केंद्र पर बायोमेट्रिक सत्यापन करवाएं।'],
      benefitsAndFees: 'नया नामांकन निःशुल्क; डेमोग्राफिक सुधार हेतु निर्धारित शुल्क ₹50 लागू।',
      officialUrl: 'https://myaadhaar.uidai.gov.in/',
    },
    {
      id: 'pan-card-application',
      title: 'पैन कार्ड आवेदन (PAN Card Application)',
      category: 'Finance',
      status: 'Ongoing',
      imageUrl: '',
      summary: 'बैंकिंग, आयकर व वित्तीय कार्यों के लिए नया पैन कार्ड आवेदन एवं Instant e-PAN सेवा।',
      eligibility: ['भारतीय नागरिक, छात्र एवं व्यवसायी आवेदन कर सकते हैं।'],
      documents: ['आधार कार्ड (मोबाइल OTP हेतु)', 'पासपोर्ट साइज फोटो व मोबाइल नंबर'],
      process: ['NSDL / Income Tax e-Filing पोर्टल पर Form 49A / Instant e-PAN चुनें।', 'आधार OTP सत्यापित करें।'],
      benefitsAndFees: 'Instant e-PAN निःशुल्क; फिजिकल कार्ड हेतु निर्धारित शुल्क लगभग ₹107।',
      officialUrl: 'https://www.incometax.gov.in/iec/foportal/',
    },
  ];
}

export function generateContactDefaults(ctx) {
  const c = ctxFields(ctx);
  const digits = String(c.phone || '').replace(/\D/g, '').slice(-10);
  return {
    officeAddress: c.officeAddress,
    phone: c.phone,
    whatsapp: c.phone,
    email: c.email,
    mapUrl: `https://maps.google.com/?q=${encodeURIComponent(c.constituency)}`,
    socialLinks: {
      facebook: 'https://facebook.com',
      instagram: 'https://instagram.com',
      twitter: 'https://x.com',
      youtube: 'https://youtube.com',
      whatsapp: digits ? `https://wa.me/91${digits}` : 'https://wa.me/',
      website: '',
    },
  };
}
