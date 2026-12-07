// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * Fictional health record used by the OpenRecord public demo.
 *
 * Ported from `web/src/lib/mcp/demo-data.ts` (the demo MCP server) and extended
 * with the extra history the demo needs — multi-draw lab trends, a longer
 * billing ledger, and a couple more conversations — so the AI has something
 * real to reason over.
 *
 * Everything here is invented. Homer Simpson is not a patient.
 */

import type {
  AppointmentOffer,
  BillingCharge,
  Conversation,
  EmergencyContact,
  ImagingStudy,
  Insight,
  LabPanel,
  Letter,
  LetterDetail,
  Medication,
  MessageRecipient,
  MessageTopic,
  PatientRecord,
  RequestedRecordRelease,
  SeedChat,
  Visit,
} from './types';

export const DEMO_HOSTNAME = 'mychart.springfieldmed.example.org';
export const DEMO_USERNAME = 'homersimpson742';

export const profile = {
  name: 'Homer J. Simpson',
  preferredName: 'Homer',
  dateOfBirth: '05/12/1956',
  sex: 'Male',
  mrn: 'MRN-7704201',
  primaryCareProvider: 'Dr. Julius Hibbert, MD',
  address: '742 Evergreen Terrace, Springfield, IL 62704',
  phone: '(555) 636-7663',
  email: 'homer.simpson@example.com',
};

const healthSummary = {
  bloodType: 'O+',
  height: '6\'0" (182.9 cm)',
  weight: '260 lbs (117.9 kg)',
  bmi: '35.3',
  bloodPressure: '148/92 mmHg',
  heartRate: '88 bpm',
  lastUpdated: '2026-02-20',
};

export const medications: Medication[] = [
  {
    name: 'Atorvastatin 40mg',
    directions: 'Take 1 tablet by mouth daily at bedtime',
    prescriber: 'Dr. Julius Hibbert',
    pharmacy: 'Springfield Pharmacy',
    refillsRemaining: 3,
    lastFilled: '2026-01-15',
  },
  {
    name: 'Lisinopril 20mg',
    directions: 'Take 1 tablet by mouth daily',
    prescriber: 'Dr. Julius Hibbert',
    pharmacy: 'Springfield Pharmacy',
    refillsRemaining: 2,
    lastFilled: '2026-02-01',
  },
  {
    name: 'Omeprazole 20mg',
    directions: 'Take 1 capsule by mouth daily before breakfast',
    prescriber: 'Dr. Julius Hibbert',
    pharmacy: 'Springfield Pharmacy',
    refillsRemaining: 4,
    lastFilled: '2025-12-10',
  },
  {
    name: 'Metformin 500mg',
    directions: 'Take 1 tablet by mouth twice daily with meals',
    prescriber: 'Dr. Julius Hibbert',
    pharmacy: 'Springfield Pharmacy',
    refillsRemaining: 0,
    lastFilled: '2026-01-20',
  },
];

const allergies = [
  { allergen: 'Penicillin', reaction: 'Hives, rash', severity: 'Moderate', type: 'Medication' },
  { allergen: 'Shrimp', reaction: 'Facial swelling', severity: 'Severe', type: 'Food' },
];

const healthIssues = [
  { condition: 'Obesity', status: 'Active', onsetDate: '2000-01-15', provider: 'Dr. Julius Hibbert' },
  { condition: 'High blood pressure', status: 'Active', onsetDate: '2010-03-20', provider: 'Dr. Julius Hibbert' },
  { condition: 'High cholesterol', status: 'Active', onsetDate: '2010-03-20', provider: 'Dr. Julius Hibbert' },
  { condition: 'Type 2 diabetes mellitus', status: 'Active', onsetDate: '2023-11-15', provider: 'Dr. Julius Hibbert' },
  { condition: 'Chronic radiation exposure (nuclear plant, Sector 7-G)', status: 'Active', onsetDate: '1990-08-01', provider: 'Dr. Julius Hibbert' },
  { condition: 'Crayon lodged in brain (frontal lobe, since childhood)', status: 'Resolved', onsetDate: '1972-05-09', provider: 'Dr. Nick Riviera' },
];

const upcomingVisits: Visit[] = [
  {
    type: 'Office Visit',
    provider: 'Dr. Julius Hibbert',
    department: 'Internal Medicine',
    location: 'Springfield General Hospital, Suite 200',
    date: '2026-03-25',
    time: '10:30 AM',
    status: 'Scheduled',
  },
  {
    type: 'Lab Work',
    provider: 'Lab Services',
    department: 'Laboratory',
    location: 'Springfield General Hospital, 1st Floor',
    date: '2026-03-24',
    time: '8:00 AM',
    status: 'Scheduled',
    instructions: 'Fasting required — nothing to eat or drink (except water) for 12 hours prior.',
  },
];

export const pastVisits = [
  {
    csn: 'WP-demo-csn-physical-2026-01-10',
    type: 'Office Visit',
    provider: 'Dr. Julius Hibbert',
    department: 'Internal Medicine',
    date: '2026-01-10',
    reason: 'Annual Physical',
    diagnoses: ['Obesity (Class II)', 'Hypertension', 'Hyperlipidemia', 'Type 2 Diabetes'],
  },
  {
    csn: 'WP-demo-csn-er-visit-2025-09-14',
    type: 'Emergency Room',
    provider: 'Dr. Nick Riviera',
    department: 'Emergency Medicine',
    date: '2025-09-14',
    reason: 'Chest pain — ruled out cardiac event',
    diagnoses: ['GERD exacerbation'],
  },
  {
    csn: 'WP-demo-csn-diabetes-2025-07-20',
    type: 'Office Visit',
    provider: 'Dr. Julius Hibbert',
    department: 'Internal Medicine',
    date: '2025-07-20',
    reason: 'Diabetes follow-up',
    diagnoses: ['Type 2 Diabetes Mellitus'],
  },
  {
    csn: 'WP-demo-csn-crayon-2024-04-03',
    type: 'Surgical Procedure',
    provider: 'Dr. Nick Riviera',
    department: 'Neurosurgery',
    date: '2024-04-03',
    reason: 'Crayon removal from frontal lobe',
    diagnoses: ['Foreign body, brain'],
  },
];

/**
 * Lab history spans four draws so trends are visible — the "analyze history"
 * skill leans on the repeat out-of-range values rather than a single result.
 */
export const labResults: LabPanel[] = [
  {
    testName: 'Comprehensive Metabolic Panel',
    orderedBy: 'Dr. Julius Hibbert',
    collectedDate: '2026-01-10',
    status: 'Final',
    results: [
      { component: 'Glucose', value: '128', units: 'mg/dL', referenceRange: '70-100', flag: 'High' },
      { component: 'BUN', value: '18', units: 'mg/dL', referenceRange: '7-20', flag: 'Normal' },
      { component: 'Creatinine', value: '1.1', units: 'mg/dL', referenceRange: '0.6-1.2', flag: 'Normal' },
      { component: 'Sodium', value: '141', units: 'mEq/L', referenceRange: '136-145', flag: 'Normal' },
      { component: 'Potassium', value: '4.5', units: 'mEq/L', referenceRange: '3.5-5.1', flag: 'Normal' },
      { component: 'AST', value: '52', units: 'U/L', referenceRange: '10-40', flag: 'High' },
      { component: 'ALT', value: '68', units: 'U/L', referenceRange: '7-56', flag: 'High' },
    ],
  },
  {
    testName: 'Lipid Panel',
    orderedBy: 'Dr. Julius Hibbert',
    collectedDate: '2026-01-10',
    status: 'Final',
    results: [
      { component: 'Total Cholesterol', value: '258', units: 'mg/dL', referenceRange: '<200', flag: 'High' },
      { component: 'LDL Cholesterol', value: '172', units: 'mg/dL', referenceRange: '<130', flag: 'High' },
      { component: 'HDL Cholesterol', value: '34', units: 'mg/dL', referenceRange: '>40', flag: 'Low' },
      { component: 'Triglycerides', value: '260', units: 'mg/dL', referenceRange: '<150', flag: 'High' },
    ],
  },
  {
    testName: 'Hemoglobin A1c',
    orderedBy: 'Dr. Julius Hibbert',
    collectedDate: '2026-01-10',
    status: 'Final',
    results: [{ component: 'HbA1c', value: '7.2', units: '%', referenceRange: '<5.7', flag: 'High' }],
  },
  {
    testName: 'CBC with Differential',
    orderedBy: 'Dr. Julius Hibbert',
    collectedDate: '2026-01-10',
    status: 'Final',
    results: [
      { component: 'WBC', value: '7.2', units: 'K/uL', referenceRange: '4.5-11.0', flag: 'Normal' },
      { component: 'RBC', value: '5.1', units: 'M/uL', referenceRange: '4.5-5.9', flag: 'Normal' },
      { component: 'Hemoglobin', value: '15.2', units: 'g/dL', referenceRange: '13.5-17.5', flag: 'Normal' },
      { component: 'Hematocrit', value: '44.8', units: '%', referenceRange: '38-50', flag: 'Normal' },
      { component: 'Platelets', value: '220', units: 'K/uL', referenceRange: '150-400', flag: 'Normal' },
      { component: 'Ferritin', value: '612', units: 'ng/mL', referenceRange: '24-336', flag: 'High' },
    ],
  },
  {
    testName: 'Iron Studies',
    orderedBy: 'Dr. Julius Hibbert',
    collectedDate: '2025-07-20',
    status: 'Final',
    results: [
      { component: 'Ferritin', value: '588', units: 'ng/mL', referenceRange: '24-336', flag: 'High' },
      { component: 'Serum Iron', value: '191', units: 'ug/dL', referenceRange: '65-175', flag: 'High' },
      { component: 'Transferrin Saturation', value: '58', units: '%', referenceRange: '20-50', flag: 'High' },
    ],
  },
  {
    testName: 'Hemoglobin A1c',
    orderedBy: 'Dr. Julius Hibbert',
    collectedDate: '2025-07-20',
    status: 'Final',
    results: [{ component: 'HbA1c', value: '6.8', units: '%', referenceRange: '<5.7', flag: 'High' }],
  },
  {
    testName: 'Lipid Panel',
    orderedBy: 'Dr. Julius Hibbert',
    collectedDate: '2025-07-20',
    status: 'Final',
    results: [
      { component: 'Total Cholesterol', value: '241', units: 'mg/dL', referenceRange: '<200', flag: 'High' },
      { component: 'LDL Cholesterol', value: '158', units: 'mg/dL', referenceRange: '<130', flag: 'High' },
      { component: 'HDL Cholesterol', value: '36', units: 'mg/dL', referenceRange: '>40', flag: 'Low' },
      { component: 'Triglycerides', value: '235', units: 'mg/dL', referenceRange: '<150', flag: 'High' },
    ],
  },
  {
    testName: 'Comprehensive Metabolic Panel',
    orderedBy: 'Dr. Nick Riviera',
    collectedDate: '2025-09-14',
    status: 'Final',
    results: [
      { component: 'Glucose', value: '141', units: 'mg/dL', referenceRange: '70-100', flag: 'High' },
      { component: 'AST', value: '48', units: 'U/L', referenceRange: '10-40', flag: 'High' },
      { component: 'ALT', value: '61', units: 'U/L', referenceRange: '7-56', flag: 'High' },
      { component: 'Troponin I', value: '<0.01', units: 'ng/mL', referenceRange: '<0.04', flag: 'Normal' },
    ],
  },
  {
    testName: 'Hemoglobin A1c',
    orderedBy: 'Dr. Julius Hibbert',
    collectedDate: '2024-12-02',
    status: 'Final',
    results: [{ component: 'HbA1c', value: '6.4', units: '%', referenceRange: '<5.7', flag: 'High' }],
  },
  {
    testName: 'Iron Studies',
    orderedBy: 'Dr. Julius Hibbert',
    collectedDate: '2024-12-02',
    status: 'Final',
    results: [
      { component: 'Ferritin', value: '549', units: 'ng/mL', referenceRange: '24-336', flag: 'High' },
      { component: 'Serum Iron', value: '184', units: 'ug/dL', referenceRange: '65-175', flag: 'High' },
    ],
  },
];

export const messages: Conversation[] = [
  {
    id: 'msg-001',
    subject: 'Lab Results Available',
    from: 'Dr. Julius Hibbert',
    date: '2026-01-12',
    preview: 'Your lab results from your annual physical are now available. We need to discuss a few things...',
    messages: [
      {
        from: 'Dr. Julius Hibbert',
        date: '2026-01-12',
        body: "Hi Homer, your lab results from your annual physical are in. Your A1c has crept up to 7.2% and your liver enzymes are elevated. Your cholesterol is also still above target despite the Atorvastatin. We really need to talk about diet — and I mean it this time. Please come in for a follow-up. Also, please continue all your current medications.",
        attachments: [{ attachmentId: 'att-001', name: 'Low-cholesterol diet plan.pdf', mimeType: 'application/pdf', sizeBytes: 184_320 }],
      },
      {
        from: 'Homer Simpson',
        date: '2026-01-13',
        body: "Thanks Doc. I'll try to cut back on the donuts. Can I at least keep the ones with sprinkles?",
      },
    ],
  },
  {
    id: 'msg-002',
    subject: 'Prescription Renewal Request',
    from: 'Homer Simpson',
    date: '2025-12-05',
    preview: 'I need a refill on my Omeprazole...',
    messages: [
      {
        from: 'Homer Simpson',
        date: '2025-12-05',
        body: 'Hi Dr. Hibbert, I need a refill on my Omeprazole. The heartburn is really bad when I eat spicy food. My pharmacy is Springfield Pharmacy on Main St. Thanks!',
      },
      {
        from: 'Dr. Julius Hibbert',
        date: '2025-12-05',
        body: "Hi Homer, I've sent the renewal to your pharmacy. It should be ready for pickup tomorrow. Have you considered eating fewer chili dogs? Just a thought!",
      },
    ],
  },
  {
    id: 'msg-003',
    subject: 'Itemized statement request — ER visit',
    from: 'Homer Simpson',
    date: '2025-10-02',
    preview: 'Could I get an itemized statement for the September ER visit...',
    messages: [
      {
        from: 'Homer Simpson',
        date: '2025-10-02',
        body: 'Hi, could I please get an itemized statement for the emergency room visit on 09/14/2025? The $420 balance seems high for a visit where nothing was found. Thanks.',
      },
      {
        from: 'Patient Accounts',
        date: '2025-10-04',
        body: "Hello Mr. Simpson, we've mailed an itemized statement for the 09/14/2025 emergency department encounter. Please allow 7-10 business days for delivery.",
      },
    ],
  },
];

/**
 * Billing ledger. Note the ER visit already has an itemization request in
 * messages (msg-003) — the "find bills to itemize" skill should skip it.
 */
export const billing: BillingCharge[] = [
  {
    date: '2026-01-10',
    description: 'Office Visit — Annual Physical',
    provider: 'Dr. Julius Hibbert',
    totalCharge: '$450.00',
    insurancePaid: '$382.50',
    patientResponsibility: '$67.50',
    status: 'Paid',
  },
  {
    date: '2026-01-10',
    description: 'Laboratory Services',
    provider: 'Springfield General Hospital Lab',
    totalCharge: '$380.00',
    insurancePaid: '$323.00',
    patientResponsibility: '$57.00',
    status: 'Paid',
  },
  {
    date: '2025-09-14',
    description: 'Emergency Room Visit',
    provider: 'Dr. Nick Riviera',
    totalCharge: '$2,800.00',
    insurancePaid: '$2,380.00',
    patientResponsibility: '$420.00',
    status: 'Payment Plan',
  },
  {
    date: '2025-09-14',
    description: 'Radiology — Chest X-Ray, PA and Lateral',
    provider: 'Springfield General Hospital Radiology',
    totalCharge: '$610.00',
    insurancePaid: '$421.00',
    patientResponsibility: '$189.00',
    status: 'Outstanding',
  },
  {
    date: '2025-07-20',
    description: 'Office Visit — Diabetes Follow-Up',
    provider: 'Dr. Julius Hibbert',
    totalCharge: '$285.00',
    insurancePaid: '$243.00',
    patientResponsibility: '$42.00',
    status: 'Paid',
  },
  {
    date: '2024-04-03',
    description: 'Surgical Procedure — Neurosurgery',
    provider: 'Dr. Nick Riviera',
    totalCharge: '$18,400.00',
    insurancePaid: '$15,640.00',
    patientResponsibility: '$2,760.00',
    status: 'Payment Plan',
  },
];

const careTeam = [
  { name: 'Dr. Julius Hibbert, MD', role: 'Primary Care Provider', specialty: 'Internal Medicine', phone: '(555) 234-5678' },
  { name: 'Dr. Nick Riviera, MD', role: 'Specialist', specialty: 'General Surgery', phone: '(555) 345-6789' },
  { name: 'Nurse Ruth Powers, RN', role: 'Care Coordinator', specialty: 'Nursing', phone: '(555) 234-5680' },
];

const insurance = [
  {
    plan: 'Springfield Nuclear Power Plant — PPO',
    memberId: 'SNPP-7704201',
    groupNumber: 'GRP-SECTOR7G',
    subscriber: 'Homer J. Simpson',
    effectiveDate: '2025-01-01',
    copay: { office: '$30', specialist: '$50', urgentCare: '$75', er: '$200' },
    deductible: '$1,500 individual',
    outOfPocketMax: '$6,000 individual',
  },
];

/**
 * The benefit accumulators, as MyChart's own `GetBenefitsSummary` shapes them:
 * keyed by billing guarantor account, with the account-wide and patient-only
 * tallies kept apart because they are different numbers.
 */
const insuranceBenefits = [
  {
    guarantorNumber: '7704201',
    patientName: 'Homer J. Simpson',
    payerName: 'Springfield Mutual Health',
    coverageName: 'Springfield Nuclear Power Plant — PPO',
    lastUpdatedText: 'Last updated 2/14/2026',
    deductible: {
      name: 'In-network deductible',
      network: 'In Network',
      accountBucket: {
        type: 'Family',
        totalAmount: '$3,000.00',
        usedAmount: '$1,910.00',
        remainingAmount: '$1,090.00',
        rollPeriodEndDate: '12/31/2026',
      },
      patientBucket: {
        type: 'Individual',
        totalAmount: '$1,500.00',
        usedAmount: '$1,140.00',
        remainingAmount: '$360.00',
        rollPeriodEndDate: '12/31/2026',
      },
    },
    moop: {
      name: 'In-network out-of-pocket maximum',
      network: 'In Network',
      accountBucket: {
        type: 'Family',
        totalAmount: '$12,000.00',
        usedAmount: '$2,640.00',
        remainingAmount: '$9,360.00',
        rollPeriodEndDate: '12/31/2026',
      },
      patientBucket: {
        type: 'Individual',
        totalAmount: '$6,000.00',
        usedAmount: '$1,580.00',
        remainingAmount: '$4,420.00',
        rollPeriodEndDate: '12/31/2026',
      },
    },
  },
];

// Organization-level, not part of any patient's record: the payers this
// hospital's portal offers when adding a coverage — the same list whichever
// patient is active, exactly as the real endpoint behaves. Field names mirror
// the real standard object: MyChart's own `Payors` / `Fields` / `CanUpload`,
// with `requiredFields` / `optionalFields` derived from the 1|2 levels.
function payer(Name: string, ID: string, required: string[], optional: string[] = []) {
  const Fields: Record<string, number> = {};
  for (const f of required) Fields[f] = 2;
  for (const f of optional) Fields[f] = 1;
  return { ID, Name, Fields, requiredFields: required, optionalFields: optional, CanUpload: true, IsNonConfiguredPayer: false };
}

const SUBSCRIBER_REQUIRED = ['MemberId', 'SubscriberFirstName', 'SubscriberLastName'];
const SUBSCRIBER_OPTIONAL = ['SubscriberId', 'SubscriberDateOfBirth'];

export const insurancePayers = {
  Payors: [
    payer('Springfield Mutual Health', 'WP-24Q7mK2vX9cL4nR8tB1wZ5yP3', SUBSCRIBER_REQUIRED, SUBSCRIBER_OPTIONAL),
    payer('Springfield Mutual Health - Medicare Advantage', 'WP-24Z3nW8bK1vT6yC9mQ2xL5pR7', SUBSCRIBER_REQUIRED, SUBSCRIBER_OPTIONAL),
    payer('Shelbyville Blue Cross', 'WP-24L5pR9cX2vB7nK4mT1wQ8yZ3', SUBSCRIBER_REQUIRED, ['GroupNumber', ...SUBSCRIBER_OPTIONAL]),
    payer('Medicare', 'WP-24B8yT3nQ6vK1cX9mR4wL7pZ2', ['MemberId']),
    payer('Globex Corporation Employee Health Plan', 'WP-24X2vB6nK9cQ4mT7wR1yL8pZ5', SUBSCRIBER_REQUIRED, SUBSCRIBER_OPTIONAL),
    payer('Springfield Nuclear Power Plant Employee Health Plan', 'WP-24N6kM3pV8rB2uW5xC1eY9tL4', SUBSCRIBER_REQUIRED, ['GroupNumber', ...SUBSCRIBER_OPTIONAL]),
  ],
};

// Account settings, in the shape `get_notification_preferences` and
// `get_account_settings` return (json mode). Fictional, like everything here.
const media = (channel: 'Email' | 'Text' | 'Push' | 'Mail', status: 'On' | 'Off' | 'LockedOn') => ({
  type: { Email: '1', Mail: '3', Push: '6', Text: '100' }[channel],
  channel,
  toggleStatus: { Off: 0, On: 1, LockedOn: 3 }[status],
  status,
});
const topic = (title: string, medias: ReturnType<typeof media>[]) => ({
  title,
  description: '',
  medias,
  channelsOn: medias.filter((m) => m.status !== 'Off').map((m) => m.channel),
  requiredForPaperlessBilling: title === 'Statement',
  additionalItemSection: null,
});

export const notificationPreferences = {
  groupers: [
    { title: 'Appointments', description: 'Reminders and updates about upcoming appointments', otherPreferencesLinkText: null, concepts: [
      topic('Reminders', [media('Email', 'On'), media('Text', 'On'), media('Push', 'On')]),
      topic('Wait List Offer', [media('Email', 'On'), media('Text', 'Off')]),
    ] },
    { title: 'Messages', description: 'New messages and letters', otherPreferencesLinkText: null, concepts: [
      topic('New Message', [media('Email', 'On'), media('Text', 'Off'), media('Push', 'On')]),
    ] },
    { title: 'Health', description: 'Test results and prescriptions', otherPreferencesLinkText: null, concepts: [
      topic('Test Result', [media('Email', 'On'), media('Text', 'On'), media('Push', 'On')]),
      topic('Prescription', [media('Email', 'Off'), media('Text', 'On')]),
    ] },
    { title: 'Billing', description: 'Statements and payment reminders', otherPreferencesLinkText: null, concepts: [
      topic('Statement', [media('Email', 'On'), media('Mail', 'Off')]),
    ] },
    { title: 'Account Management', description: 'Changes to your account', otherPreferencesLinkText: null, concepts: [
      topic('Password Changed', [media('Email', 'LockedOn'), media('Text', 'Off')]),
    ] },
  ],
  smsFlagOn: true,
  userAcceptsSms: true,
  contactInformation: {
    email: 'homer.simpson@example.com',
    mobilePhone: '(555) 636-7663',
    emailPending: false,
    mobilePending: false,
    mobileIsVerified: true,
    mediaTypesMissingContactMethod: [],
    proxyContextName: '',
  },
};

const paperless = (status: number, statusName: string, allowSignup: boolean, allowCancel: boolean) => ({ status, statusName, allowSignup, allowCancel });

export const accountSettings = {
  paperless: {
    billingInfo: paperless(1, 'SignedUp', true, true),
    eobInfo: paperless(-1, 'NotEligible', false, false),
    invoiceInfo: paperless(-1, 'NotEligible', false, false),
    avsInfo: paperless(3, 'NoResponse', true, false),
  },
  resultsRelease: {
    options: [
      { value: '1', titleUtf8: 'Show me test results as soon as possible' },
      { value: '2', titleUtf8: 'Wait to show me test results' },
    ],
    chosenRRPreference: '',
    chosenRRPreferenceTitle: null,
  },
  security: {
    passwordLastUpdated: 'Mar 3, 2026',
    twoFactorEmailSmsOn: true,
    twoFactorTOTPOn: false,
    twoFactorRequired: true,
    allowEmailSmsToggle: false,
    allowTotpToggle: true,
    passkeyLoginAvailable: true,
    rememberWebDevices: false,
    rememberWebDevicesAllowed: false,
    passwordChangeAvailable: true,
    isMyChartCentral: false,
    deactivateAccountAllowed: true,
  },
  textMessaging: {
    consentData: { phone: '(555) 636-7663', shortCodesConsent: { '55555': true } },
    primarySender: { shortCode: '55555', displayName: '', termsAndConditionsURL: '' },
    secondarySenders: [],
  },
  careEverywhere: {
    isPatientOptedIn: true,
    canChangeCeStatus: true,
    doesPatientReqConsent: false,
    hasAuthsOnFile: false,
    needsAuthorization: false,
  },
  unavailable: [] as string[],
};

const immunizations = [
  { vaccine: 'Influenza (Flu)', date: '2025-10-15', site: 'Left arm', provider: 'Springfield General Hospital' },
  { vaccine: 'COVID-19 Booster (Pfizer)', date: '2025-09-20', site: 'Left arm', provider: 'Springfield General Hospital' },
  { vaccine: 'Tdap', date: '2022-06-10', site: 'Right arm', provider: 'Dr. Julius Hibbert' },
  { vaccine: 'Hepatitis B — Dose 3', date: '2015-03-01', site: 'Left arm', provider: 'Springfield General Hospital' },
];

const preventiveCare = [
  { item: 'Annual Physical Exam', status: 'Completed', dueDate: '2027-01-10', lastCompleted: '2026-01-10' },
  { item: 'Flu Vaccine', status: 'Completed', dueDate: '2026-10-01', lastCompleted: '2025-10-15' },
  { item: 'Colonoscopy', status: 'Overdue', dueDate: '2025-05-12', lastCompleted: '2015-05-12' },
  { item: 'Dental Cleaning', status: 'Overdue', dueDate: '2024-06-01', lastCompleted: '2023-06-15' },
  { item: 'Diabetes Eye Exam', status: 'Due', dueDate: '2026-06-01', lastCompleted: '2024-11-20' },
];

const referrals = [
  {
    referralTo: 'Dr. Nick Riviera, MD — Cardiology',
    reason: 'Cardiac risk assessment',
    referredBy: 'Dr. Julius Hibbert',
    date: '2025-09-14',
    status: 'Completed',
    expirationDate: '2026-03-14',
  },
];

const medicalHistory = {
  pastConditions: [
    { condition: 'Crayon Lodged in Brain', year: '2024', status: 'Resolved' },
    { condition: 'Myocardial Infarction (mild)', year: '2020', status: 'Resolved' },
    { condition: 'Broken Thumb', year: '2016', status: 'Resolved' },
  ],
  surgicalHistory: [
    { procedure: 'Coronary Artery Bypass Graft (CABG)', year: '2020', provider: 'Springfield General Hospital' },
    { procedure: 'Craniotomy — Crayon Removal', year: '2024', provider: 'Dr. Nick Riviera' },
    { procedure: 'Appendectomy', year: '2010', provider: 'Springfield General Hospital' },
  ],
  familyHistory: [
    { relation: 'Father', conditions: ['Coronary Artery Disease', 'Hypertension'] },
    { relation: 'Mother', conditions: ['Osteoporosis'] },
    { relation: 'Paternal Grandfather', conditions: ['Type 2 Diabetes', 'Stroke'] },
  ],
};

const visitNotes = {
  csn: 'WP-demo-csn-er-visit-2025-09-14',
  lrpId: 'WP-demo-lrp-er-visit-2025-09-14',
  depPhoneNumber: '555-555-0142',
  isAtLeastOneNoteSensitive: false,
  notes: [
    {
      hnoId: 'WP-demo-hno-ed-attending',
      hnoDat: 'WP-demo-hnodat-1',
      displayName: 'ED Attending Note',
      iso: '2025-09-14T22:18:00-04:00',
      isAddendum: false,
      isNoteSensitive: false,
      providerName: 'Nick Riviera, MD',
      providerMagicId: 'WP-demo-mid-riviera',
    },
    {
      hnoId: 'WP-demo-hno-triage',
      hnoDat: 'WP-demo-hnodat-2',
      displayName: 'ED Triage Note',
      iso: '2025-09-14T21:42:00-04:00',
      isAddendum: false,
      isNoteSensitive: false,
      providerName: 'Selma Bouvier, RN',
      providerMagicId: 'WP-demo-mid-bouvier',
    },
  ],
};

const noteContentByHnoId: Record<string, { contentHtml: string; contentCss: string }> = {
  'WP-demo-hno-ed-attending': {
    contentHtml:
      '<div class="fmtConv1"><h3>ED Attending Note</h3><p><strong>Chief Complaint:</strong> Chest pain after dinner.</p><p><strong>HPI:</strong> Male presents with substernal chest discomfort beginning ~45 minutes after a large meal. Pain reproducible with palpation. No diaphoresis, no radiation, no shortness of breath.</p><p><strong>Workup:</strong> EKG sinus rhythm, no ST changes. Troponin x2 negative.</p><p><strong>Assessment:</strong> Musculoskeletal chest pain + GERD exacerbation.</p><p><strong>Plan:</strong> Discharge with omeprazole 20mg daily x14 days. Follow up with PCP. Counseled on portion sizes.</p></div>',
    contentCss: '.fmtConv1 { font-family: Arial, sans-serif; }',
  },
  'WP-demo-hno-triage': {
    contentHtml:
      '<div class="fmtConv1"><h3>ED Triage Note</h3><p><strong>Vitals on arrival:</strong> BP 152/94, HR 102, RR 18, SpO2 98% RA, Temp 98.4&deg;F.</p><p><strong>Triage:</strong> Patient arrived ambulatory at 21:42 complaining of mid-chest pain x 30 minutes. Pain 6/10, worse with deep breath. Denies SOB, nausea, diaphoresis.</p><p><strong>ESI Level:</strong> 2 (high acuity, possible cardiac).</p><p>&mdash; Selma Bouvier, RN</p></div>',
    contentCss: '.fmtConv1 { font-family: Arial, sans-serif; }',
  },
};

const visitAVS = {
  contentHtml:
    '<div class="avs"><header><h2>After Visit Summary</h2><p>Springfield General Hospital &mdash; Emergency Department</p><p>Visit Date: September 14, 2025</p></header><section><h3>Reason for Visit</h3><p>Chest pain &mdash; ruled out cardiac event.</p></section><section><h3>Diagnoses</h3><ul><li>GERD exacerbation</li><li>Musculoskeletal chest pain</li></ul></section><section><h3>Discharge Instructions</h3><ul><li>Take omeprazole 20mg by mouth daily for 14 days.</li><li>Avoid lying down for 2 hours after eating.</li><li>Reduce portion sizes; consider smaller, more frequent meals.</li><li>Return to ER for: worsening chest pain, shortness of breath, sweating, pain radiating to arm or jaw.</li></ul></section><section><h3>Follow-up</h3><p>Schedule a visit with Dr. Julius Hibbert (Internal Medicine) within 1-2 weeks.</p></section></div>',
  contentCss: '.avs { font-family: Georgia, serif; max-width: 720px; }',
};

const letters: Letter[] = [
  {
    title: 'After Visit Summary — Annual Physical',
    date: '2026-01-10',
    provider: 'Dr. Julius Hibbert',
    type: 'After Visit Summary',
    summary:
      'Patient seen for annual physical. BP elevated at 148/92. A1c 7.2%, up from 6.8%. LDL 172, well above goal. Liver enzymes mildly elevated. Continue all medications, increase Atorvastatin to 40mg. Counseled on diet and exercise. Follow up in 3 months.',
    hnoId: 'WP-demo-hno-letter-physical',
    csn: 'WP-demo-csn-physical-2026-01-10',
  },
  {
    title: 'After Visit Summary — ER Visit',
    date: '2025-09-14',
    provider: 'Dr. Nick Riviera',
    type: 'After Visit Summary',
    summary:
      'Patient presented with acute chest pain after eating. EKG normal, troponin negative x2. Chest pain reproduced with palpation — musculoskeletal and GERD exacerbation. Discharged with instructions to follow up with PCP.',
    hnoId: 'WP-demo-hno-letter-er',
    csn: 'WP-demo-csn-er-visit-2025-09-14',
  },
  {
    title: 'Work Excuse Letter',
    date: '2025-09-15',
    provider: 'Dr. Nick Riviera',
    type: 'Letter',
    summary: 'Excuse from work for one shift following an emergency department visit.',
    hnoId: 'WP-demo-hno-letter-work',
    csn: 'WP-demo-csn-er-visit-2025-09-14',
  },
];

/**
 * Letter bodies, keyed by the `hnoId` the list above carries.
 *
 * The real `get_letter_details` returns one field — `bodyHTML` — and answers an
 * unknown hnoId with an empty one, so the demo does the same.
 */
const letterDetailsByHnoId: Record<string, LetterDetail> = {
  'WP-demo-hno-letter-physical': {
    bodyHTML:
      '<div class="letter"><p>Springfield General Hospital &mdash; Internal Medicine</p><p>January 10, 2026</p><p>Dear Mr. Simpson,</p><p>Thank you for coming in for your annual physical. Your blood pressure was 148/92, which is above the goal of 130/80. Your hemoglobin A1c is 7.2%, up from 6.8% in July, and your LDL cholesterol is 172 mg/dL.</p><p>I have increased your atorvastatin to 40mg nightly. Please continue lisinopril and metformin as prescribed. I would like to see you again in three months with a repeat A1c and metabolic panel drawn beforehand.</p><p>In the meantime: a 20-minute daily walk and smaller portions at dinner will move all three of these numbers.</p><p>Sincerely,<br />Julius Hibbert, MD</p></div>',
  },
  'WP-demo-hno-letter-er': {
    bodyHTML:
      '<div class="letter"><p>Springfield General Hospital &mdash; Emergency Department</p><p>September 14, 2025</p><p>Dear Mr. Simpson,</p><p>You were seen this evening for chest pain that began after a meal. Your electrocardiogram was normal and two troponin measurements were negative, which rules out a heart attack as the cause of tonight&rsquo;s pain.</p><p>The most likely explanation is reflux together with muscular chest wall pain. Take omeprazole 20mg each morning for fourteen days and avoid lying down within two hours of eating.</p><p>Return immediately if the pain returns with sweating, shortness of breath, or pain spreading to your arm or jaw.</p><p>Sincerely,<br />Nick Riviera, MD</p></div>',
  },
  'WP-demo-hno-letter-work': {
    bodyHTML:
      '<div class="letter"><p>September 15, 2025</p><p>To Whom It May Concern:</p><p>Mr. Homer Simpson was evaluated in our emergency department on September 14, 2025 and is excused from work for one shift. He may return to full duty with no restrictions.</p><p>Sincerely,<br />Nick Riviera, MD</p></div>',
  },
};

const vitals = [
  {
    date: '2026-01-10',
    measurements: [
      { name: 'Blood Pressure', value: '148/92', units: 'mmHg' },
      { name: 'Heart Rate', value: '88', units: 'bpm' },
      { name: 'Temperature', value: '98.6', units: '°F' },
      { name: 'Weight', value: '260', units: 'lbs' },
      { name: 'Height', value: '72', units: 'in' },
      { name: 'BMI', value: '35.3', units: 'kg/m²' },
      { name: 'SpO2', value: '97', units: '%' },
    ],
  },
  {
    date: '2025-09-14',
    measurements: [
      { name: 'Blood Pressure', value: '155/98', units: 'mmHg' },
      { name: 'Heart Rate', value: '102', units: 'bpm' },
      { name: 'Temperature', value: '98.8', units: '°F' },
      { name: 'Weight', value: '258', units: 'lbs' },
    ],
  },
  {
    date: '2025-07-20',
    measurements: [
      { name: 'Blood Pressure', value: '146/90', units: 'mmHg' },
      { name: 'Heart Rate', value: '84', units: 'bpm' },
      { name: 'Weight', value: '254', units: 'lbs' },
      { name: 'BMI', value: '34.5', units: 'kg/m²' },
    ],
  },
];

const emergencyContacts: EmergencyContact[] = [
  { id: 'ec-001', name: 'Marge Simpson', relationship: 'Spouse', phone: '(555) 636-7664' },
  { id: 'ec-002', name: 'Bart Simpson', relationship: 'Son', phone: '(555) 636-7665' },
];

const documents = [
  { title: 'Annual Physical Results 2026', date: '2026-01-10', type: 'Clinical Document', provider: 'Dr. Julius Hibbert' },
  { title: 'ER Visit — Chest Pain Workup', date: '2025-09-14', type: 'Clinical Document', provider: 'Dr. Nick Riviera' },
];

const goals = [
  { goal: 'Lose 30 lbs — target weight 230 lbs', setBy: 'Dr. Julius Hibbert', status: 'Not Started', targetDate: '2026-07-01' },
  { goal: 'Lower A1c below 6.5%', setBy: 'Dr. Julius Hibbert', status: 'In Progress', targetDate: '2026-06-01' },
  { goal: 'Walk 20 minutes daily', setBy: 'Homer Simpson', status: 'Off Track', targetDate: 'Ongoing' },
];

const upcomingOrders = [
  {
    orderType: 'Lab',
    testName: 'Hemoglobin A1c',
    orderedBy: 'Dr. Julius Hibbert',
    orderDate: '2026-01-10',
    instructions: 'Recheck A1c in 3 months. No fasting required.',
  },
  {
    orderType: 'Lab',
    testName: 'Comprehensive Metabolic Panel with Hepatic Function',
    orderedBy: 'Dr. Julius Hibbert',
    orderDate: '2026-01-10',
    instructions: 'Monitor liver enzymes and glucose. Fasting 12 hours prior.',
  },
];

const questionnaires = [
  {
    name: 'Pre-Visit Questionnaire',
    assignedDate: '2026-03-18',
    dueDate: '2026-03-25',
    status: 'Not Started',
    appointment: 'Office Visit with Dr. Hibbert — 03/25/2026',
  },
];

const careJourneys = [
  {
    name: 'Diabetes Management',
    status: 'Active',
    startDate: '2023-11-15',
    provider: 'Dr. Julius Hibbert',
    nextStep: 'Follow-up visit — March 25, 2026',
  },
  {
    name: 'Cardiac Risk Reduction',
    status: 'Active',
    startDate: '2020-06-01',
    provider: 'Dr. Julius Hibbert',
    nextStep: 'Lipid panel recheck — March 2026',
  },
];

const activityFeed = [
  { date: '2026-03-18', type: 'Questionnaire', description: 'Pre-Visit Questionnaire assigned for upcoming appointment' },
  { date: '2026-01-12', type: 'Message', description: 'New message from Dr. Julius Hibbert regarding lab results' },
  { date: '2026-01-10', type: 'Lab Results', description: 'Lab results available: CMP, CBC, Lipid Panel, HbA1c' },
  { date: '2026-01-10', type: 'Visit', description: 'After Visit Summary available for Annual Physical' },
  { date: '2025-10-15', type: 'Immunization', description: 'Flu vaccine administered at Springfield General Hospital' },
];

const educationMaterials = [
  { title: 'Managing Type 2 Diabetes', assignedBy: 'Dr. Julius Hibbert', date: '2023-11-15', category: 'Diabetes' },
  { title: 'Heart-Healthy Diet Guidelines', assignedBy: 'Dr. Julius Hibbert', date: '2020-06-01', category: 'Heart Health' },
  { title: 'Understanding Your Cholesterol Numbers', assignedBy: 'Dr. Julius Hibbert', date: '2019-01-22', category: 'Heart Health' },
];

const ehiExport = {
  availableFormats: ['FHIR R4 (JSON)', 'C-CDA (XML)'],
  lastExport: '2025-11-01',
  note: 'Electronic Health Information export available per 21st Century Cures Act.',
};

/**
 * Requested Records: where an EHI export is collected once Epic has built it.
 *
 * Homer already has one, available and unexpired — so `get_requested_records`
 * has something to report and `request_ehi_export` refuses a second, which is
 * MyChart's own rule (one outstanding request per record). Bart's record has
 * none, so the request path is exercisable there.
 */
const requestedRecords: RequestedRecordRelease[] = [
  {
    releaseId: 'REL-2025-11-0417',
    type: 'EHI',
    title: 'Electronic health information export',
    status: 'Available',
    requestDate: '2025-11-01',
    expireDate: '2026-12-31',
    canDownload: true,
    password: 'demo-package-password',
  },
];

/**
 * Imaging. The chest X-ray has pictures and therefore an `image_id`; the
 * ultrasound is a report only and carries `null`, which is exactly how the real
 * registry marks the difference — `download_imaging_study` refuses the second.
 */
export const imagingResults: ImagingStudy[] = [
  {
    study: 'Chest X-Ray, PA and Lateral',
    date: '2025-09-14',
    orderedBy: 'Dr. Nick Riviera',
    facility: 'Springfield General Hospital Radiology',
    status: 'Final',
    hasImages: true,
    seriesCount: 2,
    impression:
      'Heart mildly enlarged. Lungs are clear. No acute cardiopulmonary disease. Recommend echocardiogram for further evaluation of cardiomegaly.',
    imageId: 'ZmRpOmRlbW8tY2hlc3QteHJheQ',
    series: [
      { seriesUID: '1.2.826.0.1.3680043.demo.1.1', seriesDescription: 'PA', imageCount: 1 },
      { seriesUID: '1.2.826.0.1.3680043.demo.1.2', seriesDescription: 'Lateral', imageCount: 1 },
    ],
  },
  {
    study: 'Ultrasound, Abdomen Complete',
    date: '2026-01-18',
    orderedBy: 'Dr. Julius Hibbert',
    facility: 'Springfield General Hospital Radiology',
    status: 'Final',
    hasImages: false,
    seriesCount: 0,
    impression:
      'Increased hepatic echogenicity consistent with hepatic steatosis. No focal lesion. Gallbladder without stones. Correlate with the elevated liver enzymes on the January panel.',
    imageId: null,
    series: [],
  },
];

const linkedAccounts = [
  { organization: 'Springfield General Hospital', hostname: DEMO_HOSTNAME, status: 'Active' },
  { organization: 'Shelbyville Regional Medical', hostname: 'mychart.shelbyvillemed.example.org', status: 'Available to link' },
];

const messageRecipients: MessageRecipient[] = [
  { displayName: 'Dr. Julius Hibbert', specialty: 'Internal Medicine', department: 'Primary Care' },
  { displayName: 'Dr. Nick Riviera', specialty: 'General Surgery', department: 'Surgery' },
  { displayName: 'Nurse Ruth Powers', specialty: 'Nursing', department: 'Care Coordination' },
  { displayName: 'Patient Accounts', specialty: 'Billing', department: 'Patient Financial Services' },
];

/**
 * Topics a new message can be filed under. Separate from the recipients because
 * MyChart serves them from a different endpoint, and the registry exposes them
 * as their own tool (`get_message_topics`).
 */
export const messageTopics: MessageTopic[] = [
  { displayName: 'Medical Question', value: 'TOPIC-001' },
  { displayName: 'Medication Refill', value: 'TOPIC-002' },
  { displayName: 'Appointment Request', value: 'TOPIC-003' },
  { displayName: 'Test Results Question', value: 'TOPIC-004' },
  { displayName: 'Billing Question', value: 'TOPIC-005' },
  { displayName: 'Other', value: 'TOPIC-006' },
];

const availableAppointments: AppointmentOffer[] = [
  {
    provider: 'Dr. Julius Hibbert',
    department: 'Internal Medicine',
    location: 'Springfield General Hospital, Suite 200',
    visitType: 'Office Visit',
    slots: [
      { date: '2026-04-02', time: '9:00 AM', slotId: 'slot-001' },
      { date: '2026-04-02', time: '10:30 AM', slotId: 'slot-002' },
      { date: '2026-04-03', time: '2:00 PM', slotId: 'slot-003' },
      { date: '2026-04-07', time: '11:00 AM', slotId: 'slot-004' },
    ],
  },
  {
    provider: 'Dr. Nick Riviera',
    department: 'General Surgery',
    location: 'Springfield General Hospital, Suite 105',
    visitType: 'Follow-Up',
    slots: [
      { date: '2026-04-04', time: '1:00 PM', slotId: 'slot-005' },
      { date: '2026-04-08', time: '3:30 PM', slotId: 'slot-006' },
    ],
  },
  {
    provider: 'Lab Services',
    department: 'Laboratory',
    location: 'Springfield General Hospital, 1st Floor',
    visitType: 'Lab Work',
    slots: [
      { date: '2026-04-01', time: '7:30 AM', slotId: 'slot-007' },
      { date: '2026-04-01', time: '8:00 AM', slotId: 'slot-008' },
      { date: '2026-04-02', time: '7:30 AM', slotId: 'slot-009' },
      { date: '2026-04-03', time: '8:30 AM', slotId: 'slot-010' },
    ],
  },
  // The home-screen "Colonoscopy overdue" card promises open slots — without a
  // Colonoscopy visit type in the pool, that flow dead-ends every time.
  {
    provider: 'Springfield Endoscopy Center',
    department: 'Gastroenterology',
    location: 'Springfield General Hospital, Suite 310',
    visitType: 'Colonoscopy',
    slots: [
      { date: '2026-04-09', time: '8:00 AM', slotId: 'slot-011' },
      { date: '2026-04-16', time: '9:30 AM', slotId: 'slot-012' },
      { date: '2026-04-23', time: '8:00 AM', slotId: 'slot-013' },
    ],
  },
];

/**
 * Health-system directory used by the provider picker during onboarding.
 * A handful of invented systems plus the demo instance.
 */
export const directory = [
  { name: 'Springfield General Hospital', hostname: DEMO_HOSTNAME, city: 'Springfield, IL' },
  { name: 'Shelbyville Regional Medical', hostname: 'mychart.shelbyvillemed.example.org', city: 'Shelbyville, IL' },
  { name: 'Capital City Health Network', hostname: 'mychart.capitalcityhealth.example.org', city: 'Capital City, IL' },
  { name: 'Ogdenville Community Care', hostname: 'mychart.ogdenville.example.org', city: 'Ogdenville, IL' },
  { name: 'North Haverbrook Medical Group', hostname: 'mychart.northhaverbrook.example.org', city: 'North Haverbrook, IL' },
];

/**
 * A stand-in for CMS's NPI Registry, holding the demo's own providers.
 *
 * The real `lookup_npi` / `search_npi_registry` capabilities call the public
 * registry at npiregistry.cms.hhs.gov, which would answer with real people —
 * so the demo answers with its own cast instead. Every number here is a
 * well-formed NPI (ten digits with a correct check digit), so a visitor who
 * pastes one into the real registry gets a "not found", not a "malformed".
 *
 * The field names are the registry's own — `number`, `enumeration_type`, and
 * the four derived fields the processor computes (`providerName`,
 * `primarySpecialty`, `primaryAddress`, `primaryPhone`). See
 * `scrapers/npi/README.md`. A demo answering in a shape the real capability
 * never returns would teach a visitor the wrong thing about the product.
 */
export const npiProviders = [
  {
    number: '1234567893',
    enumeration_type: 'NPI-1',
    providerName: 'JULIUS HIBBERT, MD',
    primarySpecialty: 'Internal Medicine',
    primaryAddress: '742 Evergreen Medical Plaza, Springfield, IL 62704',
    primaryPhone: '5552345678',
    taxonomies: ['Internal Medicine', 'Family Medicine'],
    city: 'Springfield',
    state: 'IL',
    postalCode: '62704',
  },
  {
    number: '1053380212',
    enumeration_type: 'NPI-1',
    providerName: 'NICK RIVIERA, MD',
    primarySpecialty: 'Surgery',
    primaryAddress: '1 Riviera Way, Springfield, IL 62704',
    primaryPhone: '5553456789',
    taxonomies: ['Surgery'],
    city: 'Springfield',
    state: 'IL',
    postalCode: '62704',
  },
  {
    number: '1245319599',
    enumeration_type: 'NPI-1',
    providerName: 'RUTH POWERS, RN',
    primarySpecialty: 'Registered Nurse',
    primaryAddress: '742 Evergreen Medical Plaza, Springfield, IL 62704',
    primaryPhone: '5552345680',
    taxonomies: ['Registered Nurse'],
    city: 'Springfield',
    state: 'IL',
    postalCode: '62704',
  },
  {
    number: '1073666061',
    enumeration_type: 'NPI-2',
    providerName: 'SPRINGFIELD GENERAL HOSPITAL',
    primarySpecialty: 'General Acute Care Hospital',
    primaryAddress: '742 Evergreen Medical Plaza, Springfield, IL 62704',
    primaryPhone: '5552345600',
    taxonomies: ['General Acute Care Hospital', 'Clinic/Center'],
    city: 'Springfield',
    state: 'IL',
    postalCode: '62704',
  },
  {
    number: '1063517217',
    enumeration_type: 'NPI-2',
    providerName: 'SHELBYVILLE REGIONAL MEDICAL',
    primarySpecialty: 'General Acute Care Hospital',
    primaryAddress: '400 Shelbyville Rd, Shelbyville, IL 62565',
    primaryPhone: '5559871200',
    taxonomies: ['General Acute Care Hospital'],
    city: 'Shelbyville',
    state: 'IL',
    postalCode: '62565',
  },
];

/**
 * The health digest and insight cards shown on the app's Insights screen.
 * In the real app these are model-generated from the record on first sync;
 * here they are pre-baked so the screen has content without burning a call.
 */
export const memoryDigest: {
  generatedAt: string;
  summaryMd: string;
  insights: Insight[];
} = {
  generatedAt: '2026-03-20',
  summaryMd: [
    '**Homer J. Simpson** · 69 · O+ · MRN-7704201 · PCP Dr. Julius Hibbert',
    '',
    'Four active chronic conditions: obesity (BMI 35.3), hypertension, hyperlipidemia, and type 2 diabetes diagnosed Nov 2023. Prior CABG in 2020.',
    '',
    'On four daily medications — atorvastatin 40mg, lisinopril 20mg, omeprazole 20mg, and metformin 500mg twice daily. Metformin has **no refills left**.',
    '',
    'A1c is trending the wrong way: 6.4% (Dec 2024) → 6.8% (Jul 2025) → 7.2% (Jan 2026). LDL 172 and HDL 34 remain off target despite statin therapy. Liver enzymes mildly elevated across three draws.',
    '',
    'Next up: fasting labs 3/24, follow-up with Dr. Hibbert 3/25. Colonoscopy is overdue by 10 months.',
  ].join('\n'),
  insights: [
    {
      id: 'ins-ferritin',
      title: 'Ferritin and iron saturation high across three draws',
      severity: 'discuss',
      bodyMd:
        'Ferritin has been above range on every draw since Dec 2024 (549 → 588 → 612 ng/mL), with serum iron 191 µg/dL and transferrin saturation 58%. A persistent pattern like this is different from a single high value.\n\nElevated ferritin has many causes, including inflammation and fatty liver — but iron saturation above 45% alongside it is the combination clinicians typically screen further.',
      suggestedQuestion:
        'My ferritin and transferrin saturation have been high on three separate draws — is genetic iron-overload screening (like HFE testing) worth considering?',
    },
    {
      id: 'ins-a1c',
      title: 'A1c has risen at every check for two years',
      severity: 'discuss_soon',
      bodyMd:
        'A1c went 6.4% → 6.8% → 7.2% across Dec 2024, Jul 2025, and Jan 2026. Metformin has been at 500mg twice daily the whole time and there are no refills remaining on it.\n\nThe next A1c is already ordered for the 3/24 lab visit, so the 3/25 follow-up is a natural moment to talk about whether the current regimen is still doing its job.',
      suggestedQuestion:
        'My A1c has gone up at every check for two years on the same metformin dose — should we revisit the plan at my March follow-up?',
    },
    {
      id: 'ins-colonoscopy',
      title: 'Colonoscopy overdue since May 2025',
      severity: 'info',
      bodyMd:
        'The last colonoscopy was in May 2015 and the follow-up was due May 2025 — about ten months ago. Dental cleaning is also overdue, and the diabetes eye exam comes due in June.\n\nThese are easy to bundle into the March visit rather than scheduling three separate times.',
      suggestedQuestion:
        'Can we get the overdue colonoscopy and my diabetes eye exam scheduled while I am in on 3/25?',
    },
    {
      id: 'ins-liver',
      title: 'Liver enzymes mildly elevated on repeat testing',
      severity: 'discuss',
      bodyMd:
        'AST and ALT have both been modestly above range on the last three metabolic panels (AST 48-52, ALT 61-68). A hepatic-function panel is already ordered for the March draw.\n\nWorth flagging because atorvastatin is on the medication list and liver monitoring is routine with statins.',
      suggestedQuestion:
        'My AST and ALT have been mildly elevated on three panels while I am on atorvastatin — is that something to monitor differently?',
    },
  ],
};

/** Pre-seeded chat history so the drawer looks lived-in. */
export const seedChats: SeedChat[] = [
  { id: 'chat-seed-1', title: 'What do my cholesterol numbers mean?', updatedAt: '2026-03-19' },
  { id: 'chat-seed-2', title: 'Prep for the March 25 follow-up', updatedAt: '2026-03-17' },
  { id: 'chat-seed-3', title: 'Is the ER bill correct?', updatedAt: '2026-03-11' },
  { id: 'chat-seed-4', title: 'Explain my chest X-ray report', updatedAt: '2026-02-28' },
  { id: 'chat-seed-5', title: 'Which vaccines am I due for?', updatedAt: '2026-02-14' },
];

/**
 * The account holder's chart, assembled from everything above.
 *
 * Read tools resolve their data off a `PatientRecord`, never off this module
 * directly, because the account also has proxy access to a second chart
 * (`bartRecord`) and MyChart serves whichever one is active.
 */
export const homerRecord: PatientRecord = {
  profile,
  healthSummary,
  allergies,
  healthIssues,
  medicalHistory,
  vitals,
  immunizations,
  careTeam,
  goals,
  preventiveCare,
  labResults,
  imagingResults,
  upcomingOrders,
  pastVisits,
  visitNotes,
  noteContentByHnoId,
  visitAVS,
  careJourneys,
  referrals,
  letters,
  letterDetailsByHnoId,
  documents,
  questionnaires,
  educationMaterials,
  activityFeed,
  ehiExport,
  requestedRecords,
  linkedAccounts,
  messageRecipients,
  messageTopics,
  billing,
  insurance,
  insuranceBenefits,

  medications,
  messages,
  emergencyContacts,
  upcomingVisits,
  availableAppointments,
};
