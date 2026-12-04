export type SupportedLanguage = 'en' | 'gu' | 'hi';

export interface LanguageOption {
  code: SupportedLanguage;
  shortCode: string;
  nativeLabel: string;
  englishName: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'en', shortCode: 'EN', nativeLabel: 'English', englishName: 'English' },
  { code: 'gu', shortCode: 'GU', nativeLabel: 'ગુજરાતી', englishName: 'Gujarati' },
  { code: 'hi', shortCode: 'HI', nativeLabel: 'हिन्दी', englishName: 'Hindi' },
];

export interface TranslationDictionary {
  nav: {
    browse: string;
    buy: string;
    rent: string;
    roomsPg: string;
    roommates: string;
    login: string;
    logout: string;
    listProperty: string;
    listPropertyMobile: string;
    management: string;
    manageShort: string;
    goToManagement: string;
    mobileManageHint: string;
    languageLabel: string;
    chooseLanguage: string;
  };
  breadcrumbs: {
    home: string;
  };
  home: {
    heroEyebrow: string;
    heroTitlePrefix: string;
    heroTitleAccent: string;
    heroSubtitle: string;
    exploreAll: string;
    exploreShort: string;
    listFree: string;
    listFreeShort: string;
    heroBadgeTitle: string;
    heroBadgeSubtitle: string;
    verifiedTag: string;
    searchTabBuy: string;
    searchTabRent: string;
    searchTabRoomsPg: string;
    searchHintBuy: string;
    searchHintRent: string;
    searchHintRoomsPg: string;
    locationLabel: string;
    allAnandLocalities: string;
    propertyTypeLabel: string;
    stayTypeLabel: string;
    purchaseBudgetLabel: string;
    monthlyBudgetLabel: string;
    configurationLabel: string;
    furnishingLabel: string;
    preferenceLabel: string;
    keywordLabel: string;
    keywordPlaceholder: string;
    searchButton: string;
    anyBudget: string;
    allTypes: string;
    allRoomsPg: string;
    anyBhk: string;
    anyFurnishing: string;
    studentsAndPros: string;
    studentFriendlyOnly: string;
    categoryEyebrow: string;
    categoryTitle: string;
    showAllLocalities: string;
    tabBuy: string;
    tabRent: string;
    tabHostels: string;
    tabPgs: string;
    tabRooms: string;
    viewAllBuy: string;
    viewAllRent: string;
    viewAllHostels: string;
    viewAllPgs: string;
    viewAllRooms: string;
    featuredTitle: string;
    featuredSubtitle: string;
    viewAllCount: string;
    whyEyebrow: string;
    whyTitle: string;
    why1Title: string;
    why1Desc: string;
    why2Title: string;
    why2Desc: string;
    why3Title: string;
    why3Desc: string;
    why4Title: string;
    why4Desc: string;
    howEyebrow: string;
    howTitle: string;
    stepPrefix: string;
    how1Title: string;
    how1Desc: string;
    how2Title: string;
    how2Desc: string;
    how3Title: string;
    how3Desc: string;
    ctaAudience: string;
    ctaTitle: string;
    ctaDesc: string;
    noBrokerPolicy: string;
    listPropertyFree: string;
  };
  card: {
    zeroBrokerage: string;
    viewDetails: string;
    bed: string;
    bath: string;
    bhk: string;
    sqft: string;
    saleBadge: string;
    rentBadge: string;
    hostelBadge: string;
    pgBadge: string;
    roomBadge: string;
    saveListing: string;
    removeSaved: string;
  };
  browse: {
    eyebrow: string;
    defaultTitle: string;
    defaultSubtitle: string;
    buyTitle: string;
    buySubtitle: string;
    rentTitle: string;
    rentSubtitle: string;
    roomTitle: string;
    roomSubtitle: string;
    pgTitle: string;
    pgSubtitle: string;
    filtersButton: string;
    saveSearch: string;
    sortFeatured: string;
    sortPriceAsc: string;
    sortPriceDesc: string;
    sortVerified: string;
    showingPrefix: string;
    propertySingular: string;
    propertyPlural: string;
    emptyTitle: string;
    emptyDesc: string;
    resetFilters: string;
  };
  filters: {
    title: string;
    clearAll: string;
    searchKeyword: string;
    keywordPlaceholder: string;
    listingIntent: string;
    all: string;
    rent: string;
    buy: string;
    room: string;
    pg: string;
    locality: string;
    allLocalities: string;
    propertyType: string;
    allPropertyTypes: string;
    budgetRange: string;
    minPlaceholder: string;
    maxPlaceholder: string;
    bedrooms: string;
    any: string;
    furnishing: string;
    verificationTier: string;
    anyTier: string;
    studentOnly: string;
    amenities: string;
  };
  details: {
    backToResults: string;
    saved: string;
    saveListing: string;
    reportListing: string;
    zeroBrokerage: string;
    loginExactAddress: string;
    monthlyRent: string;
    salePrice: string;
    securityDeposit: string;
    notApplicable: string;
    configuration: string;
    carpetArea: string;
    keySpecs: string;
    furnishingStatus: string;
    availability: string;
    brokerageFee: string;
    zeroFeeLabel: string;
    lockedNotice: string;
    unlockSpecs: string;
    descriptionTitle: string;
    lockedDescription: string;
    loginToRead: string;
    amenitiesTitle: string;
    houseRulesTitle: string;
    locationProximityTitle: string;
    connectOwnerTitle: string;
    connectOwnerSubtitle: string;
    loginCta: string;
    sendEnquiry: string;
    bookVisit: string;
    noBrokerFooter: string;
    similarTitle: string;
  };
  auth: {
    signInTitle: string;
    signInSubtitle: string;
    emailLabel: string;
    mobileLabel: string;
    passwordLabel: string;
    signInButton: string;
    verifying: string;
    noAccountPrompt: string;
    signUpLink: string;
    alreadyAccountPrompt: string;
    createAccountTitle: string;
    createAccountSubtitle: string;
    createAccountButton: string;
    signUpSuccessTitle: string;
    signUpSuccessSubtitle: string;
  };
  footer: {
    tagline: string;
    col1: string;
    col2: string;
    col3: string;
    buyProperty: string;
    rentProperty: string;
    findRoom: string;
    findPg: string;
    findRoommate: string;
    sellListProperty: string;
    howVerificationWorks: string;
    noBrokerPolicy: string;
    pricing: string;
    faqs: string;
    reportProperty: string;
    aboutUs: string;
    contactUs: string;
    privacyPolicy: string;
    terms: string;
    sitemap: string;
    login: string;
    register: string;
    copyright: string;
    bottomTagline: string;
  };
}

export const TRANSLATIONS: Record<SupportedLanguage, TranslationDictionary> = {
  en: {
    nav: {
      browse: 'Browse',
      buy: 'Buy',
      rent: 'Rent',
      roomsPg: 'Rooms & PG',
      roommates: 'Roommates',
      login: 'Login',
      logout: 'Logout',
      listProperty: 'List Property',
      listPropertyMobile: 'List Property (Zero Brokerage)',
      management: 'Management',
      manageShort: 'Manage',
      goToManagement: 'Go to Management',
      mobileManageHint: 'You can manage your account & listings from here',
      languageLabel: 'Language',
      chooseLanguage: 'Choose language',
    },
    breadcrumbs: {
      home: 'Home',
    },
    home: {
      heroEyebrow: 'Anand & Vallabh Vidyanagar · 100% Owner-Direct',
      heroTitlePrefix: 'Find Your Perfect Property.',
      heroTitleAccent: 'Directly From Owners.',
      heroSubtitle:
        'Buy, rent or find your next room without brokers. Explore properties and connect directly with owners across Anand with zero commission.',
      exploreAll: 'Explore All Listings',
      exploreShort: 'Explore All',
      listFree: 'List Your Property Free',
      listFreeShort: 'List Property Free',
      heroBadgeTitle: 'Zero Brokerage Promise',
      heroBadgeSubtitle: 'Verified Homes, Rooms & PGs in Anand',
      verifiedTag: 'L0–L4 Verified',
      searchTabBuy: 'Buy',
      searchTabRent: 'Rent',
      searchTabRoomsPg: 'Rooms & PG',
      searchHintBuy: 'Direct homeowner sales · ₹0 buyer commission',
      searchHintRent: 'Flats, family homes & shops directly from landlords',
      searchHintRoomsPg: 'Single rooms, student PGs & hostels near BVM, SPU & Karamsad',
      locationLabel: 'Location (Anand)',
      allAnandLocalities: 'All Anand Localities',
      propertyTypeLabel: 'Property Type',
      stayTypeLabel: 'Stay Type',
      purchaseBudgetLabel: 'Purchase Budget',
      monthlyBudgetLabel: 'Monthly Budget',
      configurationLabel: 'Configuration',
      furnishingLabel: 'Furnishing',
      preferenceLabel: 'Preference',
      keywordLabel: 'Landmark / Keyword',
      keywordPlaceholder: 'e.g., BVM, Mota Bazaar...',
      searchButton: 'Search',
      anyBudget: 'Any Budget',
      allTypes: 'All Types',
      allRoomsPg: 'All Rooms & PG',
      anyBhk: 'Any BHK',
      anyFurnishing: 'Any Furnishing',
      studentsAndPros: 'Students & Professionals',
      studentFriendlyOnly: 'Student Friendly Only',
      categoryEyebrow: 'Explore by Purpose · Clear Category Separation',
      categoryTitle: 'Browse Verified Properties by Category',
      showAllLocalities: 'Show all Anand localities',
      tabBuy: 'Buy Properties',
      tabRent: 'Rent Properties',
      tabHostels: 'Hostels',
      tabPgs: 'PGs',
      tabRooms: 'Rooms',
      viewAllBuy: 'View All Buy Properties',
      viewAllRent: 'View All Rentals',
      viewAllHostels: 'View All Hostels',
      viewAllPgs: 'View All PGs',
      viewAllRooms: 'View All Single Rooms',
      featuredTitle: 'Featured Verified Properties',
      featuredSubtitle: 'Popular L3 & L4 verified homes and student stays across Anand · ₹0 brokerage',
      viewAllCount: 'View All',
      whyEyebrow: 'Why Choose ZERO BROKER PROPERTY',
      whyTitle: 'Transparent Real Estate Without Middlemen',
      why1Title: '₹0 Brokerage Fee',
      why1Desc:
        'Buyers, tenants, and property owners deal directly without paying 1-month rent or sale commission.',
      why2Title: 'L0–L4 Verified Listings',
      why2Desc:
        'Every listing clearly displays its verification level from mobile OTP to physical field agent checks.',
      why3Title: 'Protected Owner Privacy',
      why3Desc:
        'Owner identities, phone numbers, and exact unit addresses stay protected until you sign in.',
      why4Title: 'Student & Family Friendly',
      why4Desc:
        'Dedicated discovery for BVM, SPU & Karamsad single rooms, hostels, PGs, and roommate matching.',
      howEyebrow: 'Simple 3-Step Journey',
      howTitle: 'How ZERO BROKER PROPERTY Works',
      stepPrefix: 'STEP',
      how1Title: 'Search by Category & Locality',
      how1Desc:
        'Filter clearly between Buy, Rent, Hostels, PGs, or Single Rooms across Vallabh Vidyanagar, Bakrol, Karamsad, and Anand.',
      how2Title: 'Login to Unlock Owner Details',
      how2Desc:
        'Create a free verified account with mobile OTP to view complete owner specifications, contact info, and enquiry tools.',
      how3Title: 'Visit & Finalize Directly',
      how3Desc:
        'Send enquiries, book visit slots directly with homeowners, and close your deal with ₹0 brokerage.',
      ctaAudience: 'For Homeowners, Landlords & PG Operators',
      ctaTitle: 'Have a Flat, House, Room or PG in Anand? List It Free.',
      ctaDesc:
        'Reach genuine buyers, working families, and university students directly. Control visit timings, track enquiries, and keep 100% of your rent or sale value.',
      noBrokerPolicy: 'No-Broker Policy',
      listPropertyFree: 'List Property Free',
    },
    card: {
      zeroBrokerage: 'Zero Brokerage',
      viewDetails: 'View Details',
      bed: 'Bed',
      bath: 'Bath',
      bhk: 'BHK',
      sqft: 'sq.ft',
      saleBadge: 'FOR SALE',
      rentBadge: 'FOR RENT',
      hostelBadge: 'HOSTEL',
      pgBadge: 'PG',
      roomBadge: 'SINGLE ROOM',
      saveListing: 'Save listing',
      removeSaved: 'Remove from saved listings',
    },
    browse: {
      eyebrow: 'ZERO BROKER PROPERTY · Direct Owner Discovery',
      defaultTitle: 'Explore Properties Without Brokerage',
      defaultSubtitle:
        'Zero-brokerage flats, houses, rooms, PGs, and commercial shops direct from owners in Anand.',
      buyTitle: 'Find Properties for Sale in Anand',
      buySubtitle: 'Flats and independent houses for sale directly from owners — zero buyer brokerage.',
      rentTitle: 'Find Rental Properties in Anand',
      rentSubtitle:
        'Direct landlord rentals across Vallabh Vidyanagar, Bakrol, Sardar Ganj & Ganesh Chowkdi.',
      roomTitle: 'Find Single Rooms and Accommodation in Anand',
      roomSubtitle:
        'Private student and professional rooms within walking distance of BVM, SPU & ADIT.',
      pgTitle: 'Find Rooms and PG Accommodation in Anand',
      pgSubtitle:
        'Twin & triple sharing PG hostels with transparent meal plans and live bed availability.',
      filtersButton: 'Filters',
      saveSearch: 'Save Search',
      sortFeatured: 'Sort: Featured',
      sortPriceAsc: 'Price: Low to High',
      sortPriceDesc: 'Price: High to Low',
      sortVerified: 'Highest Verification',
      showingPrefix: 'Showing',
      propertySingular: 'verified property',
      propertyPlural: 'verified properties',
      emptyTitle: 'No properties match your selected filters',
      emptyDesc:
        'Try broadening your budget range or selecting All Anand Localities to view available owner-direct listings.',
      resetFilters: 'Reset All Filters',
    },
    filters: {
      title: 'Filters',
      clearAll: 'Clear all',
      searchKeyword: 'Search Keyword',
      keywordPlaceholder: 'Mota Bazaar, BVM, PROP-1001...',
      listingIntent: 'Listing Intent',
      all: 'All',
      rent: 'Rent',
      buy: 'Buy',
      room: 'Room',
      pg: 'PG',
      locality: 'Locality (Anand)',
      allLocalities: 'All Anand Localities',
      propertyType: 'Property Type',
      allPropertyTypes: 'All Property Types',
      budgetRange: 'Budget Range (₹)',
      minPlaceholder: 'Min ₹',
      maxPlaceholder: 'Max ₹',
      bedrooms: 'Bedrooms',
      any: 'Any',
      furnishing: 'Furnishing',
      verificationTier: 'Minimum Verification Level',
      anyTier: 'Any Verification Tier',
      studentOnly: 'Student-friendly listings only',
      amenities: 'Amenities',
    },
    details: {
      backToResults: 'Back to results',
      saved: 'Saved',
      saveListing: 'Save Listing',
      reportListing: 'Report Listing',
      zeroBrokerage: 'Zero Brokerage',
      loginExactAddress: '(Login for exact address)',
      monthlyRent: 'Monthly Rent',
      salePrice: 'Sale Price',
      securityDeposit: 'Security Deposit',
      notApplicable: 'Not Applicable',
      configuration: 'Configuration',
      carpetArea: 'Carpet Area',
      keySpecs: 'Key Property Specifications',
      furnishingStatus: 'Furnishing Status',
      availability: 'Availability',
      brokerageFee: 'Brokerage Fee',
      zeroFeeLabel: '₹0 (Zero Fee)',
      lockedNotice:
        'Floor details, owner preferences, exact street address & house rules are locked until login.',
      unlockSpecs: 'Unlock Specifications →',
      descriptionTitle: 'Property Description & Owner Notes',
      lockedDescription:
        'Detailed property notes and owner terms are visible exclusively to signed-in users.',
      loginToRead: 'Login to Read',
      amenitiesTitle: 'Amenities Included',
      houseRulesTitle: 'House Rules & Terms',
      locationProximityTitle: 'Location & Campus Proximity',
      connectOwnerTitle: 'Connect Directly With The Property Owner',
      connectOwnerSubtitle:
        'Login to view owner details, send enquiries and book property visits.',
      loginCta: 'Login',
      sendEnquiry: 'Send Enquiry',
      bookVisit: 'Book Visit',
      noBrokerFooter:
        'Strictly No-Broker Platform · Owner details are protected to prevent spam and unauthorized broker solicitation.',
      similarTitle: 'Similar Verified Properties in Anand',
    },
    auth: {
      signInTitle: 'Sign In to Your Account',
      signInSubtitle:
        'Enter your registered 10-digit mobile number and password, or use one-click demo login on the right to explore any portal.',
      emailLabel: 'Email Address',
      mobileLabel: '10-Digit Mobile Number',
      passwordLabel: 'Password',
      signInButton: 'Sign In with Mobile & Password',
      verifying: 'Verifying Credentials...',
      noAccountPrompt: "Don't have an account?",
      signUpLink: 'Sign up',
      alreadyAccountPrompt: 'Already have an account? Login →',
      createAccountTitle: 'Create Your Verified Account',
      createAccountSubtitle:
        'Mobile OTP verification is mandatory to keep bots and fake broker accounts off the platform.',
      createAccountButton: 'Create Verified Seeker Account',
      signUpSuccessTitle: 'You signed up successfully!',
      signUpSuccessSubtitle: 'Welcome, {name}! Click Management anytime to open your portal.',
    },
    footer: {
      tagline:
        'Direct owner-to-customer property discovery. Buy, sell, or rent verified homes, student rooms, and PGs across Anand & Vallabh Vidyanagar with zero brokerage.',
      col1: 'Buy, Sell & Rent',
      col2: 'Trust & Transparency',
      col3: 'Account & Legal',
      buyProperty: 'Buy Property',
      rentProperty: 'Rent Property',
      findRoom: 'Find a Room',
      findPg: 'Find a PG',
      findRoommate: 'Find a Roommate',
      sellListProperty: 'Sell / List Property',
      howVerificationWorks: 'How Verification Works',
      noBrokerPolicy: 'No-Broker Policy',
      pricing: 'Pricing',
      faqs: 'FAQs',
      reportProperty: 'Report Property',
      aboutUs: 'About Us',
      contactUs: 'Contact Us',
      privacyPolicy: 'Privacy Policy',
      terms: 'Terms and Conditions',
      sitemap: 'Sitemap',
      login: 'Login',
      register: 'Register',
      copyright: '© 2026 ZERO BROKER PROPERTY · Anand, Gujarat, India',
      bottomTagline: 'Buy | Sell | Rent · Direct Owner-to-Customer Connection',
    },
  },
  gu: {
    nav: {
      browse: 'બ્રાઉઝ કરો',
      buy: 'ખરીદો',
      rent: 'ભાડે',
      roomsPg: 'રૂમ અને PG',
      roommates: 'રૂમમેટ્સ',
      login: 'લૉગિન',
      logout: 'લૉગઆઉટ',
      listProperty: 'પ્રોપર્ટી લિસ્ટ કરો',
      listPropertyMobile: 'પ્રોપર્ટી લિસ્ટ કરો (₹0 બ્રોકરેજ)',
      management: 'મેનેજમેન્ટ',
      manageShort: 'મેનેજ',
      goToManagement: 'મેનેજમેન્ટમાં જાઓ',
      mobileManageHint: 'તમે અહીંથી તમારું એકાઉન્ટ અને પ્રોપર્ટી મેનેજ કરી શકો છો',
      languageLabel: 'ભાષા',
      chooseLanguage: 'ભાષા પસંદ કરો',
    },
    breadcrumbs: {
      home: 'હોમ',
    },
    home: {
      heroEyebrow: 'આણંદ અને વલ્લભ વિદ્યાનગર · ૧૦૦% માલિક સાથે સીધો સંપર્ક',
      heroTitlePrefix: 'તમારી પસંદની પ્રોપર્ટી શોધો.',
      heroTitleAccent: 'સીધા માલિક પાસેથી.',
      heroSubtitle:
        'દલાલ વગર ઘર ખરીદો, ભાડે લો અથવા રૂમ શોધો. આણંદમાં ₹0 કમિશન સાથે પ્રોપર્ટી જુઓ અને સીધા માલિકનો સંપર્ક કરો.',
      exploreAll: 'બધી લિસ્ટિંગ્સ જુઓ',
      exploreShort: 'બધી લિસ્ટિંગ',
      listFree: 'તમારી પ્રોપર્ટી ફ્રી લિસ્ટ કરો',
      listFreeShort: 'ફ્રી લિસ્ટ કરો',
      heroBadgeTitle: 'ઝીરો બ્રોકરેજ વચન',
      heroBadgeSubtitle: 'આણંદમાં ચકાસાયેલ ઘરો, રૂમ અને PG',
      verifiedTag: 'L0–L4 ચકાસાયેલ',
      searchTabBuy: 'ખરીદો',
      searchTabRent: 'ભાડે',
      searchTabRoomsPg: 'રૂમ અને PG',
      searchHintBuy: 'સીધું ઘરમાલિક વેચાણ · ₹0 ખરીદદાર કમિશન',
      searchHintRent: 'મકાનમાલિક પાસેથી સીધા ફ્લેટ, ઘર અને દુકાનો',
      searchHintRoomsPg: 'BVM, SPU અને કરમસદ નજીક સિંગલ રૂમ, PG અને હોસ્ટેલ',
      locationLabel: 'વિસ્તાર (આણંદ)',
      allAnandLocalities: 'આણંદના બધા વિસ્તારો',
      propertyTypeLabel: 'પ્રોપર્ટી પ્રકાર',
      stayTypeLabel: 'રહેઠાણ પ્રકાર',
      purchaseBudgetLabel: 'ખરીદ બજેટ',
      monthlyBudgetLabel: 'માસિક બજેટ',
      configurationLabel: 'રૂપરેખા (BHK)',
      furnishingLabel: 'ફર્નિશિંગ',
      preferenceLabel: 'પસંદગી',
      keywordLabel: 'લેન્ડમાર્ક / કીવર્ડ',
      keywordPlaceholder: 'દા.ત., BVM, મોટા બજાર...',
      searchButton: 'શોધો',
      anyBudget: 'કોઈપણ બજેટ',
      allTypes: 'બધા પ્રકાર',
      allRoomsPg: 'બધા રૂમ અને PG',
      anyBhk: 'કોઈપણ BHK',
      anyFurnishing: 'કોઈપણ ફર્નિશિંગ',
      studentsAndPros: 'વિદ્યાર્થીઓ અને નોકરીયાત',
      studentFriendlyOnly: 'માત્ર વિદ્યાર્થી-મૈત્રીપૂર્ણ',
      categoryEyebrow: 'જરૂરિયાત મુજબ શોધો · સ્પષ્ટ કેટેગરી વિભાજન',
      categoryTitle: 'કેટેગરી મુજબ ચકાસાયેલ પ્રોપર્ટી જુઓ',
      showAllLocalities: 'આણંદના બધા વિસ્તારો બતાવો',
      tabBuy: 'ખરીદી માટે',
      tabRent: 'ભાડા માટે',
      tabHostels: 'હોસ્ટેલ',
      tabPgs: 'PG',
      tabRooms: 'સિંગલ રૂમ',
      viewAllBuy: 'ખરીદીની બધી પ્રોપર્ટી જુઓ',
      viewAllRent: 'ભાડાની બધી પ્રોપર્ટી જુઓ',
      viewAllHostels: 'બધી હોસ્ટેલ જુઓ',
      viewAllPgs: 'બધા PG જુઓ',
      viewAllRooms: 'બધા સિંગલ રૂમ જુઓ',
      featuredTitle: 'ખાસ ચકાસાયેલ પ્રોપર્ટીઝ',
      featuredSubtitle: 'આણંદમાં લોકપ્રિય L3 અને L4 ચકાસાયેલ ઘરો અને સ્ટુડન્ટ સ્ટે · ₹0 બ્રોકરેજ',
      viewAllCount: 'બધું જુઓ',
      whyEyebrow: 'ZERO BROKER PROPERTY કેમ પસંદ કરવું?',
      whyTitle: 'દલાલ વગર પારદર્શક રિયલ એસ્ટેટ',
      why1Title: '₹0 બ્રોકરેજ ફી',
      why1Desc:
        'ખરીદદારો, ભાડૂઆતો અને પ્રોપર્ટી માલિકો ૧ મહિનાનું ભાડું કે કમિશન ચૂકવ્યા વિના સીધો વ્યવહાર કરે છે.',
      why2Title: 'L0–L4 ચકાસાયેલ લિસ્ટિંગ્સ',
      why2Desc:
        'દરેક લિસ્ટિંગ મોબાઇલ OTP થી લઈને ફિલ્ડ એજન્ટ મુલાકાત સુધીની સ્પષ્ટ ચકાસણી સ્તર દર્શાવે છે.',
      why3Title: 'માલિકની ગોપનીયતા સુરક્ષિત',
      why3Desc:
        'લૉગિન ન કરો ત્યાં સુધી માલિકનું નામ, ફોન નંબર અને ચોક્કસ સરનામું સુરક્ષિત રહે છે.',
      why4Title: 'વિદ્યાર્થી અને પરિવાર માટે યોગ્ય',
      why4Desc:
        'BVM, SPU અને કરમસદ નજીક સિંગલ રૂમ, હોસ્ટેલ, PG અને રૂમમેટ શોધવા માટે ખાસ સુવિધા.',
      howEyebrow: 'સરળ ૩-પગલાંની પ્રક્રિયા',
      howTitle: 'ZERO BROKER PROPERTY કેવી રીતે કામ કરે છે',
      stepPrefix: 'પગલું',
      how1Title: 'કેટેગરી અને વિસ્તાર મુજબ શોધો',
      how1Desc:
        'વલ્લભ વિદ્યાનગર, બાકરોલ, કરમસદ અને આણંદમાં ખરીદી, ભાડે, હોસ્ટેલ, PG કે સિંગલ રૂમ ફિલ્ટર કરો.',
      how2Title: 'માલિકની વિગતો જોવા લૉગિન કરો',
      how2Desc:
        'મોબાઇલ OTP સાથે ફ્રી એકાઉન્ટ બનાવો અને માલિકની વિગતો, સંપર્ક તથા પૂછપરછ સુવિધા મેળવો.',
      how3Title: 'સીધી મુલાકાત અને સોદો પૂર્ણ કરો',
      how3Desc:
        'માલિકને સીધી પૂછપરછ મોકલો, વિઝિટ સ્લોટ બુક કરો અને ₹0 બ્રોકરેજ સાથે સોદો પાકો કરો.',
      ctaAudience: 'ઘરમાલિકો, મકાનમાલિકો અને PG સંચાલકો માટે',
      ctaTitle: 'આણંદમાં ફ્લેટ, ઘર, રૂમ કે PG છે? ફ્રી લિસ્ટ કરો.',
      ctaDesc:
        'ખરા ખરીદદારો, પરિવારો અને યુનિવર્સિટીના વિદ્યાર્થીઓ સુધી સીધા પહોંચો. વિઝિટ સમય નિયંત્રિત કરો અને ૧૦૦% રકમ રાખો.',
      noBrokerPolicy: 'નો-બ્રોકર પોલિસી',
      listPropertyFree: 'ફ્રી પ્રોપર્ટી લિસ્ટ કરો',
    },
    card: {
      zeroBrokerage: 'ઝીરો બ્રોકરેજ',
      viewDetails: 'વિગતો જુઓ',
      bed: 'બેડ',
      bath: 'બાથ',
      bhk: 'BHK',
      sqft: 'ચો.ફૂટ',
      saleBadge: 'વેચાણ માટે',
      rentBadge: 'ભાડે માટે',
      hostelBadge: 'હોસ્ટેલ',
      pgBadge: 'PG',
      roomBadge: 'સિંગલ રૂમ',
      saveListing: 'લિસ્ટિંગ સાચવો',
      removeSaved: 'સાચવેલમાંથી દૂર કરો',
    },
    browse: {
      eyebrow: 'ZERO BROKER PROPERTY · સીધા માલિક દ્વારા',
      defaultTitle: 'દલાલી વગર પ્રોપર્ટી શોધો',
      defaultSubtitle:
        'આણંદમાં માલિકો પાસેથી સીધા ₹0 બ્રોકરેજ ફ્લેટ, ઘર, રૂમ, PG અને દુકાનો.',
      buyTitle: 'આણંદમાં વેચાણ માટે પ્રોપર્ટી શોધો',
      buySubtitle: 'માલિકો પાસેથી સીધા વેચાણ માટે ફ્લેટ અને સ્વતંત્ર ઘરો — ₹0 બ્રોકરેજ.',
      rentTitle: 'આણંદમાં ભાડાની પ્રોપર્ટી શોધો',
      rentSubtitle:
        'વલ્લભ વિદ્યાનગર, બાકરોલ, સરદાર ગંજ અને ગણેશ ચોકડીમાં સીધા મકાનમાલિકના ભાડાનાં ઘરો.',
      roomTitle: 'આણંદમાં સિંગલ રૂમ શોધો',
      roomSubtitle: 'BVM, SPU અને ADIT થી ચાલીને જવાય તેવા અંતરે પ્રાઇવેટ રૂમ.',
      pgTitle: 'આણંદમાં રૂમ અને PG રહેઠાણ શોધો',
      pgSubtitle: 'પારદર્શક ભોજન યોજના અને ઉપલબ્ધ બેડ સાથે ટ્વિન અને ટ્રિપલ શેરિંગ PG હોસ્ટેલ.',
      filtersButton: 'ફિલ્ટર્સ',
      saveSearch: 'શોધ સાચવો',
      sortFeatured: 'ક્રમ: ખાસ પસંદગી',
      sortPriceAsc: 'કિંમત: ઓછીથી વધુ',
      sortPriceDesc: 'કિંમત: વધુથી ઓછી',
      sortVerified: 'સૌથી વધુ ચકાસાયેલ',
      showingPrefix: 'બતાવી રહ્યું છે:',
      propertySingular: 'ચકાસાયેલ પ્રોપર્ટી',
      propertyPlural: 'ચકાસાયેલ પ્રોપર્ટીઝ',
      emptyTitle: 'પસંદ કરેલ ફિલ્ટર્સ મુજબ કોઈ પ્રોપર્ટી મળી નથી',
      emptyDesc:
        'ઉપલબ્ધ માલિક-સીધી લિસ્ટિંગ્સ જોવા માટે બજેટ વધારો અથવા આણંદના બધા વિસ્તારો પસંદ કરો.',
      resetFilters: 'બધા ફિલ્ટર્સ રીસેટ કરો',
    },
    filters: {
      title: 'ફિલ્ટર્સ',
      clearAll: 'બધું સાફ કરો',
      searchKeyword: 'કીવર્ડ શોધો',
      keywordPlaceholder: 'મોટા બજાર, BVM, PROP-1001...',
      listingIntent: 'પ્રોપર્ટી હેતુ',
      all: 'બધું',
      rent: 'ભાડે',
      buy: 'ખરીદો',
      room: 'રૂમ',
      pg: 'PG',
      locality: 'વિસ્તાર (આણંદ)',
      allLocalities: 'આણંદના બધા વિસ્તારો',
      propertyType: 'પ્રોપર્ટી પ્રકાર',
      allPropertyTypes: 'બધા પ્રોપર્ટી પ્રકારો',
      budgetRange: 'બજેટ રેન્જ (₹)',
      minPlaceholder: 'ઓછામાં ઓછું ₹',
      maxPlaceholder: 'વધુમાં વધુ ₹',
      bedrooms: 'બેડરૂમ',
      any: 'કોઈપણ',
      furnishing: 'ફર્નિશિંગ',
      verificationTier: 'ન્યૂનતમ ચકાસણી સ્તર',
      anyTier: 'કોઈપણ સ્તર',
      studentOnly: 'માત્ર વિદ્યાર્થી-મૈત્રીપૂર્ણ લિસ્ટિંગ્સ',
      amenities: 'સુવિધાઓ',
    },
    details: {
      backToResults: 'પરિણામો પર પાછા જાઓ',
      saved: 'સાચવેલ',
      saveListing: 'સાચવો',
      reportListing: 'રિપોર્ટ કરો',
      zeroBrokerage: 'ઝીરો બ્રોકરેજ',
      loginExactAddress: '(ચોક્કસ સરનામાં માટે લૉગિન કરો)',
      monthlyRent: 'માસિક ભાડું',
      salePrice: 'વેચાણ કિંમત',
      securityDeposit: 'સિક્યુરિટી ડિપોઝિટ',
      notApplicable: 'લાગુ પડતું નથી',
      configuration: 'રૂપરેખા',
      carpetArea: 'કાર્પેટ એરિયા',
      keySpecs: 'પ્રોપર્ટીની મુખ્ય વિગતો',
      furnishingStatus: 'ફર્નિશિંગ સ્થિતિ',
      availability: 'ઉપલબ્ધતા',
      brokerageFee: 'બ્રોકરેજ ફી',
      zeroFeeLabel: '₹0 (કોઈ ફી નહીં)',
      lockedNotice:
        'માળની વિગતો, માલિકની પસંદગી, ચોક્કસ સરનામું અને ઘરના નિયમો લૉગિન સુધી સુરક્ષિત છે.',
      unlockSpecs: 'વિગતો અનલૉક કરો →',
      descriptionTitle: 'પ્રોપર્ટી વર્ણન અને માલિક નોંધ',
      lockedDescription: 'વિગતવાર વર્ણન અને શરતો માત્ર લૉગિન કરેલ વપરાશકર્તાઓને જ દેખાય છે.',
      loginToRead: 'વાંચવા માટે લૉગિન કરો',
      amenitiesTitle: 'ઉપલબ્ધ સુવિધાઓ',
      houseRulesTitle: 'ઘરના નિયમો અને શરતો',
      locationProximityTitle: 'વિસ્તાર અને કેમ્પસ નજીકતા',
      connectOwnerTitle: 'પ્રોપર્ટી માલિક સાથે સીધો સંપર્ક કરો',
      connectOwnerSubtitle:
        'માલિકની વિગતો જોવા, પૂછપરછ મોકલવા અને વિઝિટ બુક કરવા માટે લૉગિન કરો.',
      loginCta: 'લૉગિન',
      sendEnquiry: 'પૂછપરછ મોકલો',
      bookVisit: 'વિઝિટ બુક કરો',
      noBrokerFooter:
        'સખત નો-બ્રોકર પ્લેટફોર્મ · સ્પામ અટકાવવા માટે માલિકની વિગતો સુરક્ષિત રાખવામાં આવે છે.',
      similarTitle: 'આણંદમાં આવી જ ચકાસાયેલ પ્રોપર્ટીઝ',
    },
    auth: {
      signInTitle: 'તમારા એકાઉન્ટમાં સાઇન ઇન કરો',
      signInSubtitle:
        'તમારો રજિસ્ટર્ડ ૧૦-અંકનો મોબાઇલ નંબર અને પાસવર્ડ દાખલ કરો અથવા જમણી બાજુથી ડેમો લૉગિન વાપરો.',
      emailLabel: 'ઈમેલ સરનામું',
      mobileLabel: '૧૦-અંકનો મોબાઇલ નંબર',
      passwordLabel: 'પાસવર્ડ',
      signInButton: 'મોબાઇલ નંબર અને પાસવર્ડથી સાઇન ઇન કરો',
      verifying: 'ચકાસણી ચાલુ છે...',
      noAccountPrompt: 'એકાઉન્ટ નથી?',
      signUpLink: 'સાઇન અપ કરો',
      alreadyAccountPrompt: 'પહેલેથી એકાઉન્ટ છે? લૉગિન કરો →',
      createAccountTitle: 'તમારું ચકાસાયેલ એકાઉન્ટ બનાવો',
      createAccountSubtitle:
        'નકલી બ્રોકર એકાઉન્ટ્સ રોકવા માટે મોબાઇલ OTP ચકાસણી ફરજિયાત છે.',
      createAccountButton: 'ચકાસાયેલ સીકર એકાઉન્ટ બનાવો',
      signUpSuccessTitle: 'તમારું સાઇન અપ સફળતાપૂર્વક પૂર્ણ થયું!',
      signUpSuccessSubtitle: 'સ્વાગત છે, {name}! તમારું પોર્ટલ ખોલવા ગમે ત્યારે મેનેજમેન્ટ પર ક્લિક કરો.',
    },
    footer: {
      tagline:
        'માલિકથી ગ્રાહક સુધી સીધી પ્રોપર્ટી શોધ. આણંદ અને વલ્લભ વિદ્યાનગરમાં ઝીરો બ્રોકરેજ સાથે ઘર, રૂમ અને PG ખરીદો કે ભાડે લો.',
      col1: 'ખરીદી, વેચાણ અને ભાડે',
      col2: 'વિશ્વાસ અને પારદર્શિતા',
      col3: 'એકાઉન્ટ અને કાયદેસર',
      buyProperty: 'પ્રોપર્ટી ખરીદો',
      rentProperty: 'પ્રોપર્ટી ભાડે લો',
      findRoom: 'રૂમ શોધો',
      findPg: 'PG શોધો',
      findRoommate: 'રૂમમેટ શોધો',
      sellListProperty: 'પ્રોપર્ટી વેચો / લિસ્ટ કરો',
      howVerificationWorks: 'ચકાસણી કેવી રીતે થાય છે',
      noBrokerPolicy: 'નો-બ્રોકર પોલિસી',
      pricing: 'કિંમત',
      faqs: 'પ્રશ્નોત્તરી (FAQs)',
      reportProperty: 'પ્રોપર્ટી રિપોર્ટ કરો',
      aboutUs: 'અમારા વિશે',
      contactUs: 'સંપર્ક કરો',
      privacyPolicy: 'પ્રાઇવસી પોલિસી',
      terms: 'નિયમો અને શરતો',
      sitemap: 'સાઇટમેપ',
      login: 'લૉગિન',
      register: 'રજિસ્ટર',
      copyright: '© 2026 ZERO BROKER PROPERTY · આણંદ, ગુજરાત, ભારત',
      bottomTagline: 'ખરીદો | વેચો | ભાડે · માલિક અને ગ્રાહકનો સીધો સંપર્ક',
    },
  },
  hi: {
    nav: {
      browse: 'ब्राउज़ करें',
      buy: 'खरीदें',
      rent: 'किराए पर',
      roomsPg: 'रूम और PG',
      roommates: 'रूममेट्स',
      login: 'लॉगिन',
      logout: 'लॉगआउट',
      listProperty: 'प्रॉपर्टी लिस्ट करें',
      listPropertyMobile: 'प्रॉपर्टी लिस्ट करें (₹0 ब्रोकरेज)',
      management: 'प्रबंधन',
      manageShort: 'प्रबंधित',
      goToManagement: 'प्रबंधन पर जाएं',
      mobileManageHint: 'आप यहाँ से अपना खाता और प्रॉपर्टी प्रबंधित कर सकते हैं',
      languageLabel: 'भाषा',
      chooseLanguage: 'भाषा चुनें',
    },
    breadcrumbs: {
      home: 'होम',
    },
    home: {
      heroEyebrow: 'आणंद और वल्लभ विद्यानगर · 100% मालिक से सीधा संपर्क',
      heroTitlePrefix: 'अपनी परफेक्ट प्रॉपर्टी खोजें।',
      heroTitleAccent: 'सीधे मालिकों से।',
      heroSubtitle:
        'बिना किसी ब्रोकर के घर खरीदें, किराए पर लें या कमरा खोजें। आणंद में शून्य कमीशन के साथ प्रॉपर्टी देखें और सीधे मालिक से जुड़ें।',
      exploreAll: 'सभी प्रॉपर्टी देखें',
      exploreShort: 'सभी लिस्टिंग',
      listFree: 'अपनी प्रॉपर्टी मुफ्त लिस्ट करें',
      listFreeShort: 'मुफ्त लिस्ट करें',
      heroBadgeTitle: 'ज़ीरो ब्रोकरेज वादा',
      heroBadgeSubtitle: 'आणंद में सत्यापित घर, कमरे और PG',
      verifiedTag: 'L0–L4 सत्यापित',
      searchTabBuy: 'खरीदें',
      searchTabRent: 'किराए पर',
      searchTabRoomsPg: 'रूम और PG',
      searchHintBuy: 'सीधी घरमालिक बिक्री · ₹0 खरीदार कमीशन',
      searchHintRent: 'मकान मालिकों से सीधे फ्लैट, घर और दुकानें',
      searchHintRoomsPg: 'BVM, SPU और करमसद के पास सिंगल रूम, PG और हॉस्टल',
      locationLabel: 'लोकेशन (आणंद)',
      allAnandLocalities: 'आणंद के सभी इलाके',
      propertyTypeLabel: 'प्रॉपर्टी प्रकार',
      stayTypeLabel: 'स्टे प्रकार',
      purchaseBudgetLabel: 'खरीद बजट',
      monthlyBudgetLabel: 'मासिक बजट',
      configurationLabel: 'कॉन्फ़िगरेशन',
      furnishingLabel: 'फर्निशिंग',
      preferenceLabel: 'पसंद',
      keywordLabel: 'लैंडमार्क / कीवर्ड',
      keywordPlaceholder: 'जैसे, BVM, मोटा बाज़ार...',
      searchButton: 'खोजें',
      anyBudget: 'कोई भी बजट',
      allTypes: 'सभी प्रकार',
      allRoomsPg: 'सभी रूम और PG',
      anyBhk: 'कोई भी BHK',
      anyFurnishing: 'कोई भी फर्निशिंग',
      studentsAndPros: 'छात्र और प्रोफेशनल्स',
      studentFriendlyOnly: 'केवल छात्रों के लिए उपयुक्त',
      categoryEyebrow: 'जरूरत के अनुसार खोजें · स्पष्ट श्रेणी विभाजन',
      categoryTitle: 'श्रेणी के अनुसार सत्यापित प्रॉपर्टी देखें',
      showAllLocalities: 'आणंद के सभी इलाके दिखाएं',
      tabBuy: 'खरीदने के लिए',
      tabRent: 'किराए के लिए',
      tabHostels: 'हॉस्टल',
      tabPgs: 'PG',
      tabRooms: 'सिंगल रूम',
      viewAllBuy: 'सभी खरीद प्रॉपर्टी देखें',
      viewAllRent: 'सभी किराया प्रॉपर्टी देखें',
      viewAllHostels: 'सभी हॉस्टल देखें',
      viewAllPgs: 'सभी PG देखें',
      viewAllRooms: 'सभी सिंगल रूम देखें',
      featuredTitle: 'प्रमुख सत्यापित प्रॉपर्टीज़',
      featuredSubtitle: 'आणंद में लोकप्रिय L3 और L4 सत्यापित घर और छात्र आवास · ₹0 ब्रोकरेज',
      viewAllCount: 'सभी देखें',
      whyEyebrow: 'ZERO BROKER PROPERTY क्यों चुनें',
      whyTitle: 'बिचौलियों के बिना पारदर्शी रियल एस्टेट',
      why1Title: '₹0 ब्रोकरेज शुल्क',
      why1Desc:
        'खरीदार, किराएदार और प्रॉपर्टी मालिक बिना 1 महीने का किराया या कमीशन दिए सीधे डील करते हैं।',
      why2Title: 'L0–L4 सत्यापित लिस्टिंग्स',
      why2Desc:
        'हर लिस्टिंग मोबाइल OTP से लेकर फील्ड एजेंट जांच तक अपना सत्यापन स्तर स्पष्ट दिखाती है।',
      why3Title: 'मालिक की गोपनीयता सुरक्षित',
      why3Desc:
        'साइन इन करने तक मालिक का नाम, फोन नंबर और सटीक पता पूरी तरह सुरक्षित रहता है।',
      why4Title: 'छात्र और परिवार के अनुकूल',
      why4Desc:
        'BVM, SPU और करमसद के पास सिंगल रूम, हॉस्टल, PG और रूममेट खोजने की खास सुविधा।',
      howEyebrow: 'आसान 3-चरणीय प्रक्रिया',
      howTitle: 'ZERO BROKER PROPERTY कैसे काम करता है',
      stepPrefix: 'चरण',
      how1Title: 'श्रेणी और इलाके से खोजें',
      how1Desc:
        'वल्लभ विद्यानगर, बाकरोल, करमसद और आणंद में खरीदें, किराए पर लें, हॉस्टल, PG या सिंगल रूम फ़िल्टर करें।',
      how2Title: 'मालिक का विवरण देखने के लिए लॉगिन करें',
      how2Desc:
        'मोबाइल OTP से मुफ्त खाता बनाएं और मालिक का विवरण, संपर्क जानकारी व पूछताछ सुविधा पाएं।',
      how3Title: 'विज़िट करें और सीधे डील पक्की करें',
      how3Desc:
        'सीधे घरमालिक को पूछताछ भेजें, विज़िट स्लॉट बुक करें और ₹0 ब्रोकरेज पर डील फाइनल करें।',
      ctaAudience: 'घरमालिकों, मकान मालिकों और PG संचालकों के लिए',
      ctaTitle: 'आणंद में फ्लैट, घर, रूम या PG है? मुफ्त लिस्ट करें।',
      ctaDesc:
        'असली खरीदारों, परिवारों और छात्रों तक सीधे पहुँचें। विज़िट समय नियंत्रित करें और 100% मूल्य अपने पास रखें।',
      noBrokerPolicy: 'नो-ब्रोकर पॉलिसी',
      listPropertyFree: 'मुफ्त प्रॉपर्टी लिस्ट करें',
    },
    card: {
      zeroBrokerage: 'ज़ीरो ब्रोकरेज',
      viewDetails: 'विवरण देखें',
      bed: 'बेड',
      bath: 'बाथ',
      bhk: 'BHK',
      sqft: 'वर्ग फुट',
      saleBadge: 'बिक्री के लिए',
      rentBadge: 'किराए के लिए',
      hostelBadge: 'हॉस्टल',
      pgBadge: 'PG',
      roomBadge: 'सिंगल रूम',
      saveListing: 'लिस्टिंग सेव करें',
      removeSaved: 'सेव लिस्टिंग से हटाएं',
    },
    browse: {
      eyebrow: 'ZERO BROKER PROPERTY · सीधा मालिक संपर्क',
      defaultTitle: 'बिना ब्रोकरेज के प्रॉपर्टी खोजें',
      defaultSubtitle:
        'आणंद में मालिकों से सीधे ₹0 ब्रोकरेज फ्लैट, घर, कमरे, PG और दुकानें।',
      buyTitle: 'आणंद में बिक्री के लिए प्रॉपर्टी खोजें',
      buySubtitle: 'मालिकों से सीधे बिक्री के लिए फ्लैट और स्वतंत्र घर — शून्य ब्रोकरेज।',
      rentTitle: 'आणंद में किराए की प्रॉपर्टी खोजें',
      rentSubtitle:
        'वल्लभ विद्यानगर, बाकरोल, सरदार गंज और गणेश चौकड़ी में सीधे मकान मालिक के किराए के घर।',
      roomTitle: 'आणंद में सिंगल रूम खोजें',
      roomSubtitle: 'BVM, SPU और ADIT से पैदल दूरी पर प्राइवेट छात्र और प्रोफेशनल कमरे।',
      pgTitle: 'आणंद में रूम और PG आवास खोजें',
      pgSubtitle: 'पारदर्शी मील प्लान और लाइव बेड उपलब्धता के साथ ट्विन और ट्रिपल शेयरिंग PG।',
      filtersButton: 'फ़िल्टर',
      saveSearch: 'सर्च सेव करें',
      sortFeatured: 'क्रम: प्रमुख',
      sortPriceAsc: 'कीमत: कम से अधिक',
      sortPriceDesc: 'कीमत: अधिक से कम',
      sortVerified: 'उच्चतम सत्यापन',
      showingPrefix: 'दिखा रहा है:',
      propertySingular: 'सत्यापित प्रॉपर्टी',
      propertyPlural: 'सत्यापित प्रॉपर्टीज़',
      emptyTitle: 'चयनित फ़िल्टर से कोई प्रॉपर्टी मेल नहीं खाती',
      emptyDesc:
        'उपलब्ध मालिक-सीधी लिस्टिंग देखने के लिए अपना बजट बढ़ाएं या सभी आणंद इलाके चुनें।',
      resetFilters: 'सभी फ़िल्टर रीसेट करें',
    },
    filters: {
      title: 'फ़िल्टर',
      clearAll: 'सभी साफ़ करें',
      searchKeyword: 'कीवर्ड खोजें',
      keywordPlaceholder: 'मोटा बाज़ार, BVM, PROP-1001...',
      listingIntent: 'प्रॉपर्टी उद्देश्य',
      all: 'सभी',
      rent: 'किराया',
      buy: 'खरीदें',
      room: 'रूम',
      pg: 'PG',
      locality: 'इलाका (आणंद)',
      allLocalities: 'आणंद के सभी इलाके',
      propertyType: 'प्रॉपर्टी प्रकार',
      allPropertyTypes: 'सभी प्रॉपर्टी प्रकार',
      budgetRange: 'बजट रेंज (₹)',
      minPlaceholder: 'न्यूनतम ₹',
      maxPlaceholder: 'अधिकतम ₹',
      bedrooms: 'बेडरूम',
      any: 'कोई भी',
      furnishing: 'फर्निशिंग',
      verificationTier: 'न्यूनतम सत्यापन स्तर',
      anyTier: 'कोई भी सत्यापन स्तर',
      studentOnly: 'केवल छात्र-अनुकूल लिस्टिंग',
      amenities: 'सुविधाएँ',
    },
    details: {
      backToResults: 'परिणामों पर वापस जाएं',
      saved: 'सेव किया गया',
      saveListing: 'लिस्टिंग सेव करें',
      reportListing: 'रिपोर्ट करें',
      zeroBrokerage: 'ज़ीरो ब्रोकरेज',
      loginExactAddress: '(सटीक पते के लिए लॉगिन करें)',
      monthlyRent: 'मासिक किराया',
      salePrice: 'बिक्री मूल्य',
      securityDeposit: 'सिक्योरिटी डिपॉज़िट',
      notApplicable: 'लागू नहीं',
      configuration: 'कॉन्फ़िगरेशन',
      carpetArea: 'कारपेट एरिया',
      keySpecs: 'प्रॉपर्टी की मुख्य विशेषताएँ',
      furnishingStatus: 'फर्निशिंग स्थिति',
      availability: 'उपलब्धता',
      brokerageFee: 'ब्रोकरेज शुल्क',
      zeroFeeLabel: '₹0 (कोई शुल्क नहीं)',
      lockedNotice:
        'फ्लोर विवरण, मालिक की प्राथमिकताएं, सटीक पता और नियम लॉगिन तक सुरक्षित हैं।',
      unlockSpecs: 'विवरण अनलॉक करें →',
      descriptionTitle: 'प्रॉपर्टी विवरण और मालिक नोट्स',
      lockedDescription: 'विस्तृत नोट्स और शर्तें केवल लॉगिन किए गए उपयोगकर्ताओं को दिखती हैं।',
      loginToRead: 'पढ़ने के लिए लॉगिन करें',
      amenitiesTitle: 'उपलब्ध सुविधाएँ',
      houseRulesTitle: 'घर के नियम और शर्तें',
      locationProximityTitle: 'लोकेशन और कैंपस की दूरी',
      connectOwnerTitle: 'प्रॉपर्टी मालिक से सीधे जुड़ें',
      connectOwnerSubtitle:
        'मालिक का विवरण देखने, पूछताछ भेजने और प्रॉपर्टी विज़िट बुक करने के लिए लॉगिन करें।',
      loginCta: 'लॉगिन',
      sendEnquiry: 'पूछताछ भेजें',
      bookVisit: 'विज़िट बुक करें',
      noBrokerFooter:
        'सख्त नो-ब्रोकर प्लेटफ़ॉर्म · स्पैम रोकने के लिए मालिक का विवरण सुरक्षित रखा जाता है।',
      similarTitle: 'आणंद में इसी तरह की सत्यापित प्रॉपर्टीज़',
    },
    auth: {
      signInTitle: 'अपने खाते में साइन इन करें',
      signInSubtitle:
        'अपना पंजीकृत 10-अंकों का मोबाइल नंबर और पासवर्ड दर्ज करें या दाईं ओर से वन-क्लिक डेमो लॉगिन उपयोग करें।',
      emailLabel: 'ईमेल पता',
      mobileLabel: '10-अंकों का मोबाइल नंबर',
      passwordLabel: 'पासवर्ड',
      signInButton: 'मोबाइल नंबर और पासवर्ड से साइन इन करें',
      verifying: 'सत्यापन हो रहा है...',
      noAccountPrompt: 'खाता नहीं है?',
      signUpLink: 'साइन अप करें',
      alreadyAccountPrompt: 'पहले से खाता है? लॉगिन करें →',
      createAccountTitle: 'अपना सत्यापित खाता बनाएं',
      createAccountSubtitle:
        'नकली ब्रोकर खातों को रोकने के लिए मोबाइल OTP सत्यापन अनिवार्य है।',
      createAccountButton: 'सत्यापित सीकर खाता बनाएं',
      signUpSuccessTitle: 'आपका साइन अप सफलतापूर्वक पूरा हुआ!',
      signUpSuccessSubtitle: 'स्वागत है, {name}! अपना पोर्टल खोलने के लिए कभी भी प्रबंधन पर क्लिक करें।',
    },
    footer: {
      tagline:
        'मालिक से ग्राहक तक सीधी प्रॉपर्टी खोज। आणंद और वल्लभ विद्यानगर में शून्य ब्रोकरेज पर घर, रूम और PG खरीदें या किराए पर लें।',
      col1: 'खरीदें, बेचें और किराए पर',
      col2: 'विश्वास और पारदर्शिता',
      col3: 'खाता और कानूनी',
      buyProperty: 'प्रॉपर्टी खरीदें',
      rentProperty: 'किराए पर प्रॉपर्टी',
      findRoom: 'कमरा खोजें',
      findPg: 'PG खोजें',
      findRoommate: 'रूममेट खोजें',
      sellListProperty: 'प्रॉपर्टी बेचें / लिस्ट करें',
      howVerificationWorks: 'सत्यापन कैसे काम करता है',
      noBrokerPolicy: 'नो-ब्रोकर पॉलिसी',
      pricing: 'मूल्य निर्धारण',
      faqs: 'अक्सर पूछे जाने वाले प्रश्न',
      reportProperty: 'प्रॉपर्टी रिपोर्ट करें',
      aboutUs: 'हमारे बारे में',
      contactUs: 'संपर्क करें',
      privacyPolicy: 'गोपनीयता नीति',
      terms: 'नियम और शर्तें',
      sitemap: 'साइटमैप',
      login: 'लॉगिन',
      register: 'रजिस्टर',
      copyright: '© 2026 ZERO BROKER PROPERTY · आणंद, गुजरात, भारत',
      bottomTagline: 'खरीदें | बेचें | किराए पर · मालिक और ग्राहक का सीधा संपर्क',
    },
  },
};
