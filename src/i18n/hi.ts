import type { Translations } from './en';
import { MAX_FILE_SIZE_MEGABYTES, MAX_FILES } from '../utils/constants';

export const hi: Translations = {
  appName: 'MediMitra',
  skipToContent: 'मुख्य सामग्री पर जाएं',
  clearAllData: 'सारा डेटा साफ़ करें',
  tabs: {
    upload: 'अपलोड करें',
    report: 'स्वास्थ्य रिपोर्ट',
    emergency: 'आपातकाल और डॉक्टर',
  },
  language: {
    label: 'रिपोर्ट की भाषा',
    english: 'English',
    hindi: 'हिन्दी (Hindi)',
  },
  upload: {
    heroTitle: 'आपका मेडिकल इतिहास, अब बिल्कुल आसान।',
    heroSubtitle:
      'हाथ से लिखे पर्चे, लैब रिपोर्ट, PDF या बोलकर नोट्स जोड़ें। कुछ ही सेकंड में स्पष्ट सुरक्षा जांच और डॉक्टर के लिए सारांश पाएं।',
    dropzoneTitle: 'पर्चे या लैब रिपोर्ट यहाँ छोड़ें',
    dropzoneHint: `JPG, PNG, WebP या PDF · अधिकतम ${MAX_FILES} फ़ाइलें · प्रत्येक ${MAX_FILE_SIZE_MEGABYTES} MB तक`,
    chooseFiles: 'फ़ाइलें चुनें',
    uploadedFilesLabel: 'जुड़े हुए मेडिकल दस्तावेज़',
    removeFile: 'फ़ाइल हटाएं',
    notesLabel: 'नोट्स, लक्षण या दवाइयों की जानकारी लिखें या पेस्ट करें',
    notesPlaceholder:
      'उदाहरण: पिताजी (68 वर्ष), Metformin 500mg दिन में दो बार लेते हैं, खाली पेट शुगर 165 mg/dL, Penicillin से एलर्जी...',
    voiceLabel: 'या बोलकर अपनी बात दर्ज करें',
    analyzeButton: 'मेरी रिपोर्ट जांचें',
    analyzingButton: 'जांच हो रही है...',
    missingInputError:
      'कृपया कम से कम एक रिपोर्ट/पर्चा अपलोड करें या अपने मेडिकल नोट्स लिखें।',
    rateLimitError: 'कृपया दूसरी जांच शुरू करने से पहले कुछ सेकंड प्रतीक्षा करें।',
    previewAltPrefix: 'अपलोड किया गया मेडिकल रिकॉर्ड',
    pdfBadge: 'PDF दस्तावेज़',
  },
  voice: {
    startRecording: 'आवाज़ से नोट जोड़ें',
    stopRecording: 'रिकॉर्डिंग रोकें',
    listening: 'सुन रहा है... कृपया माइक्रोफ़ोन में स्पष्ट बोलें।',
    unsupported:
      'इस ब्राउज़र में वॉइस इनपुट उपलब्ध नहीं है। कृपया ऊपर अपने नोट्स टाइप करें।',
    permissionDenied:
      'माइक्रोफ़ोन की अनुमति नहीं मिली। कृपया अनुमति दें या अपने नोट्स टाइप करें।',
    errorGeneric: 'आवाज़ रिकॉर्ड नहीं हो सकी। कृपया फिर से प्रयास करें या टाइप करें।',
  },
  loading: {
    title: 'आपके मेडिकल दस्तावेज़ पढ़े और जांचे जा रहे हैं',
    steps: [
      'दस्तावेज़ तैयार किए जा रहे हैं...',
      'दवाइयां, टेस्ट वैल्यू और खतरे जांचे जा रहे हैं...',
      'सरल स्वास्थ्य रिपोर्ट और आपातकालीन कार्ड बनाया जा रहा है...',
    ],
  },
  report: {
    emptyTitle: 'अभी कोई स्वास्थ्य रिपोर्ट नहीं है',
    emptyDescription:
      'रिपोर्ट देखने के लिए पहले अपलोड टैब पर पर्चे की फोटो, PDF या अपने नोट्स जोड़ें।',
    goToUpload: 'अपलोड पर जाएं',
    title: 'आपकी स्वास्थ्य रिपोर्ट',
    subtitle: 'आपके और आपके परिवार के लिए सरल भाषा में जानकारी।',
    readAloud: 'बोलकर सुनें',
    stopReading: 'पढ़ना रोकें',
    speechUnsupported: 'इस ब्राउज़र में बोलकर सुनाने की सुविधा उपलब्ध नहीं है।',
    confidenceTitle: 'लिखावट और स्पष्टता नोट',
    alertsTitle: 'सुरक्षा और खतरे की जांच',
    noAlertsTitle: 'कोई बड़ा खतरा नहीं मिला',
    noAlertsDescription:
      'दी गई जानकारी में दवाइयों का कोई स्पष्ट टकराव या गंभीर संकेत नहीं मिला। हमेशा अपने डॉक्टर से पुष्टि करें।',
    whatItMeans: 'इसका क्या मतलब है',
    nextAction: 'अगला ज़रूरी कदम',
    severity: {
      high: 'अधिक खतरा',
      medium: 'सावधानी',
      low: 'सामान्य सूचना',
    },
    medicinesTitle: 'वर्तमान दवाइयां',
    noMedicines: 'अपलोड किए गए दस्तावेज़ों में कोई दवाई नहीं मिली।',
    medicineCols: {
      name: 'दवाई का नाम',
      dose: 'खुराक',
      frequency: 'कब लें',
      purpose: 'किसलिए है',
    },
    testsTitle: 'लैब और टेस्ट परिणाम',
    noTests: 'अपलोड किए गए दस्तावेज़ों में कोई लैब टेस्ट नहीं मिला।',
    testCols: {
      name: 'टेस्ट',
      value: 'परिणाम',
      normalRange: 'सामान्य स्तर',
      status: 'स्थिति',
    },
    testStatus: {
      normal: 'सामान्य',
      abnormal: 'ध्यान देने योग्य',
    },
    timelineTitle: 'स्वास्थ्य टाइमलाइन',
    noTimeline: 'टाइमलाइन बनाने के लिए तारीख़ वाली घटनाएं नहीं मिलीं।',
    timelineTypes: {
      condition: 'बीमारी / स्थिति',
      test: 'लैब टेस्ट',
      prescription: 'पर्चा / दवाई',
      other: 'नोट',
    },
  },
  emergency: {
    emptyTitle: 'जांच के बाद आपातकालीन कार्ड तैयार होगा',
    emptyDescription:
      'बड़े अक्षरों वाला आपातकालीन कार्ड और डॉक्टर के लिए 1-पेज का सारांश बनाने के लिए पहले अपने रिकॉर्ड जांचें।',
    goToUpload: 'अपलोड पर जाएं',
    cardTitle: 'आपातकालीन स्वास्थ्य कार्ड',
    callEmergency: '112 पर कॉल करें',
    patientName: 'मरीज़ का नाम',
    age: 'उम्र',
    bloodGroup: 'ब्लड ग्रुप',
    allergies: 'गंभीर एलर्जी',
    conditions: 'मुख्य बीमारियां',
    currentMedicines: 'चल रही दवाइयां',
    notSpecified: 'दस्तावेज़ में दर्ज नहीं',
    noneRecorded: 'कोई दर्ज नहीं',
    doctorSummaryTitle: 'डॉक्टर के लिए 1-पेज सारांश',
    printSummary: 'प्रिंट करें / PDF सेव करें',
    disclaimer:
      'MediMitra आपको मेडिकल रिकॉर्ड समझने में मदद करता है। यह डॉक्टर की सलाह का विकल्प नहीं है।',
  },
  errors: {
    generic: 'आपकी रिपोर्ट जांचने में समस्या आई। कृपया फिर से प्रयास करें।',
    malformedResponse:
      'रिपोर्ट की जानकारी सही से सत्यापित नहीं हो सकी। कृपया साफ फोटो या नोट्स के साथ दोबारा प्रयास करें।',
    unreadableImage:
      'हम इस तस्वीर को स्पष्ट रूप से नहीं पढ़ सके। कृपया अच्छी रोशनी में साफ़ फ़ोटो लेकर दोबारा प्रयास करें।',
    dismiss: 'बंद करें',
  },
};
