/**
 * CLINIX AI - Multi-Language Translation System
 * Supports 7 Indian Languages: English, Hindi, Tamil, Telugu, Bengali, Marathi, Kannada.
 * Uses simple, everyday village-accessible vocabulary.
 */

const TRANSLATIONS = {
  // =========================================================================
  // ENGLISH (en)
  // =========================================================================
  en: {
    // Step 1: Language
    step1Title: "Choose your language",
    step1Sub: "Select your preferred language for questions, speech, and medical report",

    // Step 2: Basic details
    step2Title: "Patient Basic Details",
    step2Sub: "Enter patient details to begin the health checkup",
    nameLabel: "Full Name",
    namePlaceholder: "e.g. Rahul Sharma",
    ageLabel: "Age",
    agePlaceholder: "e.g. 28",
    genderLabel: "Gender",
    genderMale: "Male",
    genderFemale: "Female",
    genderOther: "Other",
    mobileLabel: "Mobile Number",
    mobilePlaceholder: "10-digit mobile number",
    emailLabel: "Email (Optional)",
    emailPlaceholder: "name@example.com",
    emailHelp: "for your token & live-status link",

    // Step 3: Choose Department
    step3Title: "Choose department",
    step3Sub: "Select the clinic department for your health issue",
    step3Hint: "Tap a department to choose it",

    // Department Names & Simple Descriptions
    dept_MED_name: "General Medicine",
    dept_MED_desc: "Fever, cold, weakness, general health",
    dept_CAR_name: "Cardiology (Heart)",
    dept_CAR_desc: "Chest pain, heart rate, palpitations",
    dept_PUL_name: "Chest / Pulmonology",
    dept_PUL_desc: "Cough, breathlessness, lung issues",
    dept_GAS_name: "Gastroenterology",
    dept_GAS_desc: "Stomach pain, loose motions, digestion",
    dept_ORT_name: "Orthopedics (Bones)",
    dept_ORT_desc: "Bone pain, fractures, joint stiffness",
    dept_PED_name: "Pediatrics (Child Health)",
    dept_PED_desc: "Health issues for infants and children",
    dept_OBG_name: "Women's Health (OB-GYN)",
    dept_OBG_desc: "Women's wellness, pregnancy, periods",
    dept_SUR_name: "General Surgery",
    dept_SUR_desc: "Cuts, wounds, lumps, surgical care",
    dept_DER_name: "Dermatology (Skin)",
    dept_DER_desc: "Skin rash, boils, itching, allergies",
    dept_ENT_name: "ENT (Ear, Nose, Throat)",
    dept_ENT_desc: "Ear pain, runny nose, throat swelling",

    // Step 4: Chief Complaint
    step4Title: "What is troubling you the most today?",
    step4Sub: "Tap one, or speak in your own words.",
    orType: "Or type here...",

    // 16 Chief Complaints
    complaint_fever: "Fever",
    complaint_cough_cold: "Cough / cold",
    complaint_chest_pain: "Chest pain",
    complaint_breathlessness: "Breathlessness",
    complaint_headache: "Headache",
    complaint_stomach_pain: "Stomach pain",
    complaint_loose_stools: "Vomiting / loose stools",
    complaint_weakness: "Weakness / tiredness",
    complaint_body_pain: "Joint / body pain",
    complaint_skin_problem: "Skin problem",
    complaint_urine_problem: "Urine problem",
    complaint_diabetes_check: "Diabetes check",
    complaint_bp_check: "Blood pressure check",
    complaint_injury_fall: "Injury / fall",
    complaint_womens_health: "Women's health",
    complaint_something_else: "Something else",

    // Step 7: Medical History
    step7Title: "Medical History & Current Medications",
    step7Sub: "Do you have any existing illnesses or allergies? (Select all that apply)",

    // Validation Errors
    err_name_required: "Please enter your full name",
    err_age_invalid: "Please enter a valid age (1-120)",
    err_mobile_invalid: "Enter a valid 10-digit mobile number",

    // Buttons & UI Controls
    btn_back: "← Back",
    btn_continue: "Continue →",
    btn_speak: "Speak",
    voiceListening: "Listening... speak now",
    voiceUnavailable: "Voice typing is not supported in this browser. You can type above.",
    voiceNotInstalled: "Voice for this language is not available on this device",
    redFlagTitle: "🚨 Urgent Clinical Warning",
    redFlagText: "Your reported symptoms indicate potential emergency cardiac or respiratory distress. Please seek emergency medical care (Call 108 / 112) or visit the nearest hospital immediately.",
    redFlagCall: "📞 Call Emergency (108)",
    redFlagProceed: "Proceed with Triage Assessment"
  },

  // =========================================================================
  // HINDI (hi) - हिन्दी
  // =========================================================================
  hi: {
    step1Title: "अपनी भाषा चुनें",
    step1Sub: "प्रश्नों, आवाज और पर्चे के लिए अपनी पसंदीदा भाषा चुनें",

    step2Title: "मरीज की बुनियादी जानकारी",
    step2Sub: "जांच शुरू करने के लिए मरीज का विवरण भरें",
    nameLabel: "पूरा नाम",
    namePlaceholder: "उदा. राहुल शर्मा",
    ageLabel: "उम्र (वर्ष)",
    agePlaceholder: "उदा. 28",
    genderLabel: "लिंग",
    genderMale: "पुरुष",
    genderFemale: "महिला",
    genderOther: "अन्य",
    mobileLabel: "मोबाइल नंबर",
    mobilePlaceholder: "10 अंकों का मोबाइल नंबर",
    emailLabel: "ईमेल (यदि हो तो)",
    emailPlaceholder: "name@example.com",
    emailHelp: "टोकन और पर्चे के लिंक के लिए",

    step3Title: "विभाग चुनें",
    step3Sub: "अपनी तकलीफ के अनुसार सही डॉक्टर विभाग चुनें",
    step3Hint: "चुनने के लिए कार्ड पर छुएं",

    dept_MED_name: "जनरल मेडिसिन (आम बीमारियां)",
    dept_MED_desc: "बुखार, सर्दी, कमजोरी, सामान्य बीमारियां",
    dept_CAR_name: "हृदय रोग विभाग (दिल की बीमारी)",
    dept_CAR_desc: "छाती में दर्द, दिल की धड़कन, घबराहट",
    dept_PUL_name: "फेफड़े और सांस विभाग",
    dept_PUL_desc: "सांस फूलना, पुरानी खांसी, दमा",
    dept_GAS_name: "पेट और पाचन विभाग",
    dept_GAS_desc: "पेट दर्द, गैस, उल्टी, दस्त, कब्ज",
    dept_ORT_name: "हड्डी और जोड़ विभाग",
    dept_ORT_desc: "हड्डी का दर्द, जोड़ दर्द, फ्रैक्चर",
    dept_PED_name: "बाल रोग विभाग (बच्चों के डॉक्टर)",
    dept_PED_desc: "नवजात और बच्चों की बीमारियां",
    dept_OBG_name: "महिला रोग विभाग (स्त्री रोग)",
    dept_OBG_desc: "महिलाओं की समस्याएं, माहवारी, गर्भावस्था",
    dept_SUR_name: "शल्य चिकित्सा विभाग (सर्जरी)",
    dept_SUR_desc: "घाव, फोड़े-फुंसी, गांठ, ऑपरेशन",
    dept_DER_name: "त्वचा और चर्म रोग विभाग",
    dept_DER_desc: "खुजली, दाने, दाद, चमड़ी की एलर्जी",
    dept_ENT_name: "कान, नाक और गला विभाग",
    dept_ENT_desc: "कान दर्द, नाक बहना, गले में खराश",

    step4Title: "आज आपको सबसे ज्यादा क्या परेशानी है?",
    step4Sub: "एक विकल्प चुनें, या अपनी आवाज में बोलें।",
    orType: "या यहाँ लिखें...",

    complaint_fever: "बुखार",
    complaint_cough_cold: "खांसी / जुकाम",
    complaint_chest_pain: "छाती में दर्द",
    complaint_breathlessness: "सांस फूलना",
    complaint_headache: "सिरदर्द",
    complaint_stomach_pain: "पेट दर्द",
    complaint_loose_stools: "उल्टी / दस्त",
    complaint_weakness: "कमजोरी / थकान",
    complaint_body_pain: "जोड़ / बदन दर्द",
    complaint_skin_problem: "चमड़ी की परेशानी",
    complaint_urine_problem: "पेशाब की परेशानी",
    complaint_diabetes_check: "शुगर / डायबिटीज जांच",
    complaint_bp_check: "बीपी (ब्लड प्रेशर) जांच",
    complaint_injury_fall: "चोट लगना / गिरना",
    complaint_womens_health: "महिलाओं की स्वास्थ्य समस्या",
    complaint_something_else: "कुछ और तकलीफ",

    step7Title: "पिछला मेडिकल इतिहास और दवाएं",
    step7Sub: "क्या आपको पहले से कोई बीमारी या एलर्जी है? (सभी लागू विकल्प चुनें)",

    err_name_required: "कृपया अपना पूरा नाम लिखें",
    err_age_invalid: "कृपया सही उम्र लिखें (1 से 120)",
    err_mobile_invalid: "सही 10 अंकों का मोबाइल नंबर लिखें",

    btn_back: "← वापस",
    btn_continue: "आगे बढ़ें →",
    btn_speak: "बोलें",
    voiceListening: "सुन रहे हैं... कृपया बोलिए",
    voiceUnavailable: "इस ब्राउज़र में बोलकर लिखना उपलब्ध नहीं है। आप ऊपर टाइप कर सकते हैं।",
    voiceNotInstalled: "इस डिवाइस पर इस भाषा की आवाज उपलब्ध नहीं है",
    redFlagTitle: "🚨 आपातकालीन चेतावनी",
    redFlagText: "आपके लक्षण किसी आपातकालीन स्थिति का संकेत हो सकते हैं। कृपया तुरंत 108 पर कॉल करें या नजदीकी अस्पताल जाएं।",
    redFlagCall: "📞 108 पर कॉल करें",
    redFlagProceed: "जांच जारी रखें"
  },

  // =========================================================================
  // TAMIL (ta) - தமிழ்
  // =========================================================================
  ta: {
    step1Title: "உங்கள் மொழியைத் தேர்வுசெய்யவும்",
    step1Sub: "கேள்விகள், குரல் மற்றும் அறிக்கைக்கான மொழியைத் தேர்ந்தெடுக்கவும்",

    step2Title: "நோயாளி அடிப்படை விவரங்கள்",
    step2Sub: "பரிசோதனையைத் தொடங்க உங்கள் விவரங்களை உள்ளிடவும்",
    nameLabel: "முழு பெயர்",
    namePlaceholder: "எ.கா. செந்தில் குமார்",
    ageLabel: "வயது",
    agePlaceholder: "எ.கா. 28",
    genderLabel: "பாலினம்",
    genderMale: "ஆண்",
    genderFemale: "பெண்",
    genderOther: "மற்றவை",
    mobileLabel: "கைபேசி எண்",
    mobilePlaceholder: "10 இலக்க கைபேசி எண்",
    emailLabel: "மின்னஞ்சல் (இருந்தால்)",
    emailPlaceholder: "name@example.com",
    emailHelp: "டோக்கன் மற்றும் அறிக்கை தகவலுக்கு",

    step3Title: "துறையைத் தேர்வுசெய்யவும்",
    step3Sub: "உங்கள் பிரச்சனைக்கு ஏற்ற மருத்துவப் பிரிவைத் தேர்ந்தெடுக்கவும்",
    step3Hint: "தேர்வுசெய்ய கார்டைத் தொடவும்",

    dept_MED_name: "பொது மருத்துவம் (பொது பிரிவு)",
    dept_MED_desc: "காய்ச்சல், சளி, உடல் சோர்வு, பொது நோய்கள்",
    dept_CAR_name: "இதய சிகிச்சை பிரிவு",
    dept_CAR_desc: "நெஞ்சு வலி, படபடப்பு, இதய நலம்",
    dept_PUL_name: "சுவாச / நுரையீரல் பிரிவு",
    dept_PUL_desc: "மூச்சுத்திணறல், நாள்பட்ட இருமல்",
    dept_GAS_name: "வயிறு மற்றும் செரிமான பிரிவு",
    dept_GAS_desc: "வயிற்று வலி, அஜீரணம், வாந்தி, பேதி",
    dept_ORT_name: "எலும்பு மற்றும் மூட்டு பிரிவு",
    dept_ORT_desc: "எலும்பு வலி, மூட்டு பிடிப்பு, முறிவு",
    dept_PED_name: "குழந்தைகள் நல பிரிவு",
    dept_PED_desc: "பச்சிளம் மற்றும் சிறு குழந்தைகள் நலம்",
    dept_OBG_name: "பெண்கள் நலம் & மகப்பேறு பிரிவு",
    dept_OBG_desc: "மாதவிடாய், கர்ப்பகாலம், பெண்கள் நலம்",
    dept_SUR_name: "அறுவை சிகிச்சை பிரிவு",
    dept_SUR_desc: "காயங்கள், கட்டிகள், அறுவை சிகிச்சை",
    dept_DER_name: "தோல் நோய் பிரிவு",
    dept_DER_desc: "தோல் அரிப்பு, கொப்பளங்கள், ஒவ்வாமை",
    dept_ENT_name: "காது, மூக்கு, தொண்டை பிரிவு",
    dept_ENT_desc: "காது வலி, மூக்கு ஒழுகுதல், தொண்டை வலி",

    step4Title: "இன்று உங்களுக்கு என்ன தொந்தரவு அதிகம்?",
    step4Sub: "ஒன்றைத் தொடவும் அல்லது குரலில் பேசவும்.",
    orType: "அல்லது இங்கே தட்டச்சு செய்யவும்...",

    complaint_fever: "காய்ச்சல்",
    complaint_cough_cold: "இருமல் / சளி",
    complaint_chest_pain: "நெஞ்சு வலி",
    complaint_breathlessness: "மூச்சுத்திணறல்",
    complaint_headache: "தலைவலி",
    complaint_stomach_pain: "வயிற்று வலி",
    complaint_loose_stools: "வாந்தி / பேதி",
    complaint_weakness: "சோர்வு / பலவீனம்",
    complaint_body_pain: "மூட்டு / உடல் வலி",
    complaint_skin_problem: "தோல் பிரச்சனை",
    complaint_urine_problem: "சிறுநீர் பிரச்சனை",
    complaint_diabetes_check: "சர்க்கரை நோய் பரிசோதனை",
    complaint_bp_check: "இரத்த அழுத்த பரிசோதனை",
    complaint_injury_fall: "காயம் / கீழே விழுதல்",
    complaint_womens_health: "பெண்கள் நல பிரச்சனை",
    complaint_something_else: "வேறு ஏதேனும் பிரச்சனை",

    step7Title: "மருத்துவ வரலாறு மற்றும் மருந்துகள்",
    step7Sub: "ஏதேனும் முந்தைய நோய் அல்லது ஒவ்வாமை உள்ளதா? (பொருந்தும் அனைத்தையும் தேர்ந்தெடுக்கவும்)",

    err_name_required: "உங்கள் முழு பெயரை உள்ளிடவும்",
    err_age_invalid: "சரியான வயதை உள்ளிடவும் (1-120)",
    err_mobile_invalid: "சரியான 10 இலக்க மொபைல் எண்ணை உள்ளிடவும்",

    btn_back: "← பின்செல்",
    btn_continue: "தொடரவும் →",
    btn_speak: "பேசவும்",
    voiceListening: "கேட்கிறது... பேசுங்கள்",
    voiceUnavailable: "குரல் வழி தட்டச்சு இந்த உலாவியில் ஆதரிக்கப்படவில்லை.",
    voiceNotInstalled: "இந்த மொழிக்கான குரல் இந்த சாதனத்தில் கிடைக்கவில்லை",
    redFlagTitle: "🚨 அவசர மருத்துவ எச்சரிக்கை",
    redFlagText: "உடனடி அவசர சிகிச்சை தேவைப்படலாம். தயவுசெய்து 108 ஐ அழைக்கவும் அல்லது மருத்துவமனைக்குச் செல்லவும்.",
    redFlagCall: "📞 108 ஐ அழைக்கவும்",
    redFlagProceed: "மதிப்பீட்டைத் தொடரவும்"
  },

  // =========================================================================
  // TELUGU (te) - తెలుగు
  // =========================================================================
  te: {
    step1Title: "మీ భాషను ఎంచుకోండి",
    step1Sub: "ప్రశ్నలు, స్వరం మరియు రిపోర్ట్ కోసం మీ భాషను ఎంచుకోండి",

    step2Title: "రోగి ప్రాథమిక వివరాలు",
    step2Sub: "వైద్య పరీక్ష ప్రారంభించడానికి వివరాలను నమోదు చేయండి",
    nameLabel: "పూర్తి పేరు",
    namePlaceholder: "ఉదా. రావు శర్మ",
    ageLabel: "వయస్సు",
    agePlaceholder: "ఉదా. 28",
    genderLabel: "లింగం",
    genderMale: "పురుషుడు",
    genderFemale: "స్త్రీ",
    genderOther: "ఇతర",
    mobileLabel: "మొబైల్ నంబర్",
    mobilePlaceholder: "10 అంకెల మొబైల్ నంబర్",
    emailLabel: "ఈమెయిల్ (ఉంటే)",
    emailPlaceholder: "name@example.com",
    emailHelp: "టోకెన్ మరియు రిపోర్ట్ సమాచారం కోసం",

    step3Title: "విభాగాన్ని ఎంచుకోండి",
    step3Sub: "మీ ఆరోగ్య సమస్యకు తగిన వైద్య విభాగాన్ని ఎంచుకోండి",
    step3Hint: "ఎంచుకోవడానికి కార్డును తాకండి",

    dept_MED_name: "జనరల్ మెడిసిన్ (సాధారణ రోగాలు)",
    dept_MED_desc: "జ్వరం, జలుబు, నీరసం, సాధారణ సమస్యలు",
    dept_CAR_name: "కార్డియాలజీ (గుండె విభాగం)",
    dept_CAR_desc: "ఛాతీ నొప్పి, గుండెదడ, ఆయాసం",
    dept_PUL_name: "ఊపిరితిత్తులు మరియు శ్వాస విభాగం",
    dept_PUL_desc: "ఆయాసం, పిల్లికూతలు, దీర్ఘకాలిక దగ్గు",
    dept_GAS_name: "గ్యాస్ట్రోఎంటరాలజీ (కడుపు విభాగం)",
    dept_GAS_desc: "కడుపు నొప్పి, అజీర్ణం, విరేచనాలు, వాంతులు",
    dept_ORT_name: "ఆర్థోపెడిక్స్ (ఎముకలు మరియు కీళ్ళు)",
    dept_ORT_desc: "ఎముకల నొప్పి, కీళ్ళ నొప్పులు, ఫ్రాక్చర్",
    dept_PED_name: "పీడియాట్రిక్స్ (చిన్నపిల్లల విభాగం)",
    dept_PED_desc: "శిశువులు మరియు పిల్లల ఆరోగ్య సమస్యలు",
    dept_OBG_name: "గైనకాలజీ (మహిళల విభాగం)",
    dept_OBG_desc: "మహిళల సమస్యలు, రుతుక్రమం, గర్భధారణ",
    dept_SUR_name: "జనరల్ సర్జరీ (శస్త్రచికిత్స)",
    dept_SUR_desc: "గాయాలు, గడ్డలు, కుట్లు, ఆపరేషన్",
    dept_DER_name: "డెర్మటాలజీ (చర్మ విభాగం)",
    dept_DER_desc: "చర్మం దురద, దద్దుర్లు, అలర్జీలు",
    dept_ENT_name: "ఈఎన్టీ (చెవి, ముక్కు, గొంతు)",
    dept_ENT_desc: "చెవి నొప్పి, ముక్కు కారడం, గొంతు నొప్పి",

    step4Title: "ఈ రోజు మిమ్మల్ని ఎక్కువగా బాధపెడుతున్న సమస్య ఏమిటి?",
    step4Sub: "ఒకదాన్ని తాకండి లేదా మీ స్వరంతో మాట్లాడండి.",
    orType: "లేదా ఇక్కడ టైప్ చేయండి...",

    complaint_fever: "జ్వరం",
    complaint_cough_cold: "దగ్గు / జలుబు",
    complaint_chest_pain: "ఛాతీ నొప్పి",
    complaint_breathlessness: "శ్వాస తీసుకోవడంలో ఇబ్బంది",
    complaint_headache: "తలనొప్పి",
    complaint_stomach_pain: "కడుపు నొప్పి",
    complaint_loose_stools: "వాంతులు / విరేచనాలు",
    complaint_weakness: "నీరసం / అలసట",
    complaint_body_pain: "కీళ్ళు / ఒళ్ళు నొప్పులు",
    complaint_skin_problem: "చర్మ సమస్య",
    complaint_urine_problem: "మూత్ర సమస్య",
    complaint_diabetes_check: "షుగర్ / డయాబెటిస్ పరీక్ష",
    complaint_bp_check: "బీపీ (రక్తపోటు) పరీక్ష",
    complaint_injury_fall: "దెబ్బ తగలడం / పడిపోవడం",
    complaint_womens_health: "మహిళల ఆరోగ్య సమస్య",
    complaint_something_else: "ఇతర సమస్య",

    step7Title: "వైద్య చరిత్ర మరియు మందులు",
    step7Sub: "గతంలో ఏవైనా వ్యాధులు లేదా అలర్జీలు ఉన్నాయా? (వర్తించేవన్నీ ఎంచుకోండి)",

    err_name_required: "దయచేసి మీ పూర్తి పేరును నమోదు చేయండి",
    err_age_invalid: "దయచేసి సరైన వయస్సును నమోదు చేయండి (1-120)",
    err_mobile_invalid: "సరైన 10 అంకెల మొబైల్ నంబర్ నమోదు చేయండి",

    btn_back: "← వెనుకకు",
    btn_continue: "కొనసాగించండి →",
    btn_speak: "మాట్లాడండి",
    voiceListening: "వింటోంది... మాట్లాడండి",
    voiceUnavailable: "ఈ బ్రౌజర్‌లో వాయిస్ టైపింగ్ సపోర్ట్ చేయదు.",
    voiceNotInstalled: "ఈ పరికరంలో ఈ భాష వాయిస్ అందుబాటులో లేదు",
    redFlagTitle: "🚨 అత్యవసర వైద్య హెచ్చరిక",
    redFlagText: "మీ లక్షణాలు అత్యవసర పరిస్థితిని సూచించవచ్చు. దయచేసి వెంటనే 108 కు కాల్ చేయండి లేదా ఆసుపత్రికి వెళ్ళండి.",
    redFlagCall: "📞 108 కు కాల్ చేయండి",
    redFlagProceed: "పరీక్షను కొనసాగించండి"
  },

  // =========================================================================
  // BENGALI (bn) - বাংলা
  // =========================================================================
  bn: {
    step1Title: "আপনার ভাষা নির্বাচন করুন",
    step1Sub: "প্রশ্ন, কণ্ঠস্বর এবং রিপোর্টের জন্য পছন্দের ভাষা বেছে নিন",

    step2Title: "রোগীর প্রাথমিক তথ্য",
    step2Sub: "স্বাস্থ্য পরীক্ষা শুরু করতে রোগীর বিবরণ লিখুন",
    nameLabel: "পুরো নাম",
    namePlaceholder: "যেমন রাহুল দেব",
    ageLabel: "বয়স",
    agePlaceholder: "যেমন ২৮",
    genderLabel: "লিঙ্গ",
    genderMale: "পুরুষ",
    genderFemale: "মহিলা",
    genderOther: "অন্যান্য",
    mobileLabel: "মোবাইল নম্বর",
    mobilePlaceholder: "১০ অঙ্কের মোবাইল নম্বর",
    emailLabel: "ইমেইল (যদি থাকে)",
    emailPlaceholder: "name@example.com",
    emailHelp: "টোকেন এবং প্রেসক্রিপশনের লিংকের জন্য",

    step3Title: "বিভাগ নির্বাচন করুন",
    step3Sub: "আপনার সমস্যার জন্য সঠিক ডাক্তার বিভাগ বেছে নিন",
    step3Hint: "বেছে নিতে কার্ডে স্পর্শ করুন",

    dept_MED_name: "জেনারেল মেডিসিন (সাধারণ রোগ)",
    dept_MED_desc: "জ্বর, সর্দি, দুর্বলতা, সাধারণ শারীরিক সমস্যা",
    dept_CAR_name: "কার্ডিওলজি (হৃদরোগ বিভাগ)",
    dept_CAR_desc: "বুকে ব্যথা, বুক ধড়ফড়, হৃদযন্ত্রের সমস্যা",
    dept_PUL_name: "বক্ষব্যাধি ও শ্বাসকষ্ট বিভাগ",
    dept_PUL_desc: "শ্বাসকষ্ট, হাঁপানি, দীর্ঘস্থায়ী কাশি",
    dept_GAS_name: "গ্যাস্ট্রোএন্টারোলজি (পেটের সমস্যা)",
    dept_GAS_desc: "পেটে ব্যথা, গ্যাস, বমি, পাতলা পায়খানা",
    dept_ORT_name: "অর্থোপেডিকস (হাড় ও জোড় বিভাগ)",
    dept_ORT_desc: "হাড়ের ব্যথা, জোড়ে ব্যথা, মচকে যাওয়া",
    dept_PED_name: "শিশু রোগ বিভাগ",
    dept_PED_desc: "নবজাতক ও শিশুদের রোগ ও যত্ন",
    dept_OBG_name: "মহিলা ও প্রসূতি বিভাগ",
    dept_OBG_desc: "নারীদের স্বাস্থ্য, গর্ভকালীন যত্ন, পিরিয়ড",
    dept_SUR_name: "জেনারেল সার্জারি (অস্ত্রোপচার)",
    dept_SUR_desc: "কাটাছেঁড়া, ফোড়া, ক্ষতের চিকিৎসা",
    dept_DER_name: "চর্মরোগ বিভাগ",
    dept_DER_desc: "চুলকানি, ফুসকুড়ি, অ্যালার্জি, ত্বকের সমস্যা",
    dept_ENT_name: "ইএনটি (কান, নাক, গলা)",
    dept_ENT_desc: "কানে ব্যথা, নাক দিয়ে জল পড়া, গলায় ব্যথা",

    step4Title: "আজ আপনার সবচেয়ে বেশি কী সমস্যা হচ্ছে?",
    step4Sub: "একটি নির্বাচন করুন, অথবা মুখে বলুন।",
    orType: "অথবা এখানে লিখুন...",

    complaint_fever: "জ্বর",
    complaint_cough_cold: "কাশি / সর্দি",
    complaint_chest_pain: "বুকে ব্যথা",
    complaint_breathlessness: "শ্বাসকষ্ট",
    complaint_headache: "মাথাব্যথা",
    complaint_stomach_pain: "পেটে ব্যথা",
    complaint_loose_stools: "বমি / পাতলা পায়খানা",
    complaint_weakness: "দুর্বলতা / ক্লান্তি",
    complaint_body_pain: "হাত-পা / গায়ে ব্যথা",
    complaint_skin_problem: "চামড়ার সমস্যা",
    complaint_urine_problem: "প্রস্রাবের সমস্যা",
    complaint_diabetes_check: "সুগার / ডায়াবেটিস পরীক্ষা",
    complaint_bp_check: "রক্তচাপ (বিপি) পরীক্ষা",
    complaint_injury_fall: "আঘাত পাওয়া / পড়ে যাওয়া",
    complaint_womens_health: "মহিলাদের স্বাস্থ্য সমস্যা",
    complaint_something_else: "অন্য কোনো সমস্যা",

    step7Title: "চিকিৎসার ইতিহাস ও ওষুধ",
    step7Sub: "আগে থেকে কি কোনো রোগ বা অ্যালার্জি আছে? (প্রযোজ্য সব বাছুন)",

    err_name_required: "অনুগ্রহ করে আপনার পুরো নাম লিখুন",
    err_age_invalid: "সঠিক বয়স লিখুন (১-১২০)",
    err_mobile_invalid: "সঠিক ১০ অঙ্কের মোবাইল নম্বর লিখুন",

    btn_back: "← পেছনে",
    btn_continue: "এগিয়ে যান →",
    btn_speak: "বলুন",
    voiceListening: "শুনছি... বলুন",
    voiceUnavailable: "এই ব্রাউজারে ভয়েস টাইপিং সমর্থিত নয়।",
    voiceNotInstalled: "এই ডিভাইসে এই ভাষার কণ্ঠস্বর উপলব্ধ নেই",
    redFlagTitle: "🚨 জরুরি চিকিৎসা সতর্কতা",
    redFlagText: "আপনার লক্ষণগুলো জরুরি চিকিৎসার প্রয়োজন হতে পারে। অনুগ্রহ করে ১০৮ নম্বরে ফোন করুন বা নিকটস্থ হাসপাতালে যান।",
    redFlagCall: "📞 ১০৮ নম্বরে কল করুন",
    redFlagProceed: "পরীক্ষা চালিয়ে যান"
  },

  // =========================================================================
  // MARATHI (mr) - मराठी
  // =========================================================================
  mr: {
    step1Title: "तुमची भाषा निवडा",
    step1Sub: "प्रश्न, आवाज आणि तपासणी अहवालासाठी भाषा निवडा",

    step2Title: "रुग्णाची मूलभूत माहिती",
    step2Sub: "तपासणी सुरू करण्यासाठी रुग्णाचा तपशील भरा",
    nameLabel: "पूर्ण नाव",
    namePlaceholder: "उदा. राहुल पाटील",
    ageLabel: "वय",
    agePlaceholder: "उदा. २८",
    genderLabel: "लिंग",
    genderMale: "पुरुष",
    genderFemale: "स्त्री",
    genderOther: "इतर",
    mobileLabel: "मोबाईल नंबर",
    mobilePlaceholder: "१० अंकी मोबाईल नंबर",
    emailLabel: "ईमेल (असल्यास)",
    emailPlaceholder: "name@example.com",
    emailHelp: "टोकन आणि अहवालाच्या लिंकसाठी",

    step3Title: "विभाग निवडा",
    step3Sub: "तुमच्या आजारानुसार योग्य डॉक्टर विभाग निवडा",
    step3Hint: "निवडण्यासाठी कार्डवर स्पर्श करा",

    dept_MED_name: "जनरल मेडिसिन (सर्वसाधारण आजार)",
    dept_MED_desc: "ताप, सर्दी, थकवा, नेहमीचे आजार",
    dept_CAR_name: "हृदयरोग विभाग",
    dept_CAR_desc: "छातीत दुखणे, हृदयाचे ठोके, धाप",
    dept_PUL_name: "फुफ्फुस आणि छाती विभाग",
    dept_PUL_desc: "श्वास घेण्यास त्रास, जुनाट खोकला",
    dept_GAS_name: "पोट आणि पचनसंस्था विभाग",
    dept_GAS_desc: "पोटदुखी, गॅस, उलट्या, जुलाब, अपचन",
    dept_ORT_name: "हाडे आणि सांधे विभाग",
    dept_ORT_desc: "हाडे दुखणे, सांधेदुखी, फ्रॅक्चर",
    dept_PED_name: "बालरोग विभाग (लहान मुलांचे डॉक्टर)",
    dept_PED_desc: "लहान मुले व बालकांचे आजार",
    dept_OBG_name: "स्त्रीरोग व प्रसूती विभाग",
    dept_OBG_desc: "महिलांच्या समस्या, मासिक पाळी, गरोदरपण",
    dept_SUR_name: "जनरल सर्जरी (शस्त्रक्रिया)",
    dept_SUR_desc: "जखम, गाठी, टाके, शस्त्रक्रिया",
    dept_DER_name: "त्वचारोग विभाग",
    dept_DER_desc: "खाज, पुरळ, अंगावर उठणे, ॲलर्जी",
    dept_ENT_name: "कान, नाक आणि घसा विभाग",
    dept_ENT_desc: "कानदुखी, नाक गळणे, घशात खवखव",

    step4Title: "आज तुम्हाला सर्वात जास्त काय त्रास होत आहे?",
    step4Sub: "एक पर्याय निवडा किंवा स्वतःच्या आवाजात बोला.",
    orType: "किंवा येथे टाइप करा...",

    complaint_fever: "ताप",
    complaint_cough_cold: "खोकला / सर्दी",
    complaint_chest_pain: "छातीत दुखणे",
    complaint_breathlessness: "श्वास घेण्यास त्रास / धाप",
    complaint_headache: "डोकेदुखी",
    complaint_stomach_pain: "पोटदुखी",
    complaint_loose_stools: "उलटी / जुलाब",
    complaint_weakness: "थकवा / अशक्तपणा",
    complaint_body_pain: "सांधे / अंगदुखी",
    complaint_skin_problem: "त्वचेची समस्या / खाज",
    complaint_urine_problem: "लघवीचा त्रास",
    complaint_diabetes_check: "साखर / मधुमेह तपासणी",
    complaint_bp_check: "रक्तदाब (बीपी) तपासणी",
    complaint_injury_fall: "जखम / पडल्यामुळे मार",
    complaint_womens_health: "महिलांची आरोग्य समस्या",
    complaint_something_else: "इतर काही त्रास",

    step7Title: "वैद्यकीय इतिहास आणि औषधे",
    step7Sub: "पूर्वीचा कोणताही जुनाट आजार किंवा ॲलर्जी आहे का? (लागू असणारे सर्व निवडा)",

    err_name_required: "कृपया तुमचे पूर्ण नाव लिहा",
    err_age_invalid: "कृपया योग्य वय लिहा (१ ते १२०)",
    err_mobile_invalid: "योग्य १० अंकी मोबाईल नंबर प्रविष्ट करा",

    btn_back: "← मागे",
    btn_continue: "पुढे जा →",
    btn_speak: "बोला",
    voiceListening: "ऐकत आहे... बोला",
    voiceUnavailable: "या ब्राउझरमध्ये व्हॉइस टायपिंग उपलब्ध नाही.",
    voiceNotInstalled: "या डिव्हाइसवर या भाषेचा आवाज उपलब्ध नाही",
    redFlagTitle: "🚨 तातडीचा वैद्यकीय इशारा",
    redFlagText: "तुमची लक्षणे तातडीच्या उपचाराची गरज दर्शवत आहेत. कृपया लगेच १०८ वर कॉल करा किंवा जवळच्या दवाखान्यात जा.",
    redFlagCall: "📞 १०८ वर कॉल करा",
    redFlagProceed: "तपासणी सुरू ठेवा"
  },

  // =========================================================================
  // KANNADA (kn) - ಕನ್ನಡ
  // =========================================================================
  kn: {
    step1Title: "ನಿಮ್ಮ ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ",
    step1Sub: "ಪ್ರಶ್ನೆಗಳು, ಧ್ವನಿ ಮತ್ತು ವರದಿಗಾಗಿ ನಿಮ್ಮ ಭಾಷೆಯನ್ನು ಆರಿಸಿ",

    step2Title: "ರೋಗಿಯ ಪ್ರಾಥಮಿಕ ವಿವರಗಳು",
    step2Sub: "ಆರೋಗ್ಯ ತಪಾಸಣೆ ಆರಂಭಿಸಲು ರೋಗಿಯ ವಿವರಗಳನ್ನು ನಮೂದಿಸಿ",
    nameLabel: "ಪೂರ್ಣ ಹೆಸರು",
    namePlaceholder: "ಉದಾ. ಸುರೇಶ್ ಗೌಡ",
    ageLabel: "ವಯಸ್ಸು",
    agePlaceholder: "ಉದಾ. 28",
    genderLabel: "ಲಿಂಗ",
    genderMale: "ಪುರುಷ",
    genderFemale: "ಮಹಿಳೆ",
    genderOther: "ಇತರ",
    mobileLabel: "ಮೊಬೈಲ್ ಸಂಖ್ಯೆ",
    mobilePlaceholder: "10 ಅಂಕಿಗಳ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ",
    emailLabel: "ಇಮೇಲ್ (ಇದ್ದರೆ)",
    emailPlaceholder: "name@example.com",
    emailHelp: "ಟೋಕನ್ ಮತ್ತು ವರದಿ ಲಿಂಕ್‌ಗಾಗಿ",

    step3Title: "ವಿಭಾಗವನ್ನು ಆಯ್ಕೆಮಾಡಿ",
    step3Sub: "ನಿಮ್ಮ ಆರೋಗ್ಯ ಸಮಸ್ಯೆಗೆ ಸೂಕ್ತವಾದ ವಿಭಾಗವನ್ನು ಆರಿಸಿ",
    step3Hint: "ಆಯ್ಕೆ ಮಾಡಲು ಕಾರ್ಡ್ ಅನ್ನು ಸ್ಪರ್ಶಿಸಿ",

    dept_MED_name: "ಜನರಲ್ ಮೆಡಿಸಿನ್ (ಸಾಮಾನ್ಯ ಕಾಯಿಲೆ)",
    dept_MED_desc: "ಜ್ವರ, ಶೀತ, ನಿಶ್ಯಕ್ತಿ, ಸಾಮಾನ್ಯ ಅನಾರೋಗ್ಯ",
    dept_CAR_name: "ಕಾರ್ಡಿಯಾಲಜಿ (ಹೃದಯ ರೋಗ ವಿಭಾಗ)",
    dept_CAR_desc: "ಎದೆ ನೋವು, ಎದೆಬಡಿತ, ಆತಂಕ",
    dept_PUL_name: "ಶ್ವಾಸಕೋಶ ಮತ್ತು ಉಸಿರಾಟ ವಿಭಾಗ",
    dept_PUL_desc: "ಉಸಿರಾಟದ ತೊಂದರೆ, ದಮ್ಮು, ಕೆಮ್ಮು",
    dept_GAS_name: "ಜಠರ ಮತ್ತು ಜೀರ್ಣಾಂಗ ವಿಭಾಗ",
    dept_GAS_desc: "ಹೊಟ್ಟೆ ನೋವು, ಅಜೀರ್ಣ, ವಾಂತಿ, ಭೇದಿ",
    dept_ORT_name: "ಆರ್ಥೋಪೆಡಿಕ್ಸ್ (ಮೂಳೆ ಮತ್ತು ಕೀಲು)",
    dept_ORT_desc: "ಮೂಳೆ ನೋವು, ಕೀಲು ನೋವು, ಮುರಿತ",
    dept_PED_name: "ಪೀಡಿಯಾಟ್ರಿಕ್ಸ್ (ಮಕ್ಕಳ ವೈದ್ಯರು)",
    dept_PED_desc: "ಶಿಶುಗಳು ಮತ್ತು ಮಕ್ಕಳ ಆರೋಗ್ಯ ಸಮಸ್ಯೆಗಳು",
    dept_OBG_name: "ಗೈನಾಕಾಲಜಿ (ಮಹಿಳಾ ರೋಗ ವಿಭಾಗ)",
    dept_OBG_desc: "ಮಹಿಳೆಯರ ಸಮಸ್ಯೆಗಳು, ಮುಟ್ಟು, ಗರ್ಭಧಾರಣೆ",
    dept_SUR_name: "ಜನರಲ್ ಸರ್ಜರಿ (ಶಸ್ತ್ರಚಿಕಿತ್ಸೆ)",
    dept_SUR_desc: "ಗಾಯಗಳು, ಗಡ್ಡೆಗಳು, ಹೊಲಿಗೆಗಳು",
    dept_DER_name: "ಡರ್ಮಟಾಲಜಿ (ಚರ್ಮ ರೋಗ ವಿಭಾಗ)",
    dept_DER_desc: "ಚರ್ಮದ ತುರಿಕೆ, ಗುಳ್ಳೆಗಳು, ಅಲರ್ಜಿ",
    dept_ENT_name: "ಇಎನ್‌ಟಿ (ಕಿವಿ, ಮೂಗು, ಗಂಟಲು)",
    dept_ENT_desc: "ಕಿವಿ ನೋವು, ಮೂಗು ಸೋರುವುದು, ಗಂಟಲು ನೋವು",

    step4Title: "ಇಂದು ನಿಮಗೆ ಹೆಚ್ಚು ತೊಂದರೆ ನೀಡುತ್ತಿರುವ ಸಮಸ್ಯೆ ಯಾವುದು?",
    step4Sub: "ಒಂದನ್ನು ಆರಿಸಿ ಅಥವಾ ನಿಮ್ಮ ಧ್ವನಿಯಲ್ಲಿ ಮಾತನಾಡಿ.",
    orType: "ಅಥವಾ ಇಲ್ಲಿ ಬರೆಯಿರಿ...",

    complaint_fever: "ಜ್ವರ",
    complaint_cough_cold: "ಕೆಮ್ಮು / ನೆಗಡಿ",
    complaint_chest_pain: "ಎದೆ ನೋವು",
    complaint_breathlessness: "ಉಸಿರಾಟದ ತೊಂದರೆ",
    complaint_headache: "ತಲೆನೋವು",
    complaint_stomach_pain: "ಹೊಟ್ಟೆ ನೋವು",
    complaint_loose_stools: "ವಾಂತಿ / ಭೇದಿ",
    complaint_weakness: "ದಣಿವು / ನಿಶ್ಯಕ್ತಿ",
    complaint_body_pain: "ಕೀಲು / ಮೈ ನೋವು",
    complaint_skin_problem: "ಚರ್ಮದ ಸಮಸ್ಯೆ",
    complaint_urine_problem: "ಮೂತ್ರದ ಸಮಸ್ಯೆ",
    complaint_diabetes_check: "ಸಕ್ಕರೆ ಕಾಯಿಲೆ (ಶುಗರ್) ತಪಾಸಣೆ",
    complaint_bp_check: "ರಕ್ತದೊತ್ತಡ (ಬಿಪಿ) ತಪಾಸಣೆ",
    complaint_injury_fall: "ಗಾಯ / ಕೆಳಗೆ ಬೀಳುವುದು",
    complaint_womens_health: "ಮಹಿಳೆಯರ ಆರೋಗ್ಯ ಸಮಸ್ಯೆ",
    complaint_something_else: "ಇತರ ಯಾವುದೇ ಸಮಸ್ಯೆ",

    step7Title: "ವೈದ್ಯಕೀಯ ಇತಿಹಾಸ ಮತ್ತು ಔಷಧಗಳು",
    step7Sub: "ಹಿಂದಿನ ಯಾವುದೇ ಕಾಯಿಲೆ ಅಥವಾ ಅಲರ್ಜಿ ಇದೆಯೇ? (ಅನ್ವಯವಾಗುವ ಎಲ್ಲವನ್ನೂ ಆರಿಸಿ)",

    err_name_required: "ದಯವಿಟ್ಟು ನಿಮ್ಮ ಪೂರ್ಣ ಹೆಸರನ್ನು ನಮೂದಿಸಿ",
    err_age_invalid: "ದಯವಿಟ್ಟು ಸರಿಯಾದ ವಯಸ್ಸನ್ನು ನಮೂದಿಸಿ (1-120)",
    err_mobile_invalid: "ಸರಿಯಾದ 10 ಅಂಕಿಗಳ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ",

    btn_back: "← ಹಿಂದೆ",
    btn_continue: "ಮುಂದುವರಿಯಿರಿ →",
    btn_speak: "ಮಾತನಾಡಿ",
    voiceListening: "ಆಲಿಸುತ್ತಿದೆ... ಮಾತನಾಡಿ",
    voiceUnavailable: "ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿ ಟೈಪಿಂಗ್ ಬೆಂಬಲಿಸುವುದಿಲ್ಲ.",
    voiceNotInstalled: "ಈ ಸಾಧನದಲ್ಲಿ ಈ ಭಾಷೆಯ ಧ್ವನಿ ಲಭ್ಯವಿಲ್ಲ",
    redFlagTitle: "🚨 ತುರ್ತು ವೈದ್ಯಕೀಯ ಎಚ್ಚರಿಕೆ",
    redFlagText: "ನಿಮ್ಮ ಲಕ್ಷಣಗಳು ತುರ್ತು ವೈದ್ಯಕೀಯ ನೆರವಿನ ಅಗತ್ಯವನ್ನು ಸೂಚಿಸುತ್ತವೆ. ದಯವಿಟ್ಟು ತಕ್ಷಣವೇ 108 ಕ್ಕೆ ಕರೆ ಮಾಡಿ ಅಥವಾ ಆಸ್ಪತ್ರೆಗೆ ಭೇಟಿ ನೀಡಿ.",
    redFlagCall: "📞 108 ಕ್ಕೆ ಕರೆ ಮಾಡಿ",
    redFlagProceed: "ತಪಾಸಣೆ ಮುಂದುವರಿಸಿ"
  }
};

/**
 * Global translation helper function.
 * @param {string} key - The dictionary key to look up.
 * @param {string} [lang] - Optional language code override (falls back to IntakeState.language, then 'en').
 * @returns {string} - Translated text or fallback to English.
 */
function t(key, lang = null) {
  const currentLang = lang || (typeof IntakeState !== 'undefined' ? IntakeState.language : 'en') || 'en';
  const dict = TRANSLATIONS[currentLang] || TRANSLATIONS['en'];
  if (dict && dict[key] !== undefined) {
    return dict[key];
  }
  return TRANSLATIONS['en'][key] !== undefined ? TRANSLATIONS['en'][key] : key;
}
