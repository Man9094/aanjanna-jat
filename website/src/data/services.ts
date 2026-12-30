export interface Service {
  id: number;
  title: string;
  titleHi: string;
  titleGu: string;
  description: string;
  descriptionHi: string;
  descriptionGu: string;
  icon: string;
  details: string[];
  detailsHi: string[];
  detailsGu: string[];
  slug: string;
}

export const services: Service[] = [
  {
    id: 1,
    title: "Education & Youth Guidance",
    titleHi: "शिक्षा एवं युवा मार्गदर्शन",
    titleGu: "શિક્ષણ અને યુવા માર્ગદર્શન",
    description:
      "Supporting students with study resources, competitive exam mentoring, digital literacy, and academic career counseling.",
    descriptionHi:
      "समाज के विद्यार्थियों के लिए अध्ययन सामग्री, प्रतियोगी परीक्षा मार्गदर्शन, डिजिटल साक्षरता एवं शैक्षणिक परामर्श सहायता।",
    descriptionGu:
      "સમાજના વિદ્યાર્થીઓ માટે શૈક્ષણિક સામગ્રી, સ્પર્ધાત્મક પરીક્ષા માર્ગદર્શન, ડિજિટલ સાક્ષરતા અને કારકિર્દી કાઉન્સેલિંગ સહાય.",
    icon: "graduation-cap",
    details: [
      "Mentoring for competitive examinations (IAS, RAS, SSC, Banking)",
      "Book and study material guidance",
      "Career counseling and academic orientation sessions",
      "Computer and digital literacy workshops",
    ],
    detailsHi: [
      "प्रतियोगी परीक्षाओं (IAS, RAS, SSC, Banking) हेतु मार्गदर्शन",
      "पुस्तकों एवं अध्ययन सामग्री का मार्गदर्शन",
      "कैरियर परामर्श एवं शैक्षणिक मार्गदर्शन सत्र",
      "कंप्यूटर एवं डिजिटल साक्षरता कार्यशालाएं",
    ],
    detailsGu: [
      "સ્પર્ધાત્મક પરીક્ષાઓ માટે માર્ગદર્શન",
      "પુસ્તકો અને શૈક્ષણિક સામગ્રી માર્ગદર્શન",
      "કારકિર્દી કાઉન્સેલિંગ અને માર્ગદર્શન સત્રો",
      "કોમ્પ્યુટર અને ડિજિટલ સાક્ષરતા કાર્યક્રમ",
    ],
    slug: "education-guidance",
  },
  {
    id: 2,
    title: "Medical Camps & Healthcare",
    titleHi: "चिकित्सा शिविर एवं स्वास्थ्य सेवा",
    titleGu: "તબીબી શિબિર અને આરોગ્ય સેવા",
    description:
      "Organizing rural medical check-up camps, eye care initiatives, and preventive health awareness programs.",
    descriptionHi:
      "ग्रामीण क्षेत्रों में स्वास्थ्य परीक्षण शिविर, नेत्र चिकित्सा, एवं स्वास्थ्य जागरूकता कार्यक्रमों का आयोजन।",
    descriptionGu:
      "ગ્રામીણ વિસ્તારોમાં આરોગ્ય તપાસ શિબિરો, નેત્ર ચિકિત્સા અને આરોગ્ય જાગૃતિ કાર્યક્રમોનું આયોજન.",
    icon: "stethoscope",
    details: [
      "Health check-up camps in rural areas",
      "Eye care and cataract awareness initiatives",
      "Dental check-up and consultation drives",
      "Health and nutrition awareness programs",
    ],
    detailsHi: [
      "ग्रामीण क्षेत्रों में स्वास्थ्य परीक्षण शिविर",
      "नेत्र चिकित्सा एवं जागरूकता शिविर",
      "दंत चिकित्सा एवं स्वास्थ्य परामर्श शिविर",
      "स्वास्थ्य एवं पोषण जागरूकता कार्यक्रम",
    ],
    detailsGu: [
      "ગ્રામીણ વિસ્તારોમાં આરોગ્ય તપાસ શિબિરો",
      "નેત્ર ચિકિત્સા અને જાગૃતિ શિબિરો",
      "દંત ચિકિત્સા શિબિરો",
      "આરોગ્ય અને પોષણ જાગૃતિ કાર્યક્રમ",
    ],
    slug: "medical-camps-healthcare",
  },
  {
    id: 3,
    title: "Employment & Career Cell",
    titleHi: "रोजगार एवं करियर मार्गदर्शन",
    titleGu: "રોજગાર અને કારકિર્દી માર્ગદર્શન",
    description:
      "Connecting community youth with skill development workshops, vocational preparation, and entrepreneurship mentoring.",
    descriptionHi:
      "युवाओं के लिए रोजगार अवसर, कौशल विकास कार्यशालाएं, प्रतियोगी परीक्षाओं की तैयारी एवं व्यापार प्रोत्साहन।",
    descriptionGu:
      "યુવાનો માટે રોજગારની તકો, કૌશલ્ય વિકાસ વર્કશોપ, સ્પર્ધાત્મક પરીક્ષાઓની તૈયારી અને વ્યાપાર પ્રોત્સાહન.",
    icon: "briefcase",
    details: [
      "Skill development and vocational workshops",
      "Entrepreneurship mentoring and business networking",
      "Resume preparation and interview readiness",
      "Public sector exam awareness and guidance",
    ],
    detailsHi: [
      "कौशल विकास एवं तकनीकी कार्यशालाएं",
      "उद्यमिता मार्गदर्शन एवं व्यापारिक नेटवर्किंग",
      "बायोडाटा निर्माण एवं साक्षात्कार तैयारी",
      "प्रतियोगी भर्ती परीक्षाओं की जानकारी व मार्गदर्शन",
    ],
    detailsGu: [
      "કૌશલ્ય વિકાસ વર્કશોપ",
      "ઉદ્યોગસાહસિકતા માર્ગદર્શન અને નેટવર્કિંગ",
      "બાયોડેટા નિર્માણ અને ઇન્ટરવ્યુ તૈયારી",
      "સરકારી ભરતી પરીક્ષાઓનું માર્ગદર્શન",
    ],
    slug: "employment-assistance",
  },
  {
    id: 4,
    title: "Legal Aid & Dispute Resolution",
    titleHi: "कानूनी सहायता एवं मध्यस्थता",
    titleGu: "કાનૂની સહાય અને મધ્યસ્થતા",
    description:
      "Facilitating legal awareness, mediation support, and civil rights guidance through experienced legal professionals.",
    descriptionHi:
      "वरिष्ठ अधिवक्ताओं द्वारा विधिक परामर्श, पारिवारिक व भूमि विवादों में सामाजिक मध्यस्थता एवं न्याय सहायता।",
    descriptionGu:
      "વરિષ્ઠ વકીલો દ્વારા કાનૂની માર્ગદર્શન, પારિવારિક અને જમીન વિવાદોમાં સામાજિક મધ્યસ્થતા અને ન્યાય સહાય.",
    icon: "scale",
    details: [
      "Legal consultation and awareness sessions",
      "Amicable property and family dispute mediation",
      "Consumer and citizen rights awareness",
      "RTI application guidance",
    ],
    detailsHi: [
      "कानूनी परामर्श एवं विधिक जागरूकता सत्र",
      "पारिवारिक एवं भूमि विवादों का सामाजिक समाधान",
      "उपभोक्ता एवं नागरिक अधिकार जागरूकता",
      "सूचना का अधिकार (RTI) आवेदन मार्गदर्शन",
    ],
    detailsGu: [
      "કાનૂની સલાહ અને જાગૃતિ સત્રો",
      "જમીન અને મિલકત વિવાદોનું સામાજિક નિવારણ",
      "ગ્રાહક અને નાગરિક અધિકારો અંગે જાગૃતિ",
      "આરટીઆઈ (RTI) અરજી માર્ગદર્શન",
    ],
    slug: "legal-aid",
  },
  {
    id: 5,
    title: "Women Empowerment",
    titleHi: "महिला सशक्तिकरण",
    titleGu: "મહિલા સશક્તિકરણ",
    description:
      "Empowering women through education, self-help groups, financial literacy, and leadership development.",
    descriptionHi:
      "शिक्षा, कौशल प्रशिक्षण, स्वयं सहायता समूहों एवं नेतृत्व विकास कार्यक्रमों द्वारा समाज की मातृशक्ति का सशक्तिकरण।",
    descriptionGu:
      "શિક્ષણ, કૌશલ્ય તાલીમ, સ્વસહાય જૂથો અને નેતૃત્વ વિકાસ દ્વારા સમાજની માતૃશક્તિનું સશક્તિકરણ.",
    icon: "users",
    details: [
      "Women self-help group formation and support",
      "Vocational skill development workshops",
      "Financial and digital literacy sessions",
      "Leadership and community participation programs",
    ],
    detailsHi: [
      "महिला स्वयं सहायता समूहों का गठन",
      "कौशल प्रशिक्षण कार्यशालाएं",
      "वित्तीय एवं डिजिटल साक्षरता सत्र",
      "नेतृत्व एवं सामाजिक सहभागिता कार्यक्रम",
    ],
    detailsGu: [
      "મહિલા સ્વસહાય જૂથોની રચના",
      "કૌશલ્ય તાલીમ કાર્યક્રમો",
      "નાણાકીય અને ડિજિટલ સાક્ષરતા સત્રો",
      "નેતૃત્વ વિકાસ કાર્યક્રમો",
    ],
    slug: "women-empowerment",
  },
  {
    id: 6,
    title: "Farmer Advocacy & Support",
    titleHi: "किसान स्वाभिमान एवं सहायता",
    titleGu: "ખેડૂત સ્વાભિમાન અને સહાય",
    description:
      "Supporting community farmers with modern agricultural practices, organic farming awareness, and scheme guidance.",
    descriptionHi:
      "उन्नत कृषि तकनीक, जैविक खेती, फसल बीमा मार्गदर्शन एवं अन्नदाता स्वाभिमान के लिए निरंतर कार्य।",
    descriptionGu:
      "આધુનિક કૃષિ પદ્ધતિ, જૈવિક ખેતી, પાક વીમા માર્ગદર્શન અને અન્નદાતા સ્વાભિમાન માટે નિરંતર કાર્ય.",
    icon: "wheat",
    details: [
      "Modern and natural farming awareness",
      "Organic agriculture and soil health sessions",
      "Government agricultural scheme guidance",
      "Crop insurance and market access orientation",
    ],
    detailsHi: [
      "आधुनिक एवं प्राकृतिक कृषि तकनीकों का प्रशिक्षण",
      "जैविक खेती एवं मृदा स्वास्थ्य संवर्धन",
      "सरकारी कृषि योजनाओं में पंजीकरण मार्गदर्शन",
      "फसल बीमा एवं मंडी समन्वय जानकारी",
    ],
    detailsGu: [
      "આધુનિક કૃષિ પદ્ધતિઓની તાલીમ",
      "જૈવિક ખેતી અને જમીન સંરક્ષણ",
      "સરકારી યોજનાઓમાં નોંધણી માર્ગદર્શન",
      "પાક વીમા અને બજાર સંકલન માહિતી",
    ],
    slug: "farmer-support",
  },
  {
    id: 7,
    title: "Disaster Relief & Emergency Support",
    titleHi: "आपदा राहत एवं आपातकालीन सेवा",
    titleGu: "આપત્તિ રાહત અને ઇમરજન્સી સેવા",
    description:
      "Coordinating rapid community relief and rehabilitation efforts during natural disasters and family crises.",
    descriptionHi:
      "प्राकृतिक आपदाओं एवं आकस्मिक संकट के समय प्रभावित परिवारों को त्वरित सहायता एवं सामाजिक संबल।",
    descriptionGu:
      "કુદરતી આપત્તિઓ અને આકસ્મિક સંકટ સમયે અસરગ્રસ્ત પરિવારોને તાત્કાલિક સહાય અને સામાજિક સંબળ.",
    icon: "shield",
    details: [
      "Community volunteer emergency coordination",
      "Essential relief kit distribution",
      "Temporary shelter and rehabilitation guidance",
      "Collective assistance for distressed families",
    ],
    detailsHi: [
      "आपातकालीन त्वरित राहत समन्वय",
      "आवश्यक सामग्री एवं राशन किट वितरण",
      "अस्थाई आवास एवं पुनर्वास मार्गदर्शन",
      "प्रभावित परिवारों को सामूहिक संबल",
    ],
    detailsGu: [
      "આપાતકાલીન રાહત સંકલન",
      "રાશન કિટ અને સહાય સામગ્રી વિતરણ",
      "અસ્થાયી આશ્રય અને પુનર્વસન માર્ગદર્શન",
      "અસરગ્રસ્ત પરિવારોને સામૂહિક સહાય",
    ],
    slug: "disaster-relief",
  },
  {
    id: 8,
    title: "Youth Development & Sports",
    titleHi: "युवा विकास एवं खेल प्रतिभा",
    titleGu: "યુવા વિકાસ અને રમતગમત પ્રતિભા",
    description:
      "Nurturing young talent through leadership camps, sports tournaments, cultural exchange, and technology workshops.",
    descriptionHi:
      "खेल प्रतियोगिताओं, प्रतिभा सम्मान, तकनीकी कार्यशालाओं और नेतृत्व शिविरों द्वारा युवाओं को आगे बढ़ाना।",
    descriptionGu:
      "રમતગમત સ્પર્ધાઓ, પ્રતિભા સન્માન, ટેકનોલોજી વર્કશોપ અને નેતૃત્વ શિબિરો દ્વારા યુવાનોને આગળ લાવવા.",
    icon: "rocket",
    details: [
      "Youth leadership and personality development camps",
      "Community sports tournaments and athletic recognition",
      "Technology and coding awareness workshops",
      "Public speaking and cultural exchange programs",
    ],
    detailsHi: [
      "युवा नेतृत्व एवं व्यक्तित्व विकास शिविर",
      "सामुदायिक खेल महोत्सव एवं प्रतियोगिताएं",
      "कौशल एवं तकनीकी कार्यशालाएं",
      "भाषण, वाद-विवाद एवं सांस्कृतिक कार्यक्रम",
    ],
    detailsGu: [
      "યુવા નેતૃત્વ અને વ્યક્તિત્વ વિકાસ શિબિરો",
      "રમતગમત ટુર્નામેન્ટ અને સ્પર્ધાઓ",
      "ટેકનોલોજી અને કૌશલ્ય વર્કશોપ",
      "વક્તૃત્વ અને સાંસ્કૃતિક કાર્યક્રમો",
    ],
    slug: "youth-development",
  },
];
