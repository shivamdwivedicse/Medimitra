import { MAX_FILE_SIZE_MEGABYTES, MAX_FILES } from '../utils/constants';

export interface Translations {
  appName: string;
  skipToContent: string;
  clearAllData: string;
  tabs: {
    upload: string;
    report: string;
    emergency: string;
  };
  language: {
    label: string;
    english: string;
    hindi: string;
  };
  upload: {
    heroTitle: string;
    heroSubtitle: string;
    dropzoneTitle: string;
    dropzoneHint: string;
    chooseFiles: string;
    uploadedFilesLabel: string;
    removeFile: string;
    notesLabel: string;
    notesPlaceholder: string;
    voiceLabel: string;
    analyzeButton: string;
    analyzingButton: string;
    missingInputError: string;
    rateLimitError: string;
    previewAltPrefix: string;
    pdfBadge: string;
  };
  voice: {
    startRecording: string;
    stopRecording: string;
    listening: string;
    unsupported: string;
    permissionDenied: string;
    errorGeneric: string;
  };
  loading: {
    title: string;
    steps: [string, string, string];
  };
  report: {
    emptyTitle: string;
    emptyDescription: string;
    goToUpload: string;
    title: string;
    subtitle: string;
    readAloud: string;
    stopReading: string;
    speechUnsupported: string;
    confidenceTitle: string;
    alertsTitle: string;
    noAlertsTitle: string;
    noAlertsDescription: string;
    whatItMeans: string;
    nextAction: string;
    severity: {
      high: string;
      medium: string;
      low: string;
    };
    medicinesTitle: string;
    noMedicines: string;
    medicineCols: {
      name: string;
      dose: string;
      frequency: string;
      purpose: string;
    };
    testsTitle: string;
    noTests: string;
    testCols: {
      name: string;
      value: string;
      normalRange: string;
      status: string;
    };
    testStatus: {
      normal: string;
      abnormal: string;
    };
    timelineTitle: string;
    noTimeline: string;
    timelineTypes: {
      condition: string;
      test: string;
      prescription: string;
      other: string;
    };
  };
  emergency: {
    emptyTitle: string;
    emptyDescription: string;
    goToUpload: string;
    cardTitle: string;
    callEmergency: string;
    patientName: string;
    age: string;
    bloodGroup: string;
    allergies: string;
    conditions: string;
    currentMedicines: string;
    notSpecified: string;
    noneRecorded: string;
    doctorSummaryTitle: string;
    printSummary: string;
    disclaimer: string;
  };
  errors: {
    generic: string;
    malformedResponse: string;
    unreadableImage: string;
    dismiss: string;
  };
}

export const en: Translations = {
  appName: 'MediMitra',
  skipToContent: 'Skip to main content',
  clearAllData: 'Clear all data',
  tabs: {
    upload: 'Upload',
    report: 'Health Report',
    emergency: 'Emergency & Doctor',
  },
  language: {
    label: 'Report Language',
    english: 'English',
    hindi: 'हिन्दी (Hindi)',
  },
  upload: {
    heroTitle: 'Your medical history, finally made simple.',
    heroSubtitle:
      'Upload handwritten prescriptions, lab reports, PDFs, or voice notes. Get clear safety checks and a doctor-ready summary in seconds.',
    dropzoneTitle: 'Drop prescriptions or lab reports here',
    dropzoneHint: `JPG, PNG, WebP, or PDF · Up to ${MAX_FILES} files · Max ${MAX_FILE_SIZE_MEGABYTES} MB each`,
    chooseFiles: 'Choose Files',
    uploadedFilesLabel: 'Attached Medical Records',
    removeFile: 'Remove file',
    notesLabel: 'Paste notes, symptoms, or prescription text',
    notesPlaceholder:
      'Example: Father (68 yrs), takes Metformin 500mg twice daily, blood sugar fasting 165 mg/dL, allergic to Penicillin...',
    voiceLabel: 'Or speak your notes aloud',
    analyzeButton: 'Analyze My Records',
    analyzingButton: 'Analyzing Records...',
    missingInputError:
      'Please upload at least one prescription/report or enter your medical notes.',
    rateLimitError:
      'Please wait a few seconds before starting another analysis.',
    previewAltPrefix: 'Uploaded medical record',
    pdfBadge: 'PDF Document',
  },
  voice: {
    startRecording: 'Record Voice Note',
    stopRecording: 'Stop Recording',
    listening: 'Listening... Speak clearly into your microphone.',
    unsupported:
      'Voice input is not supported in this browser. Please type or paste your notes above.',
    permissionDenied:
      'Microphone access was blocked. Please allow microphone permission or type your notes.',
    errorGeneric:
      'Could not capture voice note. Please try again or type your notes.',
  },
  loading: {
    title: 'Reading and verifying your medical records',
    steps: [
      'Compressing and preparing documents...',
      'Checking medicines, lab values, and interactions...',
      'Building your simple health report and emergency card...',
    ],
  },
  report: {
    emptyTitle: 'No health report yet',
    emptyDescription:
      'Upload a prescription photo, lab report PDF, or type your medical notes on the Upload tab to generate your report.',
    goToUpload: 'Go to Upload',
    title: 'Your Health Report',
    subtitle: 'Structured in plain language for you and your family.',
    readAloud: 'Read Aloud',
    stopReading: 'Stop Reading',
    speechUnsupported: 'Read Aloud is not supported in this browser.',
    confidenceTitle: 'Handwriting & Clarity Note',
    alertsTitle: 'Safety & Danger Checks',
    noAlertsTitle: 'No urgent warnings detected',
    noAlertsDescription:
      'No obvious drug conflicts or critical flags were found in the shared records. Always confirm with your doctor.',
    whatItMeans: 'What this means',
    nextAction: 'Exact next action',
    severity: {
      high: 'High Risk',
      medium: 'Medium Caution',
      low: 'Low Note',
    },
    medicinesTitle: 'Current Medicines',
    noMedicines: 'No medicines were found in the uploaded records.',
    medicineCols: {
      name: 'Medicine',
      dose: 'Dose',
      frequency: 'Frequency',
      purpose: 'Purpose',
    },
    testsTitle: 'Lab & Test Results',
    noTests: 'No lab test values were found in the uploaded records.',
    testCols: {
      name: 'Test',
      value: 'Result',
      normalRange: 'Normal Range',
      status: 'Status',
    },
    testStatus: {
      normal: 'Normal',
      abnormal: 'Needs Attention',
    },
    timelineTitle: 'Health Timeline',
    noTimeline: 'No dated events were found to build a timeline.',
    timelineTypes: {
      condition: 'Condition',
      test: 'Lab Test',
      prescription: 'Prescription',
      other: 'Note',
    },
  },
  emergency: {
    emptyTitle: 'Emergency card ready after analysis',
    emptyDescription:
      'Analyze your medical records first to generate a large-text Emergency Card and a printable 1-page Doctor Summary.',
    goToUpload: 'Go to Upload',
    cardTitle: 'Emergency Health Card',
    callEmergency: 'Call 112',
    patientName: 'Patient',
    age: 'Age',
    bloodGroup: 'Blood Group',
    allergies: 'Critical Allergies',
    conditions: 'Critical Conditions',
    currentMedicines: 'Current Medicines',
    notSpecified: 'Not specified in records',
    noneRecorded: 'None recorded',
    doctorSummaryTitle: '1-Page Doctor Summary',
    printSummary: 'Print / Save PDF',
    disclaimer:
      'MediMitra helps you understand records. It is not a replacement for a doctor.',
  },
  errors: {
    generic:
      'Something went wrong while analyzing your records. Please try again.',
    malformedResponse:
      'The medical report could not be verified safely. Please try again with clearer images or notes.',
    unreadableImage:
      "We couldn't read this image clearly. Try a sharper, well-lit photo.",
    dismiss: 'Dismiss error',
  },
};
