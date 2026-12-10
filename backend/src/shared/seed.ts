import bcrypt from "bcryptjs";
import fs from "fs";
import path from "path";
import { prisma } from "../config/database";
import { env } from "../config/env";

const VERIFIED_GOTRAS: Array<{ id: string; hi: string; gu: string; en: string }> = [
  { id: "ajgal", hi: "अजगल", gu: "અજગલ", en: "Ajgal" },
  { id: "atar", hi: "अटार", gu: "અટાર", en: "Atar" },
  { id: "alwona", hi: "अलवोणा", gu: "અલવોણા", en: "Alwona" },
  { id: "agiyori", hi: "अगीयोरी", gu: "અગીયોરી", en: "Agiyori" },
  { id: "ant", hi: "अंट", gu: "અંટ", en: "Ant" },
  { id: "anadi", hi: "अनाड़ी", gu: "અનાડી", en: "Anadi" },
  { id: "aplon", hi: "अपलोण", gu: "અપલોણ", en: "Aplon" },
  { id: "abhag", hi: "अभग", gu: "અભગ", en: "Abhag" },
  { id: "atos", hi: "अटोस", gu: "અટોસ", en: "Atos" },
  { id: "aidee", hi: "आईडी", gu: "આઈડી", en: "Aidee" },
  { id: "aawada", hi: "आवड़ा", gu: "આવડા", en: "Aawada" },
  { id: "aakodiya", hi: "आकोदिया", gu: "આકોદિયા", en: "Aakodiya" },
  { id: "aamat", hi: "आमट", gu: "આમટ", en: "Aamat" },
  { id: "aantiya", hi: "आंटिया", gu: "આંટિયા", en: "Aantiya" },
  { id: "sositiya", hi: "सोसीतिया", gu: "સોસીતિયા", en: "Sositiya" },
  { id: "ohra", hi: "ओहरा", gu: "ઓહરા", en: "Ohra" },
  { id: "od", hi: "ओड़", gu: "ઓડ", en: "Od" },
  { id: "odna", hi: "ओडना", gu: "ઓડના", en: "Odna" },
  { id: "othwana", hi: "ओठवाणा", gu: "ઓઠવાણા", en: "Othwana" },
  { id: "udara", hi: "उदरा", gu: "ઉદરા", en: "Udara" },
  { id: "ujal", hi: "उजल", gu: "ઉજલ", en: "Ujal" },
  { id: "uvada", hi: "उवड़ा", gu: "ઉવડા", en: "Uvada" },
  { id: "oobada", hi: "ऊबड़ा", gu: "ઊબડા", en: "Oobada" },
  { id: "uplana", hi: "उपलाना", gu: "ઉપલાના", en: "Uplana" },
  { id: "karwat", hi: "करवट", gu: "કરવટ", en: "Karwat" },
  { id: "karad", hi: "करड़", gu: "કરડ", en: "Karad" },
  { id: "karan", hi: "करण", gu: "કરણ", en: "Karan" },
  { id: "kadua", hi: "कडुआ", gu: "કડુઆ", en: "Kadua" },
  { id: "kanor", hi: "कणोर", gu: "કણોર", en: "Kanor" },
  { id: "kamaliya", hi: "कमालिया", gu: "કમાલિયા", en: "Kamaliya" },
  { id: "kahawa", hi: "कहावा", gu: "કહાવા", en: "Kahawa" },
  { id: "kaal", hi: "काल", gu: "કાલ", en: "Kaal" },
  { id: "kachhwaha", hi: "कच्छवाह", gu: "કચ્છવાહ", en: "Kachhwaha" },
  { id: "kala", hi: "काला", gu: "કાલા", en: "Kala" },
  { id: "kaag", hi: "काग", gu: "કાગ", en: "Kaag" },
  { id: "kaswan", hi: "कसवां", gu: "કસવા", en: "Kaswan" },
  { id: "katakatriya", hi: "काटाकतरिया", gu: "કાટાકતરિયા", en: "Katakatriya" },
  { id: "kishor", hi: "किशोर", gu: "કિશોર", en: "Kishor" },
  { id: "kurand", hi: "कुरंद", gu: "કુરંદ", en: "Kurand" },
  { id: "kuniya", hi: "कुणिया", gu: "કુણિયા", en: "Kuniya" },
  { id: "kukan", hi: "कुकान", gu: "કુકાન", en: "Kukan" },
  { id: "kukna", hi: "कुकना", gu: "કુકણા", en: "Kukna" },
  { id: "kunkal", hi: "कुंकल", gu: "કુંકલ", en: "Kunkal" },
  { id: "kuwa", hi: "कुवा", gu: "કુવા", en: "Kuwa" },
  { id: "kuhant", hi: "कुहांत", gu: "કુહાંત", en: "Kuhant" },
  { id: "kuol", hi: "कुओल", gu: "કુઓલ", en: "Kuol" },
  { id: "kumpaliya", hi: "कुपंलिया", gu: "કુપંલિયા", en: "Kumpaliya" },
  { id: "kunkana", hi: "कुंकणा", gu: "કુંકણા", en: "Kunkana" },
  { id: "kaid", hi: "कैड", gu: "કૈડ", en: "Kaid" },
  { id: "koya", hi: "कोया", gu: "કોયા", en: "Koya" },
  { id: "koyla", hi: "कोयला", gu: "કોયલા", en: "Koyla" },
  { id: "kondla", hi: "कोंदला", gu: "કોંદલા", en: "Kondla" },
  { id: "kondli", hi: "कोंदली", gu: "કોંદલી", en: "Kondli" },
  { id: "korot", hi: "कोरोट", gu: "કોરોટ", en: "Korot" },
  { id: "kohra", hi: "कोहरा", gu: "કોહરા", en: "Kohra" },
  { id: "kharson", hi: "खरसोण", gu: "ખરસોણ", en: "Kharson" },
  { id: "khagda", hi: "खागड़ा", gu: "ખાગડા", en: "Khagda" },
  { id: "khant", hi: "खांट", gu: "ખાંટ", en: "Khant" },
  { id: "khap", hi: "खाप", gu: "ખાપ", en: "Khap" },
  { id: "khated", hi: "खातेड़", gu: "ખાતેડ", en: "Khated" },
  { id: "khinchi", hi: "खींची", gu: "ખીંચી", en: "Khinchi" },
  { id: "khursod", hi: "खुरसोद", gu: "ખુરસોદ", en: "Khursod" },
  { id: "gaya", hi: "गया", gu: "ગયા", en: "Gaya" },
  { id: "gadariya", hi: "गाडरिया", gu: "ગાડરિયા", en: "Gadariya" },
  { id: "gariya", hi: "गारिया", gu: "ગારિયા", en: "Gariya" },
  { id: "galiya", hi: "गालिया", gu: "ગાલિયા", en: "Galiya" },
  { id: "gaghau", hi: "गघाऊ", gu: "ગઘાઊ", en: "Gaghau" },
  { id: "gagoda", hi: "गागोड़ा", gu: "ગાગોડા", en: "Gagoda" },
  { id: "gami", hi: "गामी", gu: "ગામી", en: "Gami" },
  { id: "gehlot", hi: "गेहलोत", gu: "ગેહલોત", en: "Gehlot" },
  { id: "gevaliya", hi: "गेवलिया", gu: "ગેવલિયા", en: "Gevaliya" },
  { id: "gudal", hi: "गुडल", gu: "ગુડલ", en: "Gudal" },
  { id: "gurjar", hi: "गुर्जर", gu: "ગુર્જર", en: "Gurjar" },
  { id: "gogdu", hi: "गोगडू", gu: "ગોગડૂ", en: "Gogdu" },
  { id: "godara", hi: "गोदारा", gu: "ગોદારા", en: "Godara" },
  { id: "goli", hi: "गोली", gu: "ગોલી", en: "Goli" },
  { id: "goya", hi: "गोया", gu: "ગોયા", en: "Goya" },
  { id: "gaur", hi: "गौर", gu: "ગૌર", en: "Gaur" },
  { id: "gohit", hi: "गोहित", gu: "ગોહિત", en: "Gohit" },
  { id: "goti", hi: "गोटी", gu: "ગોટી", en: "Goti" },
  { id: "goda", hi: "गोदा", gu: "ગોદા", en: "Goda" },
  { id: "goyal", hi: "गोयल", gu: "ગોયલ", en: "Goyal" },
  { id: "gad", hi: "गड़", gu: "ગડ", en: "Gad" },
  { id: "gan", hi: "गण", gu: "ગણ", en: "Gan" },
  { id: "ghensiya", hi: "घेंसिया", gu: "ઘેંસિયા", en: "Ghensiya" },
  { id: "ghanghat", hi: "घंघात", gu: "ઘંઘાત", en: "Ghanghat" },
  { id: "ghuniya", hi: "घुणिया", gu: "ઘુણિયા", en: "Ghuniya" },
  { id: "ghudiya", hi: "घुड़िया", gu: "ઘુડિયા", en: "Ghudiya" },
  { id: "gholiya", hi: "घोलिया", gu: "ઘોલિયા", en: "Gholiya" },
  { id: "ghobar", hi: "घोबर", gu: "ઘોબર", en: "Ghobar" },
  { id: "chaudhari", hi: "चौधरी", gu: "ચૌધરી", en: "Chaudhari" },
  { id: "chauhan", hi: "चौहान", gu: "ચૌહાણ", en: "Chauhan" },
  { id: "chawda", hi: "चावड़ा", gu: "ચાવડા", en: "Chawda" },
  { id: "chol", hi: "चोल", gu: "ચોલ", en: "Chol" },
  { id: "chouthya", hi: "चौथ्या", gu: "ચોથ્યા", en: "Chouthya" },
  { id: "jaga", hi: "जागा", gu: "જાગા", en: "Jaga" },
  { id: "jakhar", hi: "जाखड़", gu: "જાખડ", en: "Jakhar" },
  { id: "jadmal", hi: "जड़मल", gu: "જડમલ", en: "Jadmal" },
  { id: "jadmat", hi: "जड़मत", gu: "જડમત", en: "Jadmat" },
  { id: "jagpal", hi: "जगपाल", gu: "જગપાલ", en: "Jagpal" },
  { id: "jat", hi: "जाट", gu: "જાટ", en: "Jat" },
  { id: "jagi", hi: "जागी", gu: "જાગી", en: "Jagi" },
  { id: "jeembla", hi: "जींबला", gu: "જીંબલા", en: "Jeembla" },
  { id: "juva", hi: "जुवा", gu: "જુવા", en: "Juva" },
  { id: "juna", hi: "जूना", gu: "જૂના", en: "Juna" },
  { id: "jukol", hi: "जुकोल", gu: "જુકોલ", en: "Jukol" },
  { id: "judal", hi: "जुडाल", gu: "જુડાલ", en: "Judal" },
  { id: "jegoda", hi: "जेगोड़ा", gu: "જેગોડા", en: "Jegoda" },
  { id: "jopaliya", hi: "जोपलिया", gu: "જોપલિયા", en: "Jopaliya" },
  { id: "tontiya", hi: "टोंटिया", gu: "ટોંટિયા", en: "Tontiya" },
  { id: "thanh", hi: "ठांह", gu: "ઠાંહ", en: "Thanh" },
  { id: "dabhi", hi: "डाभी", gu: "ડાભી", en: "Dabhi" },
  { id: "dhadhar", hi: "ढढार", gu: "ઢઢાર", en: "Dhadhar" },
  { id: "dabar", hi: "डाबर", gu: "ડાબર", en: "Dabar" },
  { id: "del", hi: "डेल", gu: "ડેલ", en: "Del" },
  { id: "dakotiya", hi: "डकोतिया", gu: "ડકોતિયા", en: "Dakotiya" },
  { id: "dangi", hi: "डांगी", gu: "ડાંગી", en: "Dangi" },
  { id: "dodia", hi: "डोडिया", gu: "ડોડિયા", en: "Dodia" },
  { id: "doji", hi: "डोजी", gu: "ડોજી", en: "Doji" },
  { id: "tarak", hi: "तरक", gu: "તરક", en: "Tarak" },
  { id: "taral", hi: "तराल", gu: "તરાલ", en: "Taral" },
  { id: "tawadiya", hi: "तवाडिया", gu: "તવાડિયા", en: "Tawadiya" },
  { id: "titariya", hi: "तितरिया", gu: "તિતરિયા", en: "Titariya" },
  { id: "turang", hi: "तुरंग", gu: "તુરંગ", en: "Turang" },
  { id: "tejurwa", hi: "तेजुर्वा", gu: "તેજુર્વા", en: "Tejurwa" },
  { id: "deepa", hi: "दीपा", gu: "દીપા", en: "Deepa" },
  { id: "dudavat", hi: "दुदावत", gu: "દુદાવાત", en: "Dudavat" },
  { id: "navi", hi: "नावी", gu: "નાવી", en: "Navi" },
  { id: "nayi", hi: "नायी", gu: "નાયી", en: "Nayi" },
  { id: "nadikanl", hi: "नाड़ीकाल", gu: "નાડીકાલ", en: "Nadikanl" },
  { id: "nugol", hi: "नूगोल", gu: "નૂગોલ", en: "Nugol" },
  { id: "navar", hi: "नावर", gu: "નાવર", en: "Navar" },
  { id: "patel", hi: "पटेल", gu: "પટેલ", en: "Patel" },
  { id: "parmar", hi: "परमार", gu: "પરમાર", en: "Parmar" },
  { id: "parihar", hi: "परिहार", gu: "પડિહાર", en: "Parihar" },
  { id: "pavya", hi: "पवया", gu: "પવયા", en: "Pavya" },
  { id: "panchatarod", hi: "पानचातारोड़", gu: "પાનચાતારોડ", en: "Panchatarod" },
  { id: "paviya", hi: "पाविया", gu: "પાવિયા", en: "Paviya" },
  { id: "pawa", hi: "पावा", gu: "પાવા", en: "Pawa" },
  { id: "pakariya", hi: "पाकरिया", gu: "પાકરિયા", en: "Pakariya" },
  { id: "pilatar", hi: "पिलातर", gu: "પિલાતર", en: "Pilatar" },
  { id: "pilasa", hi: "पिलासा", gu: "પિલાસા", en: "Pilasa" },
  { id: "puliya", hi: "पुलिया", gu: "પુલિયા", en: "Puliya" },
  { id: "punia", hi: "पुनिया", gu: "પુનિયા", en: "Punia" },
  { id: "paun", hi: "पौण", gu: "પૌણ", en: "Paun" },
  { id: "phak", hi: "फक", gu: "ફક", en: "Phak" },
  { id: "phukawat", hi: "फुकावट", gu: "ફુકાવટ", en: "Phukawat" },
  { id: "phundara", hi: "फुंदारा", gu: "ફુંદારા", en: "Phundara" },
  { id: "phokariya", hi: "फोकरिया", gu: "ફોકરિયા", en: "Phokariya" },
  { id: "bagada", hi: "बागड़ा", gu: "બાગડા", en: "Bagada" },
  { id: "bagmar", hi: "बागमार", gu: "બાગમાર", en: "Bagmar" },
  { id: "bahiya", hi: "बहिया", gu: "બહિયા", en: "Bahiya" },
  { id: "beniwal", hi: "बेनीवाल", gu: "બેનીવાલ", en: "Beniwal" },
  { id: "bug", hi: "बुग", gu: "બુગ", en: "Bug" },
  { id: "bag", hi: "बग", gu: "બગ", en: "Bag" },
  { id: "badwal", hi: "बड़वाल", gu: "બડવાલ", en: "Badwal" },
  { id: "bala", hi: "बला", gu: "બલા", en: "Bala" },
  { id: "bargadya", hi: "बरगडया", gu: "બરગડયા", en: "Bargadya" },
  { id: "bugla", hi: "बुगला", gu: "બુગલા", en: "Bugla" },
  { id: "bubakiya", hi: "बुबकिया", gu: "બુબકિયા", en: "Bubakiya" },
  { id: "boobi", hi: "बूबी", gu: "બૂબી", en: "Boobi" },
  { id: "bera", hi: "बेरा", gu: "બેરા", en: "Bera" },
  { id: "boka", hi: "बोका", gu: "બોકા", en: "Boka" },
  { id: "boya", hi: "बोया", gu: "બોયા", en: "Boya" },
  { id: "bhabhor", hi: "भाभोर", gu: "ભાભોર", en: "Bhabhor" },
  { id: "bhati", hi: "भाटी", gu: "ભાટી", en: "Bhati" },
  { id: "bhutka", hi: "भूटका", gu: "ભૂટકા", en: "Bhutka" },
  { id: "bhujwad", hi: "भुजवाड़", gu: "ભુજવાડ", en: "Bhujwad" },
  { id: "bhagat", hi: "भगत", gu: "ભગત", en: "Bhagat" },
  { id: "bhetret", hi: "भेतरेट", gu: "ભેતરેટ", en: "Bhetret" },
  { id: "bhadrup", hi: "भदरूप", gu: "ભદરૂપ", en: "Bhadrup" },
  { id: "bhatar", hi: "भटार", gu: "ભટાર", en: "Bhatar" },
  { id: "bhatol", hi: "भतोल", gu: "ભતોલ", en: "Bhatol" },
  { id: "bhatia", hi: "भाटिया", gu: "ભાટિયા", en: "Bhatia" },
  { id: "bhargava", hi: "भार्गव", gu: "ભાર્ગવ", en: "Bhargava" },
  { id: "bheet", hi: "भीत", gu: "ભીત", en: "Bheet" },
  { id: "bhoonsiya", hi: "भूंसिया", gu: "ભૂંસિયા", en: "Bhoonsiya" },
  { id: "bhootda", hi: "भूतड़ा", gu: "ભૂતડા", en: "Bhootda" },
  { id: "bhudra", hi: "भुदरा", gu: "ભુદરા", en: "Bhudra" },
  { id: "bhooriya", hi: "भूरिया", gu: "ભૂરિયા", en: "Bhooriya" },
  { id: "bhoochar", hi: "भूचेर", gu: "ભૂચેર", en: "Bhoochar" },
  { id: "bhoongar", hi: "भूंगर", gu: "ભૂંગર", en: "Bhoongar" },
  { id: "bhomiya", hi: "भोमिया", gu: "ભોમિયા", en: "Bhomiya" },
  { id: "bhainsa", hi: "भैंसा", gu: "ભૈંસા", en: "Bhainsa" },
  { id: "bhod", hi: "भोड़", gu: "ભોડ", en: "Bhod" },
  { id: "bhong", hi: "भोंग", gu: "ભોંગ", en: "Bhong" },
  { id: "mewada", hi: "मेवाड़ा", gu: "મેવાડા", en: "Mewada" },
  { id: "maruwalay", hi: "मरूवालय", gu: "મરૂવાલય", en: "Maruwalay" },
  { id: "maskara", hi: "मसकरा", gu: "મસકરા", en: "Maskara" },
  { id: "maheea", hi: "महीआ", gu: "મહીઆ", en: "Maheea" },
  { id: "maiwada", hi: "मईवाड़ा", gu: "મઈવાડા", en: "Maiwada" },
  { id: "manar", hi: "मनर", gu: "મનર", en: "Manar" },
  { id: "malvi", hi: "मालवी", gu: "માલવી", en: "Malvi" },
  { id: "mawal", hi: "मावल", gu: "માવલ", en: "Mawal" },
  { id: "mujal", hi: "मुजल", gu: "મુજલ", en: "Mujal" },
  { id: "mudak", hi: "मुड़क", gu: "મુડક", en: "Mudak" },
  { id: "muji", hi: "मुजी", gu: "મુજી", en: "Muji" },
  { id: "mehar", hi: "मेहर", gu: "મેહર", en: "Mehar" },
  { id: "mor", hi: "मोर", gu: "મોર", en: "Mor" },
  { id: "yadav", hi: "यादव", gu: "યાદવ", en: "Yadav" },
  { id: "rathore", hi: "राठौड़", gu: "રાઠોડ", en: "Rathore" },
  { id: "ratda", hi: "रातड़ा", gu: "રાતડા", en: "Ratda" },
  { id: "ravan", hi: "रावण", gu: "રાવણ", en: "Ravan" },
  { id: "rawta", hi: "रावता", gu: "રાવતા", en: "Rawta" },
  { id: "rawak", hi: "रावक", gu: "રાવક", en: "Rawak" },
  { id: "rawadiya", hi: "रावाडिया", gu: "રાવાડિયા", en: "Rawadiya" },
  { id: "rakwa", hi: "राकवा", gu: "રાકવા", en: "Rakwa" },
  { id: "ramatar", hi: "रामातर", gu: "રામાતર", en: "Ramatar" },
  { id: "roopawat", hi: "रूपावट", gu: "રૂપાવટ", en: "Roopawat" },
  { id: "rontiya", hi: "रोंटिया", gu: "રોંટિયા", en: "Rontiya" },
  { id: "limbat", hi: "लिम्बट", gu: "લીમ્બટ", en: "Limbat" },
  { id: "lakhat", hi: "लखात", gu: "લખાત", en: "Lakhat" },
  { id: "lapha", hi: "लाफा", gu: "લાફા", en: "Lapha" },
  { id: "lakhadya", hi: "लाखड़या", gu: "લાખડયા", en: "Lakhadya" },
  { id: "ladwar", hi: "लाड़्वर", gu: "લાડ્વર", en: "Ladwar" },
  { id: "loodra", hi: "लूदरा", gu: "લૂદરા", en: "Loodra" },
  { id: "loya", hi: "लोया", gu: "લોયા", en: "Loya" },
  { id: "lol", hi: "लोल", gu: "લોલ", en: "Lol" },
  { id: "logrod", hi: "लोगरोड़", gu: "લોગરોડ", en: "Logrod" },
  { id: "vugda", hi: "वुगड़ा", gu: "વુગડા", en: "Vugda" },
  { id: "vak", hi: "वक", gu: "વક", en: "Vak" },
  { id: "vala", hi: "वला", gu: "વલા", en: "Vala" },
  { id: "vansola", hi: "वणसोला", gu: "વણસોલા", en: "Vansola" },
  { id: "valgada", hi: "वलगाड़ा", gu: "વલગાડા", en: "Valgada" },
  { id: "veesi", hi: "वीसी", gu: "વીસી", en: "Veesi" },
  { id: "velakat", hi: "वेलाकट", gu: "વેલાકટ", en: "Velakat" },
  { id: "shihori", hi: "शिहोरी", gu: "શિહોરી", en: "Shihori" },
  { id: "saran", hi: "सारण", gu: "સારણ", en: "Saran" },
  { id: "sihag", hi: "सिहाग", gu: "સિહાગ", en: "Sihag" },
  { id: "siyar", hi: "सियार", gu: "સિયાર", en: "Siyar" },
  { id: "sarawag", hi: "सरावग", gu: "સરાવગ", en: "Sarawag" },
  { id: "samowajya", hi: "समोवाज्या", gu: "સમોવાજ્યા", en: "Samowajya" },
  { id: "sasiya", hi: "सासिया", gu: "સાસિયા", en: "Sasiya" },
  { id: "sakariya", hi: "साकरिया", gu: "સાકરિયા", en: "Sakariya" },
  { id: "sandiya", hi: "सांडिया", gu: "સાંડિયા", en: "Sandiya" },
  { id: "sayar", hi: "सायर", gu: "સાયર", en: "Sayar" },
  { id: "sansawar", hi: "सांसावर", gu: "સાંસાવર", en: "Sansawar" },
  { id: "seghal", hi: "सेघल", gu: "સેઘલ", en: "Seghal" },
  { id: "silona", hi: "सिलोणा", gu: "સિલોણા", en: "Silona" },
  { id: "seeh", hi: "सीह", gu: "સીહ", en: "Seeh" },
  { id: "seetpuriya", hi: "सीतपुरिया", gu: "સીતપુરિયા", en: "Seetpuriya" },
  { id: "surat", hi: "सुरात", gu: "સુરાત", en: "Surat" },
  { id: "surala", hi: "सुराला", gu: "સુરાલા", en: "Surala" },
  { id: "sushla", hi: "सुशला", gu: "સુશલા", en: "Sushla" },
  { id: "sundal", hi: "सुंडल", gu: "સુંડલ", en: "Sundal" },
  { id: "sujal", hi: "सुजाल", gu: "સુજાલ", en: "Sujal" },
  { id: "seda", hi: "सेड़ा", gu: "સેડા", en: "Seda" },
  { id: "sopiwal", hi: "सोपीवल", gu: "સોપીવલ", en: "Sopiwal" },
  { id: "solanki", hi: "सोलंकी", gu: "સોલંકી", en: "Solanki" },
  { id: "saumaniya", hi: "सौमानीया", gu: "સૌમાનીયા", en: "Saumaniya" },
  { id: "sankat", hi: "संकट", gu: "સંકट", en: "Sankat" },
  { id: "harni", hi: "हरणी", gu: "હરણી", en: "Harni" },
  { id: "hadua", hi: "हड़ुआ", gu: "હડુઆ", en: "Hadua" },
  { id: "hadmanta", hi: "हडमंता", gu: "હડમંતા", en: "Hadmanta" },
  { id: "hadiya", hi: "हाडिया", gu: "હાડિયા", en: "Hadiya" },
  { id: "hironi", hi: "हिरोणी", gu: "હિરોણી", en: "Hironi" },
  { id: "hun", hi: "हुण", gu: "હુણ", en: "Hun" },
  { id: "howat", hi: "होवट", gu: "હોવટ", en: "Howat" },
  { id: "hola", hi: "होला", gu: "હોલા", en: "Hola" },
];

const DEFAULT_SCHOLARSHIP_PROGRAMS = [
  {
    slug: "merit-class-10",
    titleEn: "Merit Scholarship (Class 10)",
    titleHi: "मेधावी छात्रवृत्ति (कक्षा 10)",
    titleGu: "તેજસ્વી વિદ્યાર્થી શિષ્યવૃત્તિ (ધોરણ ૧૦)",
    amount: "₹5,000",
    eligibilityEn: "80%+ marks in Class 10 Board Exam",
    eligibilityHi: "10वीं बोर्ड परीक्षा में 80% या अधिक अंक",
    eligibilityGu: "૧૦મા ધોરણની બોર્ડ પરીક્ષામાં ૮૦%+ ગુણ",
    deadline: "Sept 30, 2026",
  },
  {
    slug: "merit-class-12",
    titleEn: "Merit Scholarship (Class 12)",
    titleHi: "मेधावी छात्रवृत्ति (कक्षा 12)",
    titleGu: "તેજસ્વી વિદ્યાર્થી શિષ્યવૃત્તિ (ધોરણ ૧૨)",
    amount: "₹10,000",
    eligibilityEn: "75%+ marks in Class 12 Board Exam",
    eligibilityHi: "12वीं बोर्ड परीक्षा में 75% या अधिक अंक",
    eligibilityGu: "૧૨મા ધોરણની બોર્ડ પરીક્ષામાં ૭૫%+ ગુણ",
    deadline: "Sept 30, 2026",
  },
  {
    slug: "graduate-degree",
    titleEn: "Graduate Degree Scholarship",
    titleHi: "उच्च शिक्षा स्नातक छात्रवृत्ति",
    titleGu: "ઉચ્ચ શિક્ષણ સ્નાતક શિષ્યવૃત્તિ",
    amount: "₹15,000",
    eligibilityEn: "Enrolled in recognized university, 70%+ in previous year",
    eligibilityHi: "मान्यता प्राप्त विश्वविद्यालय में अध्ययनरत, विगत वर्ष में 70%+",
    eligibilityGu: "માન્ય યુનિવર્સિટીમાં અભ્યાસરત, અગાઉના વર્ષમાં ૭૦%+",
    deadline: "Oct 15, 2026",
  },
  {
    slug: "professional-course",
    titleEn: "Professional Course Scholarship",
    titleHi: "व्यावसायिक एवं तकनीकी पाठ्यक्रम छात्रवृत्ति",
    titleGu: "પ્રોફેશનલ કોર્સ શિષ્યવૃત્તિ",
    amount: "₹25,000",
    eligibilityEn: "Engineering, Medical, Law, CA students with 65%+",
    eligibilityHi: "इंजीनियरिंग, मेडिकल, विधि (Law), CA के मेधावी छात्र",
    eligibilityGu: "ઇજનેરી, મેડિકલ, કાયદો (Law), સીએ ના વિદ્યાર્થીઓ",
    deadline: "Oct 15, 2026",
  },
  {
    slug: "research-phd",
    titleEn: "Research & Ph.D. Scholarship",
    titleHi: "शोध एवं पीएचडी छात्रवृत्ति",
    titleGu: "સંશોધન અને પીએચડી શિષ્યવૃત્તિ",
    amount: "₹50,000",
    eligibilityEn: "Ph.D. scholars from the community",
    eligibilityHi: "समाज के शोधार्थी एवं डॉक्टोरल स्कॉलर्स",
    eligibilityGu: "સમાજના સંશોધકો અને પીએચડી સ્કોલર્સ",
    deadline: "Nov 1, 2026",
  },
  {
    slug: "girls-higher-education",
    titleEn: "Girls Higher Education Scholarship",
    titleHi: "कन्या शिक्षा प्रोत्साहन छात्रवृत्ति",
    titleGu: "કન્યા કેળવણી પ્રોત્સાહન શિષ્યવૃત્તિ",
    amount: "₹10,000",
    eligibilityEn: "Girl students pursuing higher education",
    eligibilityHi: "उच्च शिक्षा एवं प्रतियोगी परीक्षा हेतु अध्ययनरत छात्राएं",
    eligibilityGu: "ઉચ્ચ શિક્ષણ મેળવતી સમાજની દીકરીઓ",
    deadline: "Oct 31, 2026",
  },
];

async function main() {
  console.log("Starting MongoDB Atlas database seeding...");

  // 1. Seed Super Admin (supports both username and email login)
  const adminEmail = env.INITIAL_ADMIN_EMAIL;
  const adminUsername = env.ADMIN_USERNAME;
  const adminName = env.INITIAL_ADMIN_NAME;

  const existingAdmin = await prisma.admin.findFirst({
    where: {
      OR: [{ email: adminEmail }, { username: adminUsername }],
    },
  });

  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(env.INITIAL_ADMIN_PASSWORD, 12);
    const superAdmin = await prisma.admin.create({
      data: {
        username: adminUsername,
        email: adminEmail,
        name: adminName,
        role: "SUPER_ADMIN",
        passwordHash,
        isActive: true,
      },
    });
    console.log(
      `[Seed] Created Super Admin: username="${superAdmin.username}", email="${superAdmin.email}" (${superAdmin.id})`
    );
  } else {
    console.log(
      `[Seed] Super Admin already exists: username="${existingAdmin.username}", email="${existingAdmin.email}"`
    );
  }

  // 2. Migrate existing pending UTR submissions if legacy JSON file exists
  const legacyUtrPath = path.resolve(
    __dirname,
    "../../../website/pending-utr-submissions.json"
  );
  if (fs.existsSync(legacyUtrPath)) {
    try {
      const data = JSON.parse(fs.readFileSync(legacyUtrPath, "utf-8"));
      if (Array.isArray(data)) {
        for (const item of data) {
          if (item.utrNumber) {
            const exists = await prisma.upiSubmission.findUnique({
              where: { utrNumber: String(item.utrNumber) },
            });
            if (!exists) {
              await prisma.upiSubmission.create({
                data: {
                  utrNumber: String(item.utrNumber),
                  orderId: item.orderId || `ORD_${Date.now()}`,
                  donorName: item.donorName || "Anonymous Donor",
                  email: item.email || "donor@example.com",
                  phone: item.phone || "9999999999",
                  amount: typeof item.amount === "number" ? item.amount : 500,
                  category: item.category || "General Fund",
                  status: item.status || "PENDING_ADMIN_REVIEW",
                  submittedAt: item.submittedAt
                    ? new Date(item.submittedAt)
                    : new Date(),
                  ipAddress: item.ipAddress || null,
                },
              });
              console.log(
                `[Seed] Migrated legacy UTR submission: ${item.utrNumber}`
              );
            }
          }
        }
      }
    } catch (e) {
      console.error("[Seed] Error migrating legacy UTR submissions:", e);
    }
  }

  // 3. Seed Complete Verified Aanjana Gotra Master Registry (259 entries)
  for (const g of VERIFIED_GOTRAS) {
    await prisma.gotra.upsert({
      where: { id: g.id },
      create: {
        id: g.id,
        en: g.en,
        hi: g.hi,
        gu: g.gu,
      },
      update: {
        en: g.en,
        hi: g.hi,
        gu: g.gu,
      },
    });
  }
  console.log(`[Seed] Upserted ${VERIFIED_GOTRAS.length} verified gotras.`);

  // 4. Seed Default Scholarship Programs
  for (const prog of DEFAULT_SCHOLARSHIP_PROGRAMS) {
    await prisma.scholarshipProgram.upsert({
      where: { slug: prog.slug },
      create: {
        ...prog,
        academicYear: "2026-27",
        isActive: true,
      },
      update: {},
    });
  }
  console.log(
    `[Seed] Ensured ${DEFAULT_SCHOLARSHIP_PROGRAMS.length} scholarship programs.`
  );

  // 5. Migrate pending gotra submissions if legacy JSON file exists
  const legacyGotraPaths = [
    path.resolve(__dirname, "../../../pending-gotra-submissions.json"),
    path.resolve(__dirname, "../../../website/pending-gotra-submissions.json"),
  ];

  for (const legacyPath of legacyGotraPaths) {
    if (fs.existsSync(legacyPath)) {
      try {
        const raw = JSON.parse(fs.readFileSync(legacyPath, "utf-8"));
        if (Array.isArray(raw)) {
          for (const item of raw) {
            if (item.nameEn || item.nameHi || item.gotra) {
              const nameEn =
                item.nameEn || item.en || item.gotra || "Unknown";
              const existingSub = await prisma.gotraSubmission.findFirst({
                where: { nameEn },
              });
              if (!existingSub) {
                await prisma.gotraSubmission.create({
                  data: {
                    nameEn,
                    nameHi: item.nameHi || item.hi || null,
                    nameGu: item.nameGu || item.gu || null,
                    submittedBy: item.submittedBy || item.name || null,
                    contact: item.contact || null,
                    village: item.village || null,
                    status: item.status || "PENDING",
                    reviewNote: item.reviewNote || null,
                  },
                });
                console.log(
                  `[Seed] Migrated legacy gotra submission: ${nameEn}`
                );
              }
            }
          }
        }
      } catch (err) {
        console.error("[Seed] Error migrating legacy gotra submissions:", err);
      }
    }
  }

  console.log("MongoDB Atlas database seeding complete.");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
