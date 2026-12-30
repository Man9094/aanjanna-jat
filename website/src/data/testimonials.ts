export interface Testimonial {
  id: number;
  name: string;
  nameHi: string;
  nameGu: string;
  location: string;
  locationHi: string;
  locationGu: string;
  designation: string;
  designationHi: string;
  designationGu: string;
  quote: string;
  quoteHi: string;
  quoteGu: string;
  topic: string;
  isEditablePlaceholder?: boolean;
}

export const testimonials: Testimonial[] = [
  {
    id: 1,
    name: "Chaudhary Mohanlal Patel",
    nameHi: "चौधरी मोहनलाल पटेल",
    nameGu: "ચૌધરી મોહનલાલ પટેલ",
    location: "Mehsana, Gujarat",
    locationHi: "मेहसाणा, गुजरात",
    locationGu: "મહેસાણા, ગુજરાત",
    designation: "Former Education Trustee",
    designationHi: "पूर्व शिक्षा न्यासी",
    designationGu: "પૂર્વ શિક્ષણ ટ્રસ્ટી",
    quote:
      "The Mahasabha's structured educational guidance and digital village registry have brought transparency. Deserving sons and daughters from rural agricultural families now receive timely academic mentoring to pursue higher education with confidence.",
    quoteHi:
      "महासभा के व्यवस्थित शिक्षा मार्गदर्शन और ग्राम निर्देशिका से अभूतपूर्व पारदर्शिता आई है। ग्रामीण किसान परिवारों के होनहार बेटे-बेटियों को उच्च शिक्षा हेतु सही दिशा व मार्गदर्शन मिल रहा है।",
    quoteGu:
      "મહાસભાના સુવ્યવસ્થિત શિક્ષણ માર્ગદર્શન અને ગામ ડિરેક્ટરીથી પારદર્શિતા આવી છે. ગ્રામીણ ખેડૂત પરિવારોના તેજસ્વી દીકરા-દીકરીઓને ઉચ્ચ શિક્ષણ માટે સમયસર માર્ગદર્શન મળી રહ્યું છે.",
    topic: "Education & Digital Records",
  },
  {
    id: 2,
    name: "Ram Singh Anjana",
    nameHi: "राम सिंह आँजणा",
    nameGu: "રામ સિંહ આંજણા",
    location: "Ujjain, Madhya Pradesh",
    locationHi: "उज्जैन, मध्य प्रदेश",
    locationGu: "ઉજ્જૈન, મધ્ય પ્રદેશ",
    designation: "Agriculture Council Member",
    designationHi: "कृषि परिषद सदस्य",
    designationGu: "કૃષિ પરિષદ સભ્ય",
    quote:
      "Our ancestral roots remain anchored to the plow and soil. Through the Mahasabha, farmers across Madhya Pradesh, Rajasthan, and Gujarat share collective representation, modern crop guidance, and mutual solidarity during seasonal adversity.",
    quoteHi:
      "हमारी ऐतिहासिक पहचान हल और माटी से जुड़ी है। महासभा के माध्यम से मध्य प्रदेश, राजस्थान और गुजरात के किसान भाइयों को संगठित प्रतिनिधित्व, फसल मार्गदर्शन और संकट के समय परस्पर सहयोग प्राप्त हो रहा है।",
    quoteGu:
      "આપણો ઐતિહાસિક વારસો ખેતી અને જમીન સાથે જોડાયેલો છે. મહાસભા થકી મધ્ય પ્રદેશ, રાજસ્થાન અને ગુજરાતના ખેડૂતોને સંગઠિત અવાજ અને પાક સંરક્ષણનું સાચું માર્ગદર્શન મળે છે.",
    topic: "Agrarian Solidarity",
  },
  {
    id: 3,
    name: "Smt. Kamla Devi Chaudhary",
    nameHi: "श्रीमती कमला देवी चौधरी",
    nameGu: "શ्रीमती કમલા દેવી ચૌધરી",
    location: "Jodhpur, Rajasthan",
    locationHi: "जोधपुर, राजस्थान",
    locationGu: "જોધપુર, રાજસ્થાન",
    designation: "Social Reformer & Women Wing Convener",
    designationHi: "समाज सुधारक एवं महिला प्रकोष्ठ संयोजिका",
    designationGu: "સમાજ સુધારક અને મહિલા પાંખ સંયોજિકા",
    quote:
      "The decisive social campaign against substance abuse has protected hundreds of young families. When our mothers and sisters are empowered and our daughters excel in universities and civil services, the dignity of the entire community rises.",
    quoteHi:
      "नशामुक्ति के विरुद्ध महासभा के दृढ़ अभियान ने सैकड़ों परिवारों को टूटने से बचाया है। जब हमारी बेटियां विश्वविद्यालयों और प्रशासनिक सेवाओं में आगे बढ़ती हैं, तब पूरे आँजणा समाज का मान बढ़ता है।",
    quoteGu:
      "વ્યસનમુક્તિ વિરુદ્ધ મહાસભાના મક્કમ અભિયાને અસંખ્ય પરિવારોને નવજીવન આપ્યું છે. આપણી દીકરીઓ શિક્ષણ અને પ્રશાસનિક સેવાઓમાં આગળ વધે છે ત્યારે સમગ્ર સમાજનું ગૌરવ વધે છે.",
    topic: "Social Reform & Girls' Education",
  },
  {
    id: 4,
    name: "Reader Guidance Note 01",
    nameHi: "पाठक मार्गदर्शन संदेश ०१",
    nameGu: "વાચક માર્ગદર્શન સંદેશ ૦૧",
    location: "Editable Editorial Slot",
    locationHi: "संपादन योग्य सामग्री स्थान",
    locationGu: "સંપાદન યોગ્ય સામગ્રી સ્થાન",
    designation: "Youth Discipline & Skill Guidance",
    designationHi: "युवा कौशल एवं अनुशासन मार्गदर्शन",
    designationGu: "યુવા કૌશલ્ય અને શિસ્ત માર્ગદર્શન",
    quote:
      "[Editable Placeholder] Encourage young readers to pair formal education with practical vocational skills, physical fitness, and an addiction-free lifestyle. Replace this slot with an official editorial message approved by the Mahasabha office.",
    quoteHi:
      "[संपादन योग्य प्रारूप] समाज के युवाओं को औपचारिक शिक्षा के साथ कौशल विकास, खेलकूद और नशामुक्त अनुशासित जीवन अपनाने का संदेश दें। महासभा कार्यालय द्वारा स्वीकृत प्रामाणिक मार्गदर्शन यहाँ संपादित किया जा सकता है।",
    quoteGu:
      "[સંપાદન યોગ્ય નમૂનો] યુવા વાચકોને શિક્ષણ સાથે વ્યવસાયિક કૌશલ્ય, રમતગમત અને વ્યસનમુક્ત જીવનશૈલી અપનાવવા પ્રેરિત કરો. મહાસભા કાર્યાલય દ્વારા મંજૂર સત્તાવાર સંદેશ અહીં ઉમેરી શકાય છે.",
    topic: "Youth Guidance",
    isEditablePlaceholder: true,
  },
  {
    id: 5,
    name: "Reader Guidance Note 02",
    nameHi: "पाठक मार्गदर्शन संदेश ०२",
    nameGu: "વાચક માર્ગદર્શન સંદેશ ૦૨",
    location: "Editable Editorial Slot",
    locationHi: "संपादन योग्य सामग्री स्थान",
    locationGu: "સંપાદન યોગ્ય સામગ્રી સ્થાન",
    designation: "Heritage Preservation & Family Harmony",
    designationHi: "संस्कृति संरक्षण एवं पारिवारिक समरसता",
    designationGu: "સંસ્કૃતિ સંરક્ષણ અને કૌટુંબિક સમરસતા",
    quote:
      "[Editable Placeholder] Remind families to document oral traditions, respect elders, and uphold mutual cooperation across villages. Replace this slot with a verified advisory note from the Mahasabha editorial desk.",
    quoteHi:
      "[संपादन योग्य प्रारूप] परिवारों को अपनी पारंपरिक विरासत सहेजने, बुजुर्गों का सम्मान करने और ग्राम स्तर पर परस्पर सहयोग बनाए रखने का संदेश दें। महासभा संपादकीय प्रकोष्ठ द्वारा प्रमाणित विचार यहाँ संपादित करें।",
    quoteGu:
      "[સંપાદન યોગ્ય નમૂનો] પરિવારોને પરંપરાગત વારસો જાળવવા, વડીલોનું સન્માન કરવા અને ગામ સ્તરે પરસ્પર સહયોગ જાળવવા પ્રોત્સાહિત કરો. મહાસભા દ્વારા પ્રમાણિત સંદેશ અહીં ઉમેરી શકાય છે.",
    topic: "Cultural Guidance",
    isEditablePlaceholder: true,
  },
];
