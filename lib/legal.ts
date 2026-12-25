import { siteInfo } from "./site-meta";

export type LegalSlug = "privacy" | "terms" | "cookies" | "refunds";

export interface Localized {
  en: string;
  ne: string;
}

export interface LegalSection {
  heading: Localized;
  paragraphs?: Localized[];
  bullets?: Localized[];
}

export interface LegalDoc {
  slug: LegalSlug;
  title: Localized;
  shortTitle: Localized;
  description: Localized;
  sections: LegalSection[];
}

export const legalInfo = siteInfo;

const p = (en: string, ne: string): Localized => ({ en, ne });

const heading = (en: string, ne: string): Localized => ({ en, ne });

const section = (
  enHeading: string,
  neHeading: string,
  enParagraphs: string[],
  neParagraphs: string[],
  enBullets?: string[],
  neBullets?: string[]
): LegalSection => ({
  heading: heading(enHeading, neHeading),
  paragraphs: enParagraphs.map((text, i) => p(text, neParagraphs[i] ?? "")),
  ...(enBullets && neBullets
    ? { bullets: enBullets.map((text, i) => p(text, neBullets[i] ?? "")) }
    : {}),
});

export const legalDocs: Record<LegalSlug, LegalDoc> = {
  privacy: {
    slug: "privacy",
    title: p("Privacy Policy", "गोपनीयता नीति"),
    shortTitle: p("Privacy", "गोपनीयता"),
    description: p(
      "How Naksa handles the small amount of information it needs, and the rights you have.",
      "नक्साले आवश्यक पर्ने थोरै जानकारी कसरी व्यवस्थापन गर्छ र तपाईंका अधिकार के हुन्।"
    ),
    sections: [
      section(
        "Who we are",
        "हामी को हौं",
        [
          "Naksa is a free geography game about Nepal. It is operated by Kushal Dahal, an individual based in Nepal. In this policy, “we”, “us” and “our” mean Kushal Dahal, and “Naksa” means this website and its game, map and learning content.",
          "Naksa is an independent project. It is not affiliated with, endorsed by, or operated by the Government of Nepal, the Survey Department, OCHA, GeoNames, Open Knowledge Nepal, City Population, EOX IT Services GmbH or OpenStreetMap.",
        ],
        [
          "नक्सा नेपालको भूगोल सिक्न बनाइएको निःशुल्क खेल हो। यो नेपालमा बस्ने व्यक्ति कुशल दाहालद्वारा सञ्चालित छ। यो नीतिमा “हामी” वा “हाम्रो” भन्नाले कुशल दाहाललाई जनाउँछ, र “नक्सा” भन्नाले यो वेबसाइट तथा यसको खेल, नक्सा र सिकाइ सामग्रीलाई जनाउँछ।",
          "नक्सा स्वतन्त्र परियोजना हो। यो नेपाल सरकार, नापी विभाग, OCHA, GeoNames, Open Knowledge Nepal, City Population, EOX IT Services GmbH वा OpenStreetMapसँग सम्बद्ध, अनुमोदित वा तिनीहरूद्वारा सञ्चालित होइन।",
        ]
      ),
      section(
        "What this policy covers",
        "यो नीतिको दायरा",
        [
          "This policy covers your use of Naksa and any message you send to the contact address below. It does not cover third-party websites we link to, including kushal-dahal.com.np, cloudless.eox.at and creativecommons.org. Those sites have their own privacy policies.",
        ],
        [
          "यो नीति नक्साको प्रयोग र तल दिइएको सम्पर्क ठेगानामा तपाईंले पठाउनुभएको सन्देशमा लागू हुन्छ। हामीले लिङ्क गरेका तेस्रो पक्षका वेबसाइट, जस्तै kushal-dahal.com.np, cloudless.eox.at र creativecommons.org, मा यो लागू हुँदैन। तिनका आफ्नै गोपनीयता नीति हुन्छन्।",
        ]
      ),
      section(
        "What we do not collect",
        "हामी के संकलन गर्दैनौं",
        [
          "We do not ask you to create an account. We do not collect your name, phone number, postal address, precise location, contacts, payment details or government identifiers.",
          "We do not use analytics, advertising, tracking pixels, fingerprinting, session recording, social media embeds or cross-site tracking. We do not sell or rent personal data.",
        ],
        [
          "हामी तपाईंलाई खाता खोल्न भन्दैनौं। हामी तपाईंको नाम, फोन नम्बर, हुलाक ठेगाना, सटीक स्थान, सम्पर्क, भुक्तानी विवरण वा सरकारी परिचय नम्बर संकलन गर्दैनौं।",
          "हामी एनालिटिक्स, विज्ञापन, ट्र्याकिङ पिक्सेल, फिंगरप्रिन्टिङ, सेसन रेकर्डिङ, सामाजिक सञ्जाल इम्बेड वा साइटपार ट्र्याकिङ प्रयोग गर्दैनौं। हामी व्यक्तिगत डेटा बेच्दैनौं वा भाडामा दिँदैनौं।",
        ]
      ),
      section(
        "What is stored on your device",
        "तपाईंको यन्त्रमा के राखिन्छ",
        [
          "Naksa saves a few preferences in your browser’s local storage so the site remembers them: your language (English or Nepali), whether map labels are on, whether the satellite map view is on, your game statistics and weak spots, and your privacy choice. This information stays on your device. We do not receive it, and it is not linked to your identity.",
          "You can clear it at any time using “Reset stats”, the privacy settings, or your browser’s site-data controls. Clearing it may reset your progress and language.",
        ],
        [
          "नक्साले केही प्राथमिकता तपाईंको ब्राउजरको स्थानीय भण्डारणमा राख्छ, ताकि साइटले तिनलाई सम्झिराखोस्: तपाईंको भाषा (अङ्ग्रेजी वा नेपाली), नक्साका लेबल देखाउने वा नदेखाउने, स्याटलाइट नक्सा दृश्य देखाउने वा नदेखाउने, तपाईंको खेल तथ्याङ्क र कमजोर विषय, र तपाईंको गोपनीयता छनोट। यी जानकारी तपाईंको यन्त्रमै रहन्छन्। हामीसम्म पुग्दैनन् र तपाईंको परिचयसँग जोडिँदैनन्।",
          "तपाईं “तथ्याङ्क मेटाउनुहोस्”, गोपनीयता सेटिङ वा ब्राउजरको साइट-डेटा नियन्त्रण प्रयोग गरेर यी जुनसुकै बेला मेटाउन सक्नुहुन्छ। मेटाउँदा तपाईंको प्रगति र भाषा पुनः सेट हुन सक्छ।",
        ]
      ),
      section(
        "Technical logs",
        "प्राविधिक लगहरू",
        [
          "Our hosting provider may automatically record standard technical information when a page or file is requested, such as an IP address, browser type, the page requested, the time and the result. This is used only to deliver the site, keep it secure, prevent abuse and diagnose faults. We do not use these logs to build profiles or for marketing.",
          "Logs are retained only as long as needed for those purposes and for our hosting provider’s ordinary retention period.",
        ],
        [
          "कुनै पृष्ठ वा फाइल अनुरोध गर्दा हाम्रो होस्टिङ प्रदायकले IP ठेगाना, ब्राउजरको प्रकार, अनुरोध गरिएको पृष्ठ, समय र नतिजाजस्ता सामान्य प्राविधिक जानकारी स्वतः रेकर्ड गर्न सक्छ। यी केवल साइट उपलब्ध गराउन, सुरक्षित राख्न, दुरुपयोग रोक्न र समस्या पहिचान गर्न प्रयोग गरिन्छ। हामी यी लगबाट प्रोफाइल बनाउँदैनौं वा मार्केटिङ गर्दैनौं।",
          "लगहरू ती प्रयोजनका लागि आवश्यक अवधिभर र होस्टिङ प्रदायकको सामान्य भण्डारण अवधिभर मात्र राखिन्छन्।",
        ]
      ),
      section(
        "Messages you send us",
        "तपाईंले पठाउनुभएका सन्देश",
        [
          "If you email us, we receive your email address, your name (if you give it) and the content of your message. We use it to reply, to handle privacy, copyright or legal requests, and to keep a record of the request. We do not add you to a mailing list.",
        ],
        [
          "तपाईंले हामीलाई इमेल गर्नुभयो भने हामी तपाईंको इमेल ठेगाना, नाम (दिनुभएमा) र सन्देशको विषयवस्तु प्राप्त गर्छौं। यो जवाफ दिन, गोपनीयता, प्रतिलिपि अधिकार वा कानुनी अनुरोध सम्हाल्न र अनुरोधको अभिलेख राख्न प्रयोग गरिन्छ। हामी तपाईंलाई मेलिङ सूचीमा थप्दैनौं।",
        ]
      ),
      section(
        "Why we process information",
        "हामी जानकारी किन प्रशोधन गर्छौं",
        [
          "We process the limited information described above to operate and secure Naksa, to respond to you, and to comply with the law. Where consent is required, we rely on your consent, which you can withdraw at any time. Security and service operation may rely on the legitimate uses permitted by applicable law.",
          "You do not have to give us any information to use the game.",
        ],
        [
          "माथि वर्णन गरिएको सीमित जानकारी हामी नक्सा सञ्चालन र सुरक्षित राख्न, तपाईंलाई जवाफ दिन र कानून पालना गर्न प्रशोधन गर्छौं। सहमति आवश्यक पर्ने ठाउँमा हामी तपाईंको सहमतिमा भर पर्छौं, जुन तपाईं जुनसुकै बेला फिर्ता लिन सक्नुहुन्छ। सुरक्षा र सेवा सञ्चालनका लागि लागू कानूनले अनुमति दिएका वैध प्रयोगहरूमा भर पर्न सकिन्छ।",
          "खेल प्रयोग गर्न तपाईंले हामीलाई कुनै जानकारी दिनैपर्छ भन्ने छैन।",
        ]
      ),
      section(
        "Sharing",
        "जानकारी साझा गर्ने",
        [
          "We do not sell, rent or trade personal data. We share information only with our hosting provider as a processor, when required by law or a valid legal order, or to protect the rights, safety and security of users and the site. We do not share data with advertisers or analytics companies because we do not use them.",
        ],
        [
          "हामी व्यक्तिगत डेटा बेच्दैनौं, भाडामा दिँदैनौं वा साट्दैनौं। हामी जानकारी केवल प्रशोधकका रूपमा हाम्रो होस्टिङ प्रदायकसँग, कानून वा वैध कानुनी आदेशले अनिवार्य गरेको अवस्थामा, वा प्रयोगकर्ता र साइटको अधिकार, सुरक्षा र सुरक्षितताका लागि साझा गर्छौं। हामी एनालिटिक्स वा विज्ञापन कम्पनीसँग डेटा साझा गर्दैनौं, किनकि तिनको प्रयोग नै गर्दैनौं।",
        ]
      ),
      section(
        "International transfers",
        "अन्तरदेशीय स्थानान्तरण",
        [
          "Our hosting provider may process technical logs on servers outside Nepal. Where information is transferred across borders, we take reasonable steps to ensure it receives an appropriate level of protection and is used only for the purposes described here.",
        ],
        [
          "हाम्रो होस्टिङ प्रदायकले नेपालबाहिरका सर्भरमा प्राविधिक लग प्रशोधन गर्न सक्छ। जानकारी सीमापार स्थानान्तरण हुँदा त्यसले उपयुक्त स्तरको संरक्षण पाओस् र यहाँ वर्णन गरिएका प्रयोजनमा मात्र प्रयोग होस् भन्ने सुनिश्चित गर्न हामी उचित कदम चाल्छौं।",
        ]
      ),
      section(
        "How long we keep information",
        "हामी जानकारी कति समय राख्छौं",
        [
          "Preferences and game statistics remain in your browser until you clear them. Technical logs are kept for the hosting provider’s short retention period. Emails are kept for as long as needed to deal with the request and any legal obligation, then deleted or anonymised.",
        ],
        [
          "प्राथमिकता र खेल तथ्याङ्क तपाईंले मेटाउनुभएसम्म तपाईंको ब्राउजरमै रहन्छन्। प्राविधिक लग होस्टिङ प्रदायकको छोटो भण्डारण अवधिभर राखिन्छन्। इमेल अनुरोध सम्हाल्न र कानुनी दायित्व पूरा गर्न आवश्यक अवधिभर राखिन्छ, त्यसपछि मेटाइन्छ वा अज्ञात बनाइन्छ।",
        ]
      ),
      section(
        "Security",
        "सुरक्षा",
        [
          "Naksa is served over HTTPS. Because we collect almost nothing, there is very little to protect. No method of transmission or storage is completely secure, and we cannot guarantee absolute security.",
        ],
        [
          "नक्सा HTTPS मार्फत उपलब्ध गराइन्छ। हामी धेरै थोरै जानकारी मात्र लिने भएकाले सुरक्षित राख्नुपर्ने कुरा निकै कम छ। सञ्चार वा भण्डारणको कुनै पनि विधि पूर्ण रूपमा सुरक्षित हुँदैन, र हामी पूर्ण सुरक्षाको ग्यारेन्टी दिन सक्दैनौं।",
        ]
      ),
      section(
        "Children",
        "बालबालिका",
        [
          "Naksa is an educational game suitable for learners of all ages. If you are under 18, please use it with a parent or guardian. We do not knowingly collect personal data from children. If you believe a child has sent us personal data by email, contact us and we will delete it.",
        ],
        [
          "नक्सा सबै उमेरका सिकारुका लागि उपयुक्त शैक्षिक खेल हो। तपाईंको उमेर १८ वर्षभन्दा कम भए अभिभावक वा संरक्षकसँगै प्रयोग गर्नुहोस्। हामी बालबालिकाबाट व्यक्तिगत डेटा जानाजान संकलन गर्दैनौं। कुनै बालबालिकाले इमेलमार्फत व्यक्तिगत डेटा पठाएको जानकारी भएमा हामीलाई सम्पर्क गर्नुहोस्, हामी त्यो मेटाउनेछौं।",
        ]
      ),
      section(
        "Your rights",
        "तपाईंका अधिकार",
        [
          "Subject to applicable law, you may ask to access, correct or delete personal data we hold about you, withdraw consent, or object to certain processing. Most of the data Naksa uses is in your own browser, so you can exercise access and deletion directly there.",
          "To make a request about logs or emails, write to dahalkushal2212@gmail.com with the subject “Privacy request”. We may need to verify your identity. We aim to respond within 30 days. If you are not satisfied, you may complain to a competent data protection authority.",
        ],
        [
          "लागू कानूनको अधीनमा रही तपाईंले हामीले राखेको आफ्नो व्यक्तिगत डेटा हेर्न, सच्याउन वा मेटाउन, सहमति फिर्ता लिन, वा केही प्रशोधनमा आपत्ति जनाउन सक्नुहुन्छ। नक्साले प्रयोग गर्ने अधिकांश डेटा तपाईंको ब्राउजरमै हुन्छ, त्यसैले तपाईं त्यहीँबाट हेर्न र मेटाउन सक्नुहुन्छ।",
          "लग वा इमेलसम्बन्धी अनुरोधका लागि “Privacy request” विषय राखेर dahalkushal2212@gmail.com मा लेख्नुहोस्। हामीले तपाईंको परिचय प्रमाणित गर्न आवश्यक हुन सक्छ। हामी ३० दिनभित्र जवाफ दिने लक्ष्य राख्छौं। सन्तुष्ट हुनुभएन भने तपाईं सम्बन्धित डेटा संरक्षण निकायमा गुनासो गर्न सक्नुहुन्छ।",
        ]
      ),
      section(
        "If you access Naksa from India",
        "भारतबाट नक्सा प्रयोग गर्नुहुन्छ भने",
        [
          "The Digital Personal Data Protection Act, 2023 may apply. We aim to meet its principles: lawful purpose, minimisation, accuracy, storage limitation, security and accountability. We do not process personal data for advertising or tracking. You can exercise the rights above through the contact address.",
        ],
        [
          "डिजिटल व्यक्तिगत डेटा संरक्षण ऐन, २०२३ लागू हुन सक्छ। हामी यसका सिद्धान्तहरू — वैध प्रयोजन, न्यूनतम संकलन, शुद्धता, सीमित भण्डारण, सुरक्षा र जवाफदेही — पालना गर्न लक्ष्य राख्छौं। हामी विज्ञापन वा ट्र्याकिङका लागि व्यक्तिगत डेटा प्रशोधन गर्दैनौं। माथिका अधिकार तपाईं सम्पर्क ठेगानामार्फत प्रयोग गर्न सक्नुहुन्छ।",
        ]
      ),
      section(
        "Do Not Track",
        "डु नट ट्र्याक",
        [
          "Because Naksa does not track you across sites, Do Not Track and Global Privacy Control signals are effectively honoured by default.",
        ],
        [
          "नक्साले तपाईंलाई साइटपार ट्र्याक गर्दैन, त्यसैले डु नट ट्र्याक र ग्लोबल प्राइभेसी कन्ट्रोल सङ्केतहरू स्वतः सम्मान गरिएको मानिन्छ।",
        ]
      ),
      section(
        "Changes to this policy",
        "यो नीतिमा परिवर्तन",
        [
          "We may update this policy if the site changes or the law requires it. The “last updated” date will change, and material changes will be highlighted on the site. Continued use after an update means you accept the revised policy.",
        ],
        [
          "साइटमा परिवर्तन भएमा वा कानूनले आवश्यक गरेमा हामी यो नीति अद्यावधिक गर्न सक्छौं। “अन्तिम अद्यावधिक” मिति परिवर्तन हुनेछ, र महत्वपूर्ण परिवर्तन साइटमा स्पष्ट रूपमा देखाइनेछ। अद्यावधिकपछि साइट प्रयोग जारी राख्नुभयो भने तपाईं परिमार्जित नीति स्वीकार गरेको मानिन्छ।",
        ]
      ),
      section(
        "Contact and grievances",
        "सम्पर्क र गुनासो",
        [
          "Privacy questions, requests and grievances: Kushal Dahal, dahalkushal2212@gmail.com. Please include “Privacy” in the subject line. We are based in Nepal.",
        ],
        [
          "गोपनीयतासम्बन्धी प्रश्न, अनुरोध र गुनासो: कुशल दाहाल, dahalkushal2212@gmail.com। कृपया विषयमा “Privacy” लेख्नुहोस्। हामी नेपालमा आधारित छौं।",
        ]
      ),
    ],
  },

  terms: {
    slug: "terms",
    title: p("Terms of Use", "प्रयोगका सर्तहरू"),
    shortTitle: p("Terms", "सर्तहरू"),
    description: p(
      "The rules for using Naksa, the licence for its content, and the limits of a free study map.",
      "नक्सा प्रयोगका नियम, यसको सामग्रीको अनुमति र निःशुल्क अध्ययन नक्साको सीमा।"
    ),
    sections: [
      section(
        "Acceptance",
        "स्वीकृति",
        [
          "By using Naksa, you agree to these terms and to our Privacy Policy and Cookie and Storage Policy. If you do not agree, please do not use the site.",
        ],
        [
          "नक्सा प्रयोग गरेर तपाईं यी सर्तहरू तथा हाम्रो गोपनीयता नीति र कुकी र भण्डारण नीतिमा सहमत हुनुहुन्छ। सहमत हुनुहुन्न भने कृपया साइट प्रयोग नगर्नुहोस्।",
        ]
      ),
      section(
        "The service",
        "सेवा",
        [
          "Naksa is a free, bilingual geography game and study map. It is provided for personal learning and classroom use. No account or payment is required.",
        ],
        [
          "नक्सा निःशुल्क, द्विभाषिक भूगोल खेल र अध्ययन नक्सा हो। यो व्यक्तिगत सिकाइ र कक्षाकोठामा प्रयोगका लागि उपलब्ध छ। खाता वा भुक्तानी आवश्यक छैन।",
        ]
      ),
      section(
        "Licence to use Naksa",
        "नक्सा प्रयोग गर्ने अनुमति",
        [
          "You may view, play and share links to Naksa for personal, educational and non-commercial purposes. You may print or save a reasonable number of pages for your own study.",
        ],
        [
          "तपाईं व्यक्तिगत, शैक्षिक र गैर-व्यावसायिक प्रयोजनका लागि नक्सा हेर्न, खेल्न र यसको लिङ्क साझा गर्न सक्नुहुन्छ। आफ्नो अध्ययनका लागि उचित संख्यामा पृष्ठ प्रिन्ट वा सुरक्षित गर्न सक्नुहुन्छ।",
        ],
        [
          "You may not copy, scrape, bulk-download or resell the map data, code, text or artwork.",
          "You may not frame or mirror the site, or remove attribution notices.",
          "You may not use Naksa to build a competing dataset or product.",
          "You may not interfere with the security or availability of the site, or use automated tools in a way that burdens the service.",
        ],
        [
          "तपाईं नक्साको डेटा, कोड, पाठ वा कलाकृति प्रतिलिपि, स्क्र्याप, ठूलो मात्रामा डाउनलोड वा पुनः बिक्री गर्न सक्नुहुन्न।",
          "तपाईं साइटलाई फ्रेम वा मिरर गर्न, वा श्रेय सूचना हटाउन सक्नुहुन्न।",
          "तपाईं नक्सा प्रयोग गरेर प्रतिस्पर्धी डेटासेट वा उत्पादन बनाउन सक्नुहुन्न।",
          "तपाईं साइटको सुरक्षा वा उपलब्धतामा बाधा पुर्‍याउन, वा सेवामा भार पार्ने गरी स्वचालित उपकरण प्रयोग गर्न सक्नुहुन्न।",
        ]
      ),
      section(
        "Intellectual property",
        "बौद्धिक सम्पत्ति",
        [
          "The Naksa name, site design, original text, artwork and code are © Kushal Dahal 2026, unless stated otherwise. All rights reserved. You may not use the Naksa name or logo in a way that suggests endorsement without written permission.",
        ],
        [
          "अन्यथा उल्लेख नभएसम्म नक्साको नाम, साइटको डिजाइन, मौलिक पाठ, कलाकृति र कोड © कुशल दाहाल २०२६ हुन्। सर्वाधिकार सुरक्षित। लिखित अनुमति बिना नक्साको नाम वा लोगोलाई अनुमोदन झल्काउने गरी प्रयोग गर्न सक्नुहुन्न।",
        ]
      ),
      section(
        "Third-party data and attribution",
        "तेस्रो पक्षको डेटा र श्रेय",
        [
          "Map boundaries: OCHA / HDX, derived from the Survey Department of Nepal, CC BY 3.0 IGO. Local level boundaries: Open Knowledge Nepal Local Boundaries, CC BY 4.0. Local level names: Thomas Brinkhoff, City Population, CC BY 4.0. Place coordinates: GeoNames, CC BY 4.0. Rivers and highways: © OpenStreetMap contributors, ODbL 1.0. Optional satellite imagery: EOxCloudless 2025 by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2025), CC BY-NC-SA 4.0 (https://creativecommons.org/licenses/by-nc-sa/4.0/), cropped and resampled for the map. Source: https://cloudless.eox.at. These datasets and the satellite basemap remain subject to their own licences and attribution requirements.",
          "Nothing in these terms restricts rights you have under those licences.",
        ],
        [
          "नक्साका सीमारेखा: OCHA / HDX, नेपाल नापी विभागमा आधारित, CC BY 3.0 IGO। स्थानीय तहका सीमारेखा: Open Knowledge Nepal Local Boundaries, CC BY 4.0। स्थानीय तहका नाम: Thomas Brinkhoff, City Population, CC BY 4.0। ठाउँका निर्देशाङ्क: GeoNames, CC BY 4.0। नदी र राजमार्ग: © OpenStreetMap contributors, ODbL 1.0। वैकल्पिक उपग्रह तस्बिर: EOxCloudless 2025, EOX IT Services GmbH (परिमार्जित Copernicus Sentinel डेटा 2025), CC BY-NC-SA 4.0 (https://creativecommons.org/licenses/by-nc-sa/4.0/), नक्साका लागि काटिएको र आकार बदलेको। स्रोत: https://cloudless.eox.at। यी संग्रहहरू र उपग्रह नक्सा तिनका आफ्नै अनुमतिपत्र र श्रेय आवश्यकताअधीन रहन्छन्।",
          "यी सर्तहरूले ती अनुमतिपत्रअन्तर्गत तपाईंलाई प्राप्त अधिकारहरूमा कुनै बन्देज लगाउँदैन।",
        ]
      ),
      section(
        "Acceptable use",
        "स्वीकार्य प्रयोग",
        [
          "Do not use Naksa unlawfully, to harass or harm others, to misrepresent the map as an official or navigational source, or in a way that damages the site or other users’ access.",
        ],
        [
          "नक्सालाई गैरकानुनी रूपमा, अरूलाई दुःख वा हानि पुर्‍याउन, नक्सालाई आधिकारिक वा मार्गनिर्देशन स्रोतका रूपमा झुटो प्रस्तुत गर्न, वा साइट वा अरू प्रयोगकर्ताको पहुँचलाई हानि पुर्‍याउने गरी प्रयोग नगर्नुहोस्।",
        ]
      ),
      section(
        "Accuracy and no professional advice",
        "शुद्धता र व्यावसायिक सल्लाहको अभाव",
        [
          "Naksa is a study aid, not an official map. Boundaries, names, alignments, headquarters and capitals are simplified or generalised and may contain errors or lag behind changes on the ground. The far north-west is drawn as published in the source dataset.",
          "Do not use Naksa for navigation, emergency response, land disputes, legal or administrative decisions, or boundary determination. Always check an official source.",
        ],
        [
          "नक्सा अध्ययन सहायक हो, आधिकारिक नक्सा होइन। सीमारेखा, नाम, मार्ग, सदरमुकाम र राजधानी सरल वा सामान्यीकृत गरिएका छन् र तिनमा त्रुटि हुन वा जमिनमा भएका परिवर्तनभन्दा पछि परेको हुन सक्छ। उत्तर-पश्चिमी भाग स्रोत संग्रहमा प्रकाशितअनुसार देखाइएको छ।",
          "नक्सालाई मार्गनिर्देशन, आपत्कालीन प्रतिक्रिया, जग्गा विवाद, कानुनी वा प्रशासनिक निर्णय, वा सीमा निर्धारणका लागि प्रयोग नगर्नुहोस्। सधैं आधिकारिक स्रोत जाँच्नुहोस्।",
        ]
      ),
      section(
        "Availability and changes",
        "उपलब्धता र परिवर्तन",
        [
          "We aim to keep Naksa available, but it is provided free and without a service-level commitment. We may change, suspend or withdraw features, or the whole site, at any time. We do not guarantee uninterrupted or error-free operation.",
        ],
        [
          "हामी नक्सा उपलब्ध राख्न प्रयास गर्छौं, तर यो निःशुल्क र सेवा-स्तर प्रतिबद्धताबिना उपलब्ध छ। हामी जुनसुकै बेला सुविधा वा सम्पूर्ण साइट परिवर्तन, स्थगित वा हटाउन सक्छौं। हामी निरन्तर वा त्रुटिरहित सञ्चालनको ग्यारेन्टी दिँदैनौं।",
        ]
      ),
      section(
        "No warranty",
        "वारेन्टी छैन",
        [
          "To the fullest extent permitted by law, Naksa is provided “as is” and “as available”, without warranties of any kind, express or implied, including accuracy, fitness for a particular purpose, non-infringement and availability.",
        ],
        [
          "कानूनले अनुमति दिएसम्म, नक्सा “जस्तो छ त्यस्तै” र “जति उपलब्ध छ त्यति” आधारमा उपलब्ध छ, र शुद्धता, विशेष प्रयोजनका लागि उपयुक्तता, अधिकार उल्लङ्घन नगर्ने र उपलब्धतासहित कुनै पनि प्रकारको स्पष्ट वा निहित वारेन्टी दिइँदैन।",
        ]
      ),
      section(
        "Limitation of liability",
        "दायित्वको सीमा",
        [
          "To the fullest extent permitted by Nepali law, Kushal Dahal is not liable for indirect, incidental, special or consequential loss, or for loss of data, profits or opportunity, arising from use of or inability to use Naksa. Because Naksa is free, our total aggregate liability is limited to NPR 0.",
          "Nothing here excludes liability that cannot lawfully be excluded, including fraud or death or personal injury caused by negligence.",
        ],
        [
          "नेपाली कानूनले अनुमति दिएसम्म, नक्सा प्रयोग वा प्रयोग गर्न नसक्दा हुने अप्रत्यक्ष, आकस्मिक, विशेष वा परिणामी हानि, वा डेटा, नाफा वा अवसरको हानिका लागि कुशल दाहाल जिम्मेवार हुनेछैनन्। नक्सा निःशुल्क भएकाले हाम्रो कुल दायित्व नेरु ० मा सीमित छ।",
          "यहाँ कानूनी रूपमा बहिष्कार गर्न नमिल्ने दायित्व, जस्तै ठगी वा लापरवाहीबाट हुने मृत्यु वा शारीरिक चोट, समावेश हुँदैन।",
        ]
      ),
      section(
        "External links",
        "बाह्य लिङ्क",
        [
          "Naksa links to external sites such as kushal-dahal.com.np, cloudless.eox.at and creativecommons.org. We do not control them and are not responsible for their content, policies or availability.",
        ],
        [
          "नक्सामा kushal-dahal.com.np, cloudless.eox.at र creativecommons.org जस्ता बाह्य साइटको लिङ्क छ। तिनलाई हामी नियन्त्रण गर्दैनौं र तिनको सामग्री, नीति वा उपलब्धताका लागि जिम्मेवार छैनौं।",
        ]
      ),
      section(
        "Privacy",
        "गोपनीयता",
        [
          "Our Privacy Policy and Cookie and Storage Policy explain how the site handles information. They form part of these terms.",
        ],
        [
          "हाम्रो गोपनीयता नीति र कुकी र भण्डारण नीतिले साइटले जानकारी कसरी व्यवस्थापन गर्छ भन्ने बताउँछन्। ती यी सर्तहरूको अंग हुन्।",
        ]
      ),
      section(
        "Age",
        "उमेर",
        [
          "If you are under 18, use Naksa with the involvement of a parent or guardian. By using the site, you confirm that you have the capacity to agree to these terms or that a guardian agrees on your behalf.",
        ],
        [
          "तपाईंको उमेर १८ वर्षभन्दा कम भए अभिभावक वा संरक्षकको संलग्नतामा नक्सा प्रयोग गर्नुहोस्। साइट प्रयोग गरेर तपाईं यी सर्तहरूमा सहमत हुन सक्ने क्षमता आफूसँग छ वा तपाईंको तर्फबाट संरक्षक सहमत छ भनी पुष्टि गर्नुहुन्छ।",
        ]
      ),
      section(
        "Governing law and disputes",
        "लागू कानून र विवाद",
        [
          "These terms are governed by the laws of Nepal. Disputes will be subject to the courts of Nepal. Before going to court, please contact us so we can try to resolve the matter informally.",
        ],
        [
          "यी सर्तहरू नेपालको कानूनद्वारा नियन्त्रित छन्। विवाद नेपालका अदालतको क्षेत्राधिकारमा रहनेछ। अदालत जानुअघि कृपया हामीलाई सम्पर्क गर्नुहोस्, ताकि हामी अनौपचारिक रूपमा समाधान खोज्न सकौं।",
        ]
      ),
      section(
        "General",
        "सामान्य",
        [
          "If a provision is found unenforceable, the rest remains in force. A failure to enforce a provision is not a waiver. These terms, together with the policies they reference, are the entire agreement between you and us about the site.",
        ],
        [
          "कुनै प्रावधान लागू गर्न नसकिने ठहरिएमा बाँकी प्रावधान कार्यान्वयनमा रहन्छन्। कुनै प्रावधान लागू नगर्नु त्यसको त्याग मानिँदैन। यी सर्तहरू र तिनले सन्दर्भ गरेका नीतिहरू साइटबारे तपाईं र हामीबीचको सम्पूर्ण समझदारी हुन्।",
        ]
      ),
      section(
        "Changes to these terms",
        "यी सर्तमा परिवर्तन",
        [
          "We may update these terms. The “last updated” date will change. Continued use after the update means you accept the revised terms.",
        ],
        [
          "हामी यी सर्तहरू अद्यावधिक गर्न सक्छौं। “अन्तिम अद्यावधिक” मिति परिवर्तन हुनेछ। अद्यावधिकपछि प्रयोग जारी राख्नुभयो भने तपाईं परिमार्जित सर्त स्वीकार गरेको मानिन्छ।",
        ]
      ),
      section(
        "Contact",
        "सम्पर्क",
        [
          "Questions about these terms: Kushal Dahal, dahalkushal2212@gmail.com. Please include “Terms” in the subject line.",
        ],
        [
          "यी सर्तसम्बन्धी प्रश्न: कुशल दाहाल, dahalkushal2212@gmail.com। कृपया विषयमा “Terms” लेख्नुहोस्।",
        ]
      ),
    ],
  },

  cookies: {
    slug: "cookies",
    title: p("Cookie and Storage Policy", "कुकी र भण्डारण नीति"),
    shortTitle: p("Cookies", "कुकी"),
    description: p(
      "Naksa sets no cookies. Here is exactly what it stores in your browser, and how to clear it.",
      "नक्साले कुनै कुकी सेट गर्दैन। यसले तपाईंको ब्राउजरमा के राख्छ र कसरी मेटाउने, यहाँ स्पष्ट छ।"
    ),
    sections: [
      section(
        "The short version",
        "छोटो रूपमा",
        [
          "Naksa sets no cookies. It uses a small amount of local storage in your browser so the game remembers your language and progress. There are no analytics, advertising or tracking cookies.",
        ],
        [
          "नक्साले कुनै कुकी सेट गर्दैन। खेलले तपाईंको भाषा र प्रगति सम्झिराख्न तपाईंको ब्राउजरमा थोरै स्थानीय भण्डारण प्रयोग गर्छ। एनालिटिक्स, विज्ञापन वा ट्र्याकिङ कुकी छैनन्।",
        ]
      ),
      section(
        "Cookies and local storage",
        "कुकी र स्थानीय भण्डारण",
        [
          "Cookies are small files a site can place in your browser. Local storage is a similar browser feature that stores key-value data. Naksa uses local storage, not cookies.",
        ],
        [
          "कुकी भनेको साइटले तपाईंको ब्राउजरमा राख्न सक्ने सानो फाइल हो। स्थानीय भण्डारण त्यस्तै ब्राउजर सुविधा हो, जसले कुञ्जी-मान डेटा राख्छ। नक्साले कुकी नभई स्थानीय भण्डारण प्रयोग गर्छ।",
        ]
      ),
      section(
        "Cookies set by Naksa",
        "नक्साले सेट गर्ने कुकी",
        ["None."],
        ["कुनै छैन।"]
      ),
      section(
        "Local storage we use",
        "हामीले प्रयोग गर्ने स्थानीय भण्डारण",
        [
          "These values are not sent to our server and cannot be read by other websites. They stay in your browser until you clear them.",
        ],
        [
          "यी मान हाम्रो सर्भरमा पठाइँदैनन् र अरू वेबसाइटले पढ्न सक्दैनन्। तपाईंले मेटाउनुभएसम्म ती तपाईंको ब्राउजरमै रहन्छन्।",
        ],
        [
          "naksa-prefs — your language (English or Nepali), whether map labels are shown and whether the satellite view is on. Functional; set when you change a preference.",
          "naksa-stats — your local game record, accuracy and weak spots. Functional; set when you play.",
          "naksa-consent — your privacy choice and the policy version you saw. Necessary to remember your choice.",
        ],
        [
          "naksa-prefs — तपाईंको भाषा (अङ्ग्रेजी वा नेपाली), नक्साका लेबल देखाउने वा नदेखाउने र स्याटलाइट दृश्य खुला वा बन्द। कार्यात्मक; प्राथमिकता बदल्दा सेट हुन्छ।",
          "naksa-stats — तपाईंको स्थानीय खेल रेकर्ड, शुद्धता र कमजोर विषय। कार्यात्मक; खेल्दा सेट हुन्छ।",
          "naksa-consent — तपाईंको गोपनीयता छनोट र देख्नुभएको नीतिको संस्करण। छनोट सम्झिराख्न आवश्यक।",
        ]
      ),
      section(
        "Analytics and advertising",
        "एनालिटिक्स र विज्ञापन",
        [
          "None. We do not use Google Analytics, Plausible, PostHog, advertising pixels, social plugins or any similar service.",
        ],
        [
          "कुनै छैन। हामी Google Analytics, Plausible, PostHog, विज्ञापन पिक्सेल, सामाजिक प्लगइन वा त्यस्तै कुनै सेवा प्रयोग गर्दैनौं।",
        ]
      ),
      section(
        "Third-party embeds and links",
        "तेस्रो पक्षका इम्बेड र लिङ्क",
        [
          "Naksa does not embed third-party cookies or trackers. The optional satellite view uses an image hosted on Naksa’s own site, so switching it on does not contact an external imagery provider. Links to external sites (for example kushal-dahal.com.np, cloudless.eox.at and creativecommons.org) are ordinary links; those sites may set their own cookies after you click them.",
        ],
        [
          "नक्साले तेस्रो पक्षका कुकी वा ट्र्याकर इम्बेड गर्दैन। वैकल्पिक स्याटलाइट दृश्य नक्साकै साइटमा राखिएको तस्बिर प्रयोग गर्छ, त्यसैले यो खोल्दा बाह्य तस्बिर प्रदायकसँग सम्पर्क हुँदैन। बाह्य साइट (जस्तै kushal-dahal.com.np, cloudless.eox.at र creativecommons.org) का लिङ्क सामान्य लिङ्क हुन्; ती साइटले तपाईंले क्लिक गरेपछि आफ्नै कुकी सेट गर्न सक्छन्।",
        ]
      ),
      section(
        "How to manage or clear storage",
        "भण्डारण कसरी व्यवस्थापन वा मेटाउने",
        [
          "You can clear local storage in your browser settings. In Naksa, “Reset stats” clears game statistics and the privacy settings button lets you review your choice. Clearing storage resets your language, progress and consent choice. Blocking storage may stop some preferences from being remembered, but the game should still work.",
        ],
        [
          "तपाईं ब्राउजर सेटिङमा स्थानीय भण्डारण मेटाउन सक्नुहुन्छ। नक्सामा “तथ्याङ्क मेटाउनुहोस्” ले खेल तथ्याङ्क मेटाउँछ र गोपनीयता सेटिङ बटनले तपाईंको छनोट हेर्न दिन्छ। भण्डारण मेटाउँदा भाषा, प्रगति र सहमति छनोट पुनः सेट हुन्छ। भण्डारण रोक्दा केही प्राथमिकता सम्झिन नसकिने हुन सक्छ, तर खेल चल्नुपर्नेछ।",
        ]
      ),
      section(
        "Do Not Track and Global Privacy Control",
        "डु नट ट्र्याक र ग्लोबल प्राइभेसी कन्ट्रोल",
        [
          "We do not track you, so Do Not Track and Global Privacy Control require no extra action.",
        ],
        [
          "हामी तपाईंलाई ट्र्याक गर्दैनौं, त्यसैले डु नट ट्र्याक र ग्लोबल प्राइभेसी कन्ट्रोलका लागि थप कुनै कदम चाहिँदैन।",
        ]
      ),
      section(
        "Changes and contact",
        "परिवर्तन र सम्पर्क",
        [
          "We may update this policy if our storage practices change. The “last updated” date will change. Questions: Kushal Dahal, dahalkushal2212@gmail.com, with “Cookies” in the subject line.",
        ],
        [
          "हाम्रो भण्डारण अभ्यास परिवर्तन भएमा यो नीति अद्यावधिक गर्न सक्छौं। “अन्तिम अद्यावधिक” मिति परिवर्तन हुनेछ। प्रश्न: कुशल दाहाल, dahalkushal2212@gmail.com, विषयमा “Cookies” लेख्नुहोस्।",
        ]
      ),
    ],
  },

  refunds: {
    slug: "refunds",
    title: p("Refund Policy", "फिर्ता नीति"),
    shortTitle: p("Refunds", "फिर्ता"),
    description: p(
      "Naksa is free. There are no payments, accounts or subscriptions, so no refunds arise.",
      "नक्सा निःशुल्क छ। भुक्तानी, खाता वा सदस्यता छैन, त्यसैले फिर्ता हुने कुरा छैन।"
    ),
    sections: [
      section(
        "Naksa is free",
        "नक्सा निःशुल्क छ",
        [
          "Naksa is free to use. There is nothing to buy, no account, no subscription, no advertising and no donation button. We do not collect payment details.",
        ],
        [
          "नक्सा निःशुल्क प्रयोग गर्न सकिन्छ। किन्नु पर्ने केही छैन, खाता छैन, सदस्यता छैन, विज्ञापन छैन र चन्दा बटन छैन। हामी भुक्तानी विवरण संकलन गर्दैनौं।",
        ]
      ),
      section(
        "No refunds arise",
        "फिर्ता हुने रकम छैन",
        [
          "Because no payment is taken, no refund can arise. This policy exists so the position is clear.",
        ],
        [
          "कुनै भुक्तानी लिइँदैन, त्यसैले फिर्ता हुने रकम हुँदैन। स्थिति स्पष्ट होस् भनेर यो नीति राखिएको हो।",
        ]
      ),
      section(
        "Future paid features",
        "भविष्यका सशुल्क सुविधा",
        [
          "If paid features are introduced later, we will publish prices, billing terms and a refund policy before they go live. This policy will be updated and will not apply retroactively.",
        ],
        [
          "भविष्यमा सशुल्क सुविधा थपिएमा तिनी सुरु हुनुअघि मूल्य, बिलिङ सर्त र फिर्ता नीति प्रकाशित गर्नेछौं। यो नीति अद्यावधिक हुनेछ र पछि लागू हुने गरी अघिल्लो अवधिमा लागू हुँदैन।",
        ]
      ),
      section(
        "Beware of payment requests",
        "भुक्तानी मागप्रति सतर्क रहनुहोस्",
        [
          "We will never ask you to pay to unlock Naksa, to recover an account, or to avoid suspension. If you receive such a message, it is not from us. Please report it to dahalkushal2212@gmail.com.",
        ],
        [
          "नक्सा अनलक गर्न, खाता पुनः प्राप्त गर्न वा निलम्बनबाट बच्न हामी कहिल्यै भुक्तानी माग्नेछैनौं। त्यस्तो सन्देश प्राप्त भएमा त्यो हामीबाट आएको होइन। कृपया dahalkushal2212@gmail.com मा जानकारी दिनुहोस्।",
        ]
      ),
      section(
        "Statutory rights",
        "कानूनी अधिकार",
        [
          "Nothing in this policy limits rights you have under applicable consumer law.",
        ],
        [
          "यो नीतिले लागू उपभोक्ता कानूनअन्तर्गत तपाईंलाई प्राप्त अधिकारहरूमा कुनै बन्देज लगाउँदैन।",
        ]
      ),
      section(
        "Contact",
        "सम्पर्क",
        [
          "Questions about this policy: Kushal Dahal, dahalkushal2212@gmail.com, with “Refunds” in the subject line.",
        ],
        [
          "यो नीतिसम्बन्धी प्रश्न: कुशल दाहाल, dahalkushal2212@gmail.com, विषयमा “Refunds” लेख्नुहोस्।",
        ]
      ),
    ],
  },
};

export const legalOrder: LegalSlug[] = ["privacy", "terms", "cookies", "refunds"];

export const consentVersion = legalInfo.version;
