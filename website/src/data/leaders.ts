export interface Leader {
  id: number;
  name: string;
  nameHi: string;
  designation: string;
  designationHi: string;
  bio: string;
  image: string;
  phone?: string;
  email?: string;
  social?: {
    instagram?: string;
    whatsapp?: string;
  };
  category: "national" | "youth" | "women" | "district";
}

export interface ExecutiveMember {
  id: number;
  name: string;
  nameHi: string;
  designation: string;
  designationHi: string;
  state: "gujarat" | "mp" | "rajasthan";
  district: string;
  phone?: string;
  image: string;
}

export interface LocalizedCommitteeText {
  hi: string;
  gu: string;
  en: string;
}

export type StateCommitteeKey = "gujarat" | "mp" | "rajasthan";

export const committeeDesignations = {
  president: {
    hi: "अध्यक्ष",
    gu: "પ્રમુખ",
    en: "President",
  },
  vicePresident: {
    hi: "उपाध्यक्ष",
    gu: "ઉપપ્રમુખ",
    en: "Vice President",
  },
  secretary: {
    hi: "सचिव",
    gu: "મંત્રી",
    en: "Secretary",
  },
  coordinator: {
    hi: "संयोजक",
    gu: "સંયોજક",
    en: "Coordinator",
  },
  mediaInCharge: {
    hi: "मीडिया प्रभारी",
    gu: "મીડિયા પ્રભારી",
    en: "Media In-charge",
  },
  itCell: {
    hi: "IT सेल",
    gu: "IT સેલ",
    en: "IT Cell",
  },
} as const satisfies Record<string, LocalizedCommitteeText>;

export interface StateCommitteeMember {
  id: string;
  name: LocalizedCommitteeText;
  designation: LocalizedCommitteeText;
  isPresident?: boolean;
}

export interface StateCommittee {
  key: StateCommitteeKey;
  title: LocalizedCommitteeText;
  shortLabel: LocalizedCommitteeText;
  members: StateCommitteeMember[];
}

export const stateExecutiveCommittees: StateCommittee[] = [
  {
    key: "gujarat",
    title: {
      hi: "गुजरात प्रदेश समिति",
      gu: "ગુજરાત પ્રદેશ સમિતિ",
      en: "Gujarat State Committee",
    },
    shortLabel: {
      hi: "गुजरात",
      gu: "ગુજરાત",
      en: "Gujarat",
    },
    members: [
      {
        id: "gj-president",
        name: {
          hi: "मेहुल भाई चौधरी",
          gu: "મેહુલભાઈ ચૌધરી",
          en: "Mehul Bhai Chaudhary",
        },
        designation: committeeDesignations.president,
        isPresident: true,
      },
      {
        id: "gj-vp-1",
        name: {
          hi: "विलेश भाई चौधरी",
          gu: "વિલેશભાઈ ચૌધરી",
          en: "Vilesh Bhai Chaudhary",
        },
        designation: committeeDesignations.vicePresident,
      },
      {
        id: "gj-vp-2",
        name: {
          hi: "शैलेष भाई चौधरी",
          gu: "શૈલેષભાઈ ચૌધરી",
          en: "Shailesh Bhai Chaudhary",
        },
        designation: committeeDesignations.vicePresident,
      },
      {
        id: "gj-secretary",
        name: {
          hi: "रोहित भाई चौधरी",
          gu: "રોહિતભાઈ ચૌધરી",
          en: "Rohit Bhai Chaudhary",
        },
        designation: committeeDesignations.secretary,
      },
      {
        id: "gj-media",
        name: {
          hi: "कीर्ति भाई देसाई चौधरी",
          gu: "કીર્તિભાઈ દેસાઈ ચૌધરી",
          en: "Kirti Bhai Desai Chaudhary",
        },
        designation: committeeDesignations.mediaInCharge,
      },
      {
        id: "gj-it",
        name: {
          hi: "क्रिशा बहन चौधरी",
          gu: "ક્રિશાબહેન ચૌધરી",
          en: "Krisha Bahan Chaudhary",
        },
        designation: committeeDesignations.itCell,
      },
    ],
  },
  {
    key: "mp",
    title: {
      hi: "मध्यप्रदेश प्रदेश समिति",
      gu: "મધ્યપ્રદેશ પ્રદેશ સમિતિ",
      en: "Madhya Pradesh State Committee",
    },
    shortLabel: {
      hi: "मध्यप्रदेश",
      gu: "મધ્યપ્રદેશ",
      en: "Madhya Pradesh",
    },
    members: [
      {
        id: "mp-president",
        name: {
          hi: "दशरथ सिंह आँजना",
          gu: "દશરથસિંહ આંજણા",
          en: "Dashrath Singh Anjana",
        },
        designation: committeeDesignations.president,
        isPresident: true,
      },
      {
        id: "mp-vp-1",
        name: {
          hi: "हरिओम सिंह आँजना",
          gu: "હરિઓમસિંહ આંજણા",
          en: "Hariom Singh Anjana",
        },
        designation: committeeDesignations.vicePresident,
      },
      {
        id: "mp-vp-2",
        name: {
          hi: "पंकज सिंह आँजना",
          gu: "પંકજસિંહ આંજણા",
          en: "Pankaj Singh Anjana",
        },
        designation: committeeDesignations.vicePresident,
      },
      {
        id: "mp-secretary",
        name: {
          hi: "सुरेश सिंह आँजना",
          gu: "સુરેશસિંહ આંજણા",
          en: "Suresh Singh Anjana",
        },
        designation: committeeDesignations.secretary,
      },
      {
        id: "mp-coordinator",
        name: {
          hi: "भूपेन्द्र सिंह आँजना",
          gu: "ભૂપેન્દ્રસિંહ આંજણા",
          en: "Bhupendra Singh Anjana",
        },
        designation: committeeDesignations.coordinator,
      },
    ],
  },
  {
    key: "rajasthan",
    title: {
      hi: "राजस्थान प्रदेश समिति",
      gu: "રાજસ્થાન પ્રદેશ સમિતિ",
      en: "Rajasthan State Committee",
    },
    shortLabel: {
      hi: "राजस्थान",
      gu: "રાજસ્થાન",
      en: "Rajasthan",
    },
    members: [
      {
        id: "rj-president",
        name: {
          hi: "सत्यम चौधरी",
          gu: "સત્યમ ચૌધરી",
          en: "Satyam Chaudhary",
        },
        designation: committeeDesignations.president,
        isPresident: true,
      },
      {
        id: "rj-vp-1",
        name: {
          hi: "धनराज चौधरी",
          gu: "ધનરાજ ચૌધરી",
          en: "Dhanraj Chaudhary",
        },
        designation: committeeDesignations.vicePresident,
      },
      {
        id: "rj-secretary",
        name: {
          hi: "श्री रामसेवकजी आंजना जाट",
          gu: "શ્રી રામસેવકજી આંજણા જાટ",
          en: "Shri Ramsevakji Anjana Jat",
        },
        designation: committeeDesignations.secretary,
      },
    ],
  },
];

// National, Youth, and Women wing rosters remain empty until verified records
// are supplied by the Mahasabha office. No names are invented here.
export const leaders: Leader[] = [];

export const communityExecutiveMembers: ExecutiveMember[] =
  stateExecutiveCommittees.flatMap((committee, cIdx) =>
    committee.members.map((member, mIdx) => ({
      id: cIdx * 100 + mIdx + 1,
      name: member.name.en,
      nameHi: member.name.hi,
      designation: member.designation.en,
      designationHi: member.designation.hi,
      state: committee.key,
      district: committee.title.hi,
      image: "",
    }))
  );
