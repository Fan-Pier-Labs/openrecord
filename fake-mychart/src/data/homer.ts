// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

// All fake data for Homer Jay Simpson
// Shaped to exactly match the JSON structures MyChart scrapers expect

import { epicMessageBody } from '../lib/messageBody';
import { toEpicDte } from '@shared/epicDate';

// ─── Profile ─────────────────────────────────────────────────────────
export const profile = {
  name: 'Homer Jay Simpson',
  dob: '05/12/1956',
  mrn: '742',
  pcp: 'Dr. Julius Hibbert, MD',
};

// ─── Credentials ─────────────────────────────────────────────────────
export const DEFAULT_USERNAME = 'homer';
export const DEFAULT_PASSWORD = 'donuts123';

// ─── Medications ─────────────────────────────────────────────────────
export const medications = {
  communityMembers: [
    {
      prescriptionList: {
        prescriptions: [
          {
            name: 'Duff Beer Extract 500mg',
            medicationKey: 'FAKE-MED-KEY-001',
            // The captured skeleton's id; medicationKey above is the fake's own guess (docs/processor-layer-todo.md §2).
            id: 'FAKE-MED-KEY-001',
            patientFriendlyName: { text: 'Duff Beer Extract' },
            sig: 'Take 1 tablet by mouth as needed for relaxation',
            dateToDisplay: '01/15/2026',
            startDate: '01/15/2026',
            authorizingProvider: { name: 'Julius Hibbert, MD' },
            orderingProvider: { name: 'Julius Hibbert, MD' },
            isPatientReported: false,
            refillDetails: {
              writtenDispenseQuantity: '30',
              daySupply: '30',
              isRefillable: true,
              owningPharmacy: {
                name: 'Kwik-E-Mart Pharmacy',
                phoneNumber: '(555) 636-2700',
                formattedAddress: ['742 Evergreen Terrace', 'Springfield, NT 49007'],
              },
            },
          },
          {
            name: 'Donut Supplement 100mg',
            medicationKey: 'FAKE-MED-KEY-002',
            // The captured skeleton's id; medicationKey above is the fake's own guess (docs/processor-layer-todo.md §2).
            id: 'FAKE-MED-KEY-002',
            patientFriendlyName: { text: 'Donut Supplement' },
            sig: 'Take 1 tablet by mouth daily with breakfast',
            dateToDisplay: '01/15/2026',
            startDate: '01/15/2026',
            authorizingProvider: { name: 'Julius Hibbert, MD' },
            orderingProvider: { name: 'Julius Hibbert, MD' },
            isPatientReported: false,
            refillDetails: {
              writtenDispenseQuantity: '90',
              daySupply: '90',
              isRefillable: true,
              owningPharmacy: {
                name: 'Kwik-E-Mart Pharmacy',
                phoneNumber: '(555) 636-2700',
                formattedAddress: ['742 Evergreen Terrace', 'Springfield, NT 49007'],
              },
            },
          },
          {
            name: 'Lisinopril 10mg',
            medicationKey: 'FAKE-MED-KEY-003',
            // The captured skeleton's id; medicationKey above is the fake's own guess (docs/processor-layer-todo.md §2).
            id: 'FAKE-MED-KEY-003',
            patientFriendlyName: { text: 'Lisinopril' },
            sig: 'Take 1 tablet by mouth daily for blood pressure',
            dateToDisplay: '06/01/2025',
            startDate: '06/01/2025',
            authorizingProvider: { name: 'Julius Hibbert, MD' },
            orderingProvider: { name: 'Julius Hibbert, MD' },
            isPatientReported: false,
            refillDetails: {
              writtenDispenseQuantity: '30',
              daySupply: '30',
              isRefillable: true,
              owningPharmacy: {
                name: 'Kwik-E-Mart Pharmacy',
                phoneNumber: '(555) 636-2700',
                formattedAddress: ['742 Evergreen Terrace', 'Springfield, NT 49007'],
              },
            },
          },
          {
            name: 'Atorvastatin 20mg',
            medicationKey: 'FAKE-MED-KEY-004',
            // The captured skeleton's id; medicationKey above is the fake's own guess (docs/processor-layer-todo.md §2).
            id: 'FAKE-MED-KEY-004',
            patientFriendlyName: { text: 'Atorvastatin' },
            sig: 'Take 1 tablet by mouth at bedtime for cholesterol',
            dateToDisplay: '06/01/2025',
            startDate: '06/01/2025',
            authorizingProvider: { name: 'Julius Hibbert, MD' },
            orderingProvider: { name: 'Julius Hibbert, MD' },
            isPatientReported: false,
            refillDetails: {
              writtenDispenseQuantity: '30',
              daySupply: '30',
              isRefillable: true,
              owningPharmacy: {
                name: 'Kwik-E-Mart Pharmacy',
                phoneNumber: '(555) 636-2700',
                formattedAddress: ['742 Evergreen Terrace', 'Springfield, NT 49007'],
              },
            },
          },
        ],
      },
    },
  ],
  getPatientFirstName: 'Homer',
};

// ─── Allergies ───────────────────────────────────────────────────────
export const allergies = {
  dataList: [
    {
      allergyItem: {
        name: 'Vegetables',
        id: 'ALLERGY-001',
        formattedDateNoted: '03/15/1990',
        type: 'Food',
        reaction: 'Hives',
        severity: 'Severe',
      },
    },
    {
      allergyItem: {
        name: 'Exercise',
        id: 'ALLERGY-002',
        formattedDateNoted: '01/01/1985',
        type: 'Other',
        reaction: 'Shortness of breath',
        severity: 'Moderate',
      },
    },
  ],
  allergiesStatus: 0,
};

// ─── Health Issues ───────────────────────────────────────────────────
export const healthIssues = {
  dataList: [
    { healthIssueItem: { name: 'Obesity', id: 'HI-001', formattedDateNoted: '01/15/2000', isReadOnly: false } },
    { healthIssueItem: { name: 'High blood pressure', id: 'HI-002', formattedDateNoted: '03/20/2010', isReadOnly: false } },
    { healthIssueItem: { name: 'High cholesterol', id: 'HI-003', formattedDateNoted: '03/20/2010', isReadOnly: false } },
    { healthIssueItem: { name: 'Chronic radiation exposure (nuclear plant, Sector 7-G)', id: 'HI-004', formattedDateNoted: '08/01/1990', isReadOnly: false } },
    { healthIssueItem: { name: 'Foreign body in brain (crayon, lodged since childhood)', id: 'HI-005', formattedDateNoted: '05/09/1972', isReadOnly: false } },
  ],
};

// ─── Health Summary ──────────────────────────────────────────────────
export const healthSummary = {
  header: {
    patientAge: '69',
    height: { value: "6' 0\"", dateRecorded: '01/10/2026' },
    weight: { value: '260 lbs', dateRecorded: '01/10/2026' },
    bloodType: 'O+',
  },
  patientFirstName: 'Homer',
};

export const healthSummaryHeader = {
  lastVisit: {
    date: '01/10/2026',
    visitType: 'Annual Physical',
  },
  // The same appointment get_upcoming_visits serves. Leaving it to the shape
  // template made the summary — the endpoint a reader reaches for first —
  // report a patient with nothing scheduled.
  nextVisit: {
    date: '04/15/2026',
    visitType: 'Annual Physical',
  },
};

// ─── Vitals / Flowsheets (Track My Health) ──────────────────────────
// Real MyChart splits this across two endpoints: GetFlowsheets returns the
// flowsheet DEFINITION (rows, episodeId) with an always-empty `readings`,
// and GetFlowsheetReadings returns the actual values keyed by rowId.
// `numericValue` is Epic's base unit, not the display unit: Weight rows carry
// OUNCES beside `unitsDisplayName: 'lbs'` and Height rows INCHES beside `'ft'`
// (real capture, see scrapers/myChart/chart/vitals/README.md). Pulse carries
// no units field at all — the key is absent, not empty.
const VITALS_ROWS = [
  { id: 'row-bp', name: 'Blood Pressure', rowType: '1', valueType: '4', unitsDisplayName: 'mmHg', decimalPlaces: 0 },
  { id: 'row-hr', name: 'Pulse', rowType: '1', valueType: '1', decimalPlaces: 0 },
  { id: 'row-wt', name: 'Weight', rowType: '1', valueType: '5', units: '6', unitsDisplayName: 'lbs', decimalPlaces: 0 },
  { id: 'row-ht', name: 'Height', rowType: '1', valueType: '6', units: '7', unitsDisplayName: 'ft', decimalPlaces: 0 },
];

// GetFlowsheets response — definition only, `readings` empty (matches real MyChart)
export const vitals = {
  flowsheets: [
    {
      episodeId: 'EP-VITALS',
      templateId: 'EP-VITALS',
      name: 'Vitals Trending',
      entryType: '1',
      entryMode: '1',
      status: '1',
      startDateIso: '2025-01-20',
      endDateIso: '',
      instructions: '',
      hasMoreData: false,
      hasEpisodeData: false,
      rowGroups: [{ id: '-1', name: '', rowIds: VITALS_ROWS.map((r) => r.id) }],
      rows: VITALS_ROWS,
      readings: [],
    },
  ],
  userSettings: {},
};

// GetFlowsheetReadings response — the actual values keyed by rowId
export const vitalsReadings = {
  flowsheet: {
    episodeId: 'EP-VITALS',
    templateId: 'EP-VITALS',
    name: 'Vitals Trending',
    startDateIso: '2025-01-20',
    endDateIso: '',
    hasMoreData: false,
    hasEpisodeData: false,
    rowGroups: [{ id: '-1', name: '', rowIds: VITALS_ROWS.map((r) => r.id) }],
    rows: VITALS_ROWS,
    readings: [
      // The weight the Lose 50 lbs goal records on the same date. A goal
      // reading with no flowsheet reading behind it is the fixture holding a
      // number in one endpoint and denying it in another.
      { id: 'rd-wt-2', fsdId: 'fsd-4', rowId: 'row-wt', valueType: '5', entryType: 'clinical', instantTakenIso: '2026-03-14T09:00:00', isAbnormal: false, documentationSource: '34000', numericValue: 4032, units: '6', dataType: '32001', decimalPlaces: 0, timeZone: 'America/New_York', sourceRowId: '' }, // 252 lb
      { id: 'rd-bp-1', fsdId: 'fsd-1', rowId: 'row-bp', valueType: '4', entryType: 'clinical', instantTakenIso: '2026-01-10T09:00:00', isAbnormal: true, documentationSource: '34000', stringValue: '145/95', dataType: '32105', decimalPlaces: 0, timeZone: 'America/New_York', sourceRowId: '' },
      { id: 'rd-hr-1', fsdId: 'fsd-1', rowId: 'row-hr', valueType: '1', entryType: 'clinical', instantTakenIso: '2026-01-10T09:00:00', isAbnormal: false, documentationSource: '34000', numericValue: 88, dataType: '32005', decimalPlaces: 0, timeZone: 'America/New_York', sourceRowId: '' },
      { id: 'rd-wt-1', fsdId: 'fsd-1', rowId: 'row-wt', valueType: '5', entryType: 'clinical', instantTakenIso: '2026-01-10T09:00:00', isAbnormal: false, documentationSource: '34000', numericValue: 4160, units: '6', dataType: '32001', decimalPlaces: 0, timeZone: 'America/New_York', sourceRowId: '' }, // 260 lb
      { id: 'rd-ht-1', fsdId: 'fsd-1', rowId: 'row-ht', valueType: '6', entryType: 'clinical', instantTakenIso: '2026-01-10T09:00:00', isAbnormal: false, documentationSource: '34000', numericValue: 72, units: '7', dataType: '32000', decimalPlaces: 0, timeZone: 'America/New_York', sourceRowId: '' }, // 6' 0"
      { id: 'rd-bp-2', fsdId: 'fsd-2', rowId: 'row-bp', valueType: '4', entryType: 'clinical', instantTakenIso: '2025-07-15T10:30:00', isAbnormal: true, documentationSource: '34002', stringValue: '150/98', dataType: '32105', decimalPlaces: 0, timeZone: 'America/New_York', sourceRowId: '' },
      { id: 'rd-bp-3', fsdId: 'fsd-3', rowId: 'row-bp', valueType: '4', entryType: 'clinical', instantTakenIso: '2025-01-20T08:15:00', isAbnormal: false, documentationSource: '34002', stringValue: '142/92', dataType: '32105', decimalPlaces: 0, timeZone: 'America/New_York', sourceRowId: '' },
    ],
  },
  userSettings: {},
};

// ─── Care Team ──────────────────────────────────────────────────────
// PascalCase because /Clinical/CareTeam/Load is a legacy MVC activity, not one
// of the React /api/* endpoints. `Relation` carries the role (the PCP
// designation lives there); `Specialty` the department specialty. The fields
// `NationalProviderID` is NOT a number here, and that is the point: on the one
// instance probed for it, every provider carried an Epic-encrypted `WP-$…$…`
// blob in that field, never a 10-digit NPI. A fixture with digits taught
// readers of this repo a contract real MyChart does not offer. The digits
// live in `providerBios` below, behind the provider-details call, which is
// where that instance serves them. `CanViewProviderDetails` is set where the
// real page links a row to its details (7/7 providers there); the payer entry
// and the outside provider leave it to the template, as unobserved cases. The
// fields left out here are filled from the shape template: on both captured instances
// `AboutMeBlurb` was an empty array and `Organizations` /
// `SchedulableVisitTypes` were null on every provider. `TabColorClass` and
// `CustomRequestAppointmentLink` ride along because both instances always
// populated them — a fixture that left them to the template's "" would show
// scrapers an empty string real MyChart never sends.
export const careTeam = {
  ProvidersList: [
    {
      ID: 'PROV-HIBBERT',
      CanViewProviderDetails: true,
      Name: 'Julius Hibbert, MD',
      NationalProviderID: 'WP-24addk7JhW5D2Y7furM-2Fsq6g-3D-3D-24wkEbOpgwj-2BI6yU-2BjOXcb8vmpbfc9gRrDFP8lSGOXeVQ-3D',
      Specialty: 'Internal Medicine',
      Relation: 'Primary Care Provider',
      DepartmentID: 'DEP-IM-1',
      CanMessage: true,
      WebPageUrl: '/MyChart/Clinical/Provider/PROV-HIBBERT',
    },
    {
      // PROV-NICK, not PROV-RIVIERA: the same id messaging, letters, visits
      // and referrals use, so joining the care team to a message recipient on
      // provider id works here the way it does on a real instance.
      ID: 'PROV-NICK',
      CanViewProviderDetails: true,
      Name: 'Nick Riviera, MD',
      NationalProviderID: 'WP-24a5g0qfgNW7oYCqByEHsIpA-3D-3D-242rJiA-2BJDPvCTSAeFY3lC1Lzrjrr7OEsmYhSXzEracZQ-3D',
      Specialty: 'General Surgery',
      Relation: 'Surgeon',
      DepartmentID: 'DEP-SURG-1',
      CanMessage: false,
    },
    {
      // Not every care-team entry is a clinician: one instance listed the
      // patient's insurance payer here, with `Relation: 'Payer'`, no NPI and
      // no specialty. Anything that assumes "care team member" means "doctor"
      // is wrong on a real chart, so the fake says so too.
      ID: 'PAYER-SNPP',
      Name: 'Springfield Nuclear Power Plant Employee Health Plan',
      Relation: 'Payer',
      CanMessage: false,
    },
    {
      // A provider with no stated role: `Relation` comes back literally null,
      // not "", on a real instance — most of one account's providers did — so
      // anything reading this field meets that case here too.
      ID: 'PROV-VELIMIROVIC',
      CanViewProviderDetails: true,
      Name: 'Dr. Velimirovic, MD',
      NationalProviderID: 'WP-24350uiUqT66FgdVxZtxSzpA-3D-3D-24QH-2BnlL-2FtQnF5szURVYtLKnTcNmpwG1NxYt7URyab3Yo-3D',
      Specialty: 'Cardiothoracic Surgery',
      Relation: null,
      DepartmentID: 'DEP-SURG-2',
      CanMessage: true,
    },
  ],
  DescriptiveTitle: 'Your Care Team',
  TabColorClass: 'tab-01',
  CustomRequestAppointmentLink: '/MyChart/scheduling/request',
};

// The Care Everywhere / outside-provider list, served by
// /Clinical/CareTeam/LoadExternal in the same envelope.
export const careTeamExternal = {
  ProvidersList: [
    {
      ID: 'PROV-EXT-MONROE',
      Name: 'Marvin Monroe, MD',
      NationalProviderID: 'WP-24mUpHqqyLs5yjYBPrhq8rtA-3D-3D-243tFy77AtwOZ1x9-2B6aX3mBcYajWMOxHXT7EKn2veRtOo-3D',
      Specialty: 'Psychiatry',
      Relation: 'Outside Provider',
      IsExternal: true,
    },
  ],
  DescriptiveTitle: 'Providers outside this organization',
  TabColorClass: 'tab-01',
  CustomRequestAppointmentLink: '/MyChart/scheduling/request',
};

// `/api/Providers/GetProviderBioPrivate`, keyed by the care team row's `ID` —
// the request the page's "provider details" link makes. This is where the
// instance that encrypts `NationalProviderID` serves the NPI in plain digits
// (Luhn-valid, as `lookup_npi` requires), beside the bio: sex, credentials,
// specialties, clinic locations and state licenses. An id not in this map is
// a 500, as on the real instance.
export const providerBios: Record<string, Record<string, unknown>> = {
  'PROV-HIBBERT': providerBio({
    id: 'PROV-HIBBERT', name: 'Julius Hibbert, MD', nameLastFirst: 'Hibbert, Julius, MD', slug: 'julius-hibbert',
    gender: 'Male', credentials: 'MD', npi: '1000000004', specialtyId: '17', specialty: 'Internal Medicine',
    location: { id: 'LOC-IM-1', name: 'Springfield General Hospital Internal Medicine', phone: '555-555-0110' },
    license: { state: 'Illinois', licenseNumber: '036-118220' },
  }),
  'PROV-NICK': providerBio({
    id: 'PROV-NICK', name: 'Nick Riviera, MD', nameLastFirst: 'Riviera, Nick, MD', slug: 'nick-riviera',
    gender: 'Male', credentials: 'MD', npi: '1000000012', specialtyId: '41', specialty: 'General Surgery',
    location: { id: 'LOC-SURG-1', name: 'Springfield General Hospital Surgery', phone: '555-555-0120' },
    license: { state: 'Illinois', licenseNumber: '036-004010' },
  }),
  'PROV-VELIMIROVIC': providerBio({
    id: 'PROV-VELIMIROVIC', name: 'Dr. Velimirovic, MD', nameLastFirst: 'Velimirovic, MD', slug: 'velimirovic',
    gender: 'Male', credentials: 'MD', npi: '1000000020', specialtyId: '44', specialty: 'Cardiothoracic Surgery',
    location: { id: 'LOC-SURG-2', name: 'Springfield General Hospital Cardiothoracic Surgery', phone: '555-555-0130' },
    license: { state: 'Illinois', licenseNumber: '036-077311' },
  }),
};

/** One bio in the shape the real endpoint answers with; the skeleton fills every field this leaves out. */
export function providerBio(p: {
  id: string; name: string; nameLastFirst: string; slug: string; gender: string; credentials: string; npi: string;
  specialtyId: string; specialty: string; location: { id: string; name: string; phone: string }; license: { state: string; licenseNumber: string };
}) {
  return {
    name: p.name,
    photoUrl: `/MyChart/Content/Photos/${p.slug}.jpg`,
    bioPath: `/MyChart/app/providers/details?id=${p.id}`,
    bioSlug: p.slug,
    bioId: `${p.id}-BIO`,
    nameLastFirst: p.nameLastFirst,
    providerPatientRelation: 1,
    gender: p.gender,
    credentials: p.credentials,
    specialtyIds: [p.specialtyId],
    locations: [
      {
        id: p.location.id,
        recordType: 1,
        name: p.location.name,
        address: ['742 Evergreen Terrace', 'Springfield, IL 62701'],
        discreteAddress: { streetAddress: ['742 Evergreen Terrace'], city: 'Springfield', state: 'IL', stateName: 'Illinois', zip: '62701', country: 'USA' },
        coordinates: { latitude: 39.7817, longitude: -89.6501 },
        phoneNumber: p.location.phone,
        isInNetwork: true,
      },
    ],
    npi: p.npi,
    specialties: [p.specialty],
    licenses: [p.license],
    isInternal: true,
    id: `${p.id}-DETAILS`,
  };
}

// ─── Insurance ──────────────────────────────────────────────────────
// `Insurance/Coverages/GetCoverages`, keyed by MyChart's five workflow
// buckets. The `/Insurance` page itself carries no coverage on a real
// instance — its body is an empty `<div id="coverages-list">` — so the fake
// serves the same empty shell and the same AJAX payload.
//
// Homer holds one active coverage as the subscriber, and one pending
// submission on which Marge is the subscriber: two buckets and both values of
// `SubscriberIsSelf`, so a caller that flattens the buckets or assumes the
// patient is the subscriber is caught here.
export const insurance = {
  ActiveCoverages: [
    {
      CoverageId: 'WP-COVERAGE-SNPP-1',
      CoverageName: 'Springfield Nuclear Power Plant Employee Health Plan (PPO)',
      Status: 1,
      CoverageType: 1,
      PayorName: 'Springfield Mutual Health',
      PlanName: 'SNPP Employee PPO',
      SubscriberId: 'HSJ-12345',
      SubscriberName: 'Homer J Simpson',
      SubscriberIsSelf: true,
      MemberId: 'HSJ-12345',
      MemberName: 'Homer J Simpson',
      GroupNumber: 'SNPP-742',
      FormattedEffectiveDate: '01/01/2026',
      Future: false,
      Termed: false,
    },
  ],
  CoveragesPendingSubmission: [
    {
      CoverageId: 'WP-COVERAGE-DENTAL-2',
      CoverageName: 'Springfield Dental Group Plan',
      Status: 1,
      CoverageType: 1,
      PayorName: 'Springfield Dental Group',
      SubscriberId: 'MBS-99001',
      SubscriberName: 'Marge B Simpson',
      SubscriberIsSelf: false,
      MemberId: 'MBS-99001-02',
      MemberName: 'Homer J Simpson',
      GroupNumber: 'SDG-100',
      FormattedEffectiveDate: '02/01/2026',
      Future: false,
      Termed: false,
    },
  ],
  Settings: {
    IsStandAlone: true,
    CanUpdate: true,
    CanViewDetails: true,
    CanPayPremium: false,
    CanViewInsHub: true,
    IsInsHubOn: true,
  },
};

/** The patient's own street address, as the instance holds it. */
export const HOMER_ADDRESS = ['742 Evergreen Terrace', 'Springfield', '49007'] as const;

// ─── Emergency Contacts ─────────────────────────────────────────────
// Real GetRelationships responses key the list as `contacts` — the flat
// `relationships` array the fake used to return exists on no captured
// instance — and each contact nests its name under `formattedName`, its
// relationship under `relationToPatient` and its phone numbers under
// `contactInformation.phoneNumbers`. (`isEmergencyContact` itself appears on
// only one captured instance and rides along as an extra field.)
export function makeEmergencyContact(
  id: string,
  name: string,
  relationship: string,
  phone: string,
  address: readonly [street: string, city: string, zip: string],
  isPrimaryContact = false,
  isEmergencyContact = true,
) {
  const [street, city, zip] = address;
  return {
    id,
    formattedName: name,
    relationToPatient: { name: relationship, labelText: relationship, isInactive: false },
    isPrimaryContact,
    isLinkedToOtherPatient: false,
    isHCA: false,
    isAddressLinkedToPatient: false,
    contactInformation: {
      address: {
        street,
        city,
        county: { number: '', title: '', isInactive: false },
        state: { number: '', title: 'NT', abbreviation: 'NT', isInactive: false },
        zip,
        country: { number: '1', title: 'United States of America', isInactive: false },
        houseNumber: '',
        district: { number: '', abbreviation: '', isInactive: false },
        formattedValues: [street, `${city}, NT ${zip}`],
        allowArbitraryInput: true,
        allowDefaults: false,
      },
      emailAddress: '',
      phoneNumbers: [{ phoneNumber: phone, type: 'Home' }],
    },
    savedSuccessfully: false,
    isPending: false,
    isVRK: false,
    isEmergencyContact,
  };
}
export const emergencyContacts = {
  isViewOnly: false,
  hideEmergencyContacts: false,
  contacts: [
    // Someone has to be the primary contact: with the flag false on every row,
    // "who is the primary contact?" answers "nobody". A friend does not live at
    // the patient's address either — that is a separate person's record.
    makeEmergencyContact('EC-1', 'Marge Simpson', 'Spouse', '(555) 636-2701', HOMER_ADDRESS, true),
    makeEmergencyContact('EC-2', 'Barney Gumble', 'Friend', '(555) 636-2800', ['12 Bowlarama Lane', 'Springfield', '49007']),
  ],
  relationToPatientChoices: [
    { name: 'Spouse', labelText: 'Spouse', isInactive: false },
    { name: 'Friend', labelText: 'Friend', isInactive: false },
    { name: 'Parent', labelText: 'Parent', isInactive: false },
    { name: 'Child', labelText: 'Child', isInactive: false },
  ],
  requiredFields: [],
  vrkFields: [],
  hasEndOfLifePageMnemonic: false,
};

// ─── Medical History ────────────────────────────────────────────────
export const medicalHistory = {
  medicalHistory: {
    diagnoses: [
      { diagnosisName: 'Obesity', diagnosisDate: '01/15/2000' },
      { diagnosisName: 'Hypertension', diagnosisDate: '03/20/2010' },
    ],
    medicalHistoryNotes: 'Patient has a history of donut-related incidents.',
  },
  surgicalHistory: {
    surgeries: [
      { surgeryName: 'Triple Bypass', surgeryDate: '11/05/1995' },
      { surgeryName: 'Crayon Removal from Brain', surgeryDate: '03/12/2001' },
    ],
    surgicalHistoryNotes: '',
  },
  familyHistoryAndStatus: {
    familyMembers: [
      { relationshipToPatientName: 'Father', nameOrAlias: 'Abraham Simpson', statusName: 'Living', conditions: ['Heart disease', 'Dementia'] },
      { relationshipToPatientName: 'Mother', nameOrAlias: 'Mona Simpson', statusName: 'Deceased', conditions: [] },
    ],
  },
};

// ─── Lab Results ────────────────────────────────────────────────────
export const labResultsList = {
  areResultsFullyLoaded: true,
  isGroupingFullyLoaded: true,
  groupBy: 'ORDER',
  newResultGroups: [
    {
      key: 'GRP-CMP',
      contactType: '',
      resultList: ['RES-CMP'],
      isInpatient: false,
      isEDVisit: false,
      isCurrentAdmission: false,
      visitProviderID: 'PROV-HIBBERT',
      organizationID: 'ORG-SPRINGFIELD',
      sortDate: '2026-01-10T10:30:00',
      formattedDate: 'Jan 10, 2026',
      isLargeGroup: false,
    },
    {
      key: 'GRP-LIPID',
      contactType: '',
      resultList: ['RES-LIPID'],
      isInpatient: false,
      isEDVisit: false,
      isCurrentAdmission: false,
      visitProviderID: 'PROV-HIBBERT',
      organizationID: 'ORG-SPRINGFIELD',
      sortDate: '2026-01-10T10:30:00',
      formattedDate: 'Jan 10, 2026',
      isLargeGroup: false,
    },
    {
      key: 'GRP-CBC',
      contactType: '',
      resultList: ['RES-CBC'],
      isInpatient: false,
      isEDVisit: false,
      isCurrentAdmission: false,
      visitProviderID: 'PROV-HIBBERT',
      organizationID: 'ORG-SPRINGFIELD',
      sortDate: '2026-01-10T10:30:00',
      formattedDate: 'Jan 10, 2026',
      isLargeGroup: false,
    },
  ],
  organizationLoadMoreInfo: {},
  newResults: {
    'RES-CMP^': {
      name: 'Comprehensive Metabolic Panel',
      key: 'RES-CMP',
      showName: false,
      showDetails: true,
      orderMetadata: {
        orderProviderName: 'Julius Hibbert, MD',
        authorizingProviderName: 'Julius Hibbert, MD',
        authorizingProviderID: 'PROV-HIBBERT',
        prioritizedInstantISO: '2026-01-10T10:30:00',
        prioritizedInstantDisplay: 'Jan 10, 2026 10:30 AM',
        resultType: 'LAB',
        read: 'Read',
      },
      resultComponents: [],
      shouldHideHistoricalData: false,
      scans: [],
      shareEverywhereLogin: false,
      showProviderNotReviewed: false,
      providerComments: [],
      tooManyVariants: false,
      hasComment: false,
      hasAllDetails: false,
      isAbnormal: false,
    },
    'RES-LIPID^': {
      name: 'Lipid Panel',
      key: 'RES-LIPID',
      showName: false,
      showDetails: true,
      orderMetadata: {
        orderProviderName: 'Julius Hibbert, MD',
        authorizingProviderName: 'Julius Hibbert, MD',
        authorizingProviderID: 'PROV-HIBBERT',
        prioritizedInstantISO: '2026-01-10T10:30:00',
        prioritizedInstantDisplay: 'Jan 10, 2026 10:30 AM',
        resultType: 'LAB',
        read: 'Read',
      },
      resultComponents: [],
      shouldHideHistoricalData: false,
      scans: [],
      shareEverywhereLogin: false,
      showProviderNotReviewed: false,
      providerComments: [],
      tooManyVariants: false,
      hasComment: false,
      hasAllDetails: false,
      isAbnormal: true,
    },
    'RES-CBC^': {
      name: 'Complete Blood Count',
      key: 'RES-CBC',
      showName: false,
      showDetails: true,
      orderMetadata: {
        orderProviderName: 'Julius Hibbert, MD',
        authorizingProviderName: 'Julius Hibbert, MD',
        authorizingProviderID: 'PROV-HIBBERT',
        prioritizedInstantISO: '2026-01-10T10:30:00',
        prioritizedInstantDisplay: 'Jan 10, 2026 10:30 AM',
        resultType: 'LAB',
        read: 'Read',
      },
      resultComponents: [],
      shouldHideHistoricalData: false,
      scans: [],
      shareEverywhereLogin: false,
      showProviderNotReviewed: false,
      providerComments: [],
      tooManyVariants: false,
      hasComment: false,
      hasAllDetails: false,
      isAbnormal: false,
    },
  },
  newProviderPhotoInfo: {
    'PROV-HIBBERT^': {
      name: 'Julius Hibbert, MD',
      empId: '',
      remoteEncrypted: false,
      photoUrl: '',
      providerId: 'PROV-HIBBERT',
      organizationId: '',
    },
  },
};

export const labResultsDetails = {
  orderName: 'Lipid Panel',
  key: 'RES-LIPID',
  results: [
    {
      name: 'Lipid Panel',
      key: 'RES-LIPID',
      showName: false,
      showDetails: true,
      orderMetadata: {
        orderProviderName: 'Julius Hibbert, MD',
        readingProviderName: '',
        resultTimestampDisplay: 'Jan 10, 2026 10:30 AM',
        prioritizedInstantISO: '2026-01-10T10:30:00',
        prioritizedInstantDisplay: 'Jan 10, 2026 10:30 AM',
        latestUpdateInstantISO: '2026-01-10T10:30:00',
        collectionTimestampsDisplay: 'Jan 10, 2026 9:00 AM',
        specimensDisplay: 'Blood',
        resultStatus: 'Final',
        resultingLab: {
          name: 'Springfield General Hospital Lab',
          address: ['123 Main Street', 'Springfield, NT 49007'],
          phoneNumber: '(555) 636-3000',
          labDirector: 'Julius Hibbert, MD',
          cliaNumber: '',
        },
        resultType: 'LAB',
        read: 'Read',
      },
      resultComponents: [
        {
          componentInfo: { componentID: 'COMP-CHOL', name: 'Total Cholesterol', commonName: 'Total Cholesterol', units: 'mg/dL' },
          componentResultInfo: { value: '280', isValueRtf: false, numericValue: 280, referenceRange: { low: 125, high: 200, displayLow: '125', displayHigh: '200', lowerBoundExclusive: false, upperBoundExclusive: false, formattedReferenceRange: '125 - 200 mg/dL' }, abnormalFlagCategoryValue: 'Unknown' },
          componentComments: { isRTF: false, hasContent: false, contentAsString: '', contentAsHtml: '' },
        },
        {
          componentInfo: { componentID: 'COMP-LDL', name: 'LDL Cholesterol', commonName: 'LDL Cholesterol', units: 'mg/dL' },
          componentResultInfo: { value: '190', isValueRtf: false, numericValue: 190, referenceRange: { low: 0, high: 100, displayLow: '0', displayHigh: '100', lowerBoundExclusive: false, upperBoundExclusive: false, formattedReferenceRange: '0 - 100 mg/dL' }, abnormalFlagCategoryValue: 'Unknown' },
          componentComments: { isRTF: false, hasContent: false, contentAsString: '', contentAsHtml: '' },
        },
        {
          componentInfo: { componentID: 'COMP-HDL', name: 'HDL Cholesterol', commonName: 'HDL Cholesterol', units: 'mg/dL' },
          componentResultInfo: { value: '35', isValueRtf: false, numericValue: 35, referenceRange: { low: 40, high: 60, displayLow: '40', displayHigh: '60', lowerBoundExclusive: false, upperBoundExclusive: false, formattedReferenceRange: '40 - 60 mg/dL' }, abnormalFlagCategoryValue: 'Unknown' },
          componentComments: { isRTF: false, hasContent: false, contentAsString: '', contentAsHtml: '' },
        },
        {
          componentInfo: { componentID: 'COMP-TRIG', name: 'Triglycerides', commonName: 'Triglycerides', units: 'mg/dL' },
          componentResultInfo: { value: '350', isValueRtf: false, numericValue: 350, referenceRange: { low: 0, high: 150, displayLow: '0', displayHigh: '150', lowerBoundExclusive: false, upperBoundExclusive: false, formattedReferenceRange: '0 - 150 mg/dL' }, abnormalFlagCategoryValue: 'Unknown' },
          componentComments: { isRTF: false, hasContent: false, contentAsString: '', contentAsHtml: '' },
        },
      ],
      studyResult: {
        narrative: { isRTF: false, hasContent: false, contentAsString: '', contentAsHtml: '', signingInstantTimestamp: '' },
        impression: { isRTF: false, hasContent: false, contentAsString: '', contentAsHtml: '', signingInstantTimestamp: '' },
        combinedRTFNarrativeImpression: { isRTF: false, hasContent: false, contentAsString: '', contentAsHtml: '', signingInstantTimestamp: '' },
        addenda: [],
        transcriptions: [],
        ecgDiagnosis: [],
        hasStudyContent: false,
      },
      shouldHideHistoricalData: false,
      resultNote: { isRTF: false, hasContent: false, contentAsString: '', contentAsHtml: '', signingInstantTimestamp: '' },
      reportDetails: { isDownloadablePDFReport: false, reportID: '', openRemotely: false, reportContext: '', reportVars: { ordId: 'RES-LIPID', ordDat: 'RES-LIPID-DAT' } },
      scans: [],
      imageStudies: [],
      indicators: [],
      geneticProfileLink: '',
      shareEverywhereLogin: false,
      showProviderNotReviewed: false,
      providerComments: [],
      resultLetter: { isRTF: false, hasContent: false, contentAsString: '', contentAsHtml: '', signingInstantTimestamp: '' },
      warningType: '',
      warningMessage: '',
      variants: [],
      tooManyVariants: false,
      hasComment: false,
      hasAllDetails: true,
      isAbnormal: true,
    },
  ],
  orderLimitReached: false,
  ordersDeduplicated: false,
  hideEncInfo: false,
};

export const cmpLabResultsDetails = {
  orderName: 'Comprehensive Metabolic Panel',
  key: 'RES-CMP',
  results: [
    {
      name: 'Comprehensive Metabolic Panel',
      key: 'RES-CMP',
      showName: false,
      showDetails: true,
      orderMetadata: {
        orderProviderName: 'Julius Hibbert, MD',
        readingProviderName: '',
        resultTimestampDisplay: 'Jan 10, 2026 10:30 AM',
        prioritizedInstantISO: '2026-01-10T10:30:00',
        prioritizedInstantDisplay: 'Jan 10, 2026 10:30 AM',
        latestUpdateInstantISO: '2026-01-10T10:30:00',
        collectionTimestampsDisplay: 'Jan 10, 2026 9:00 AM',
        specimensDisplay: 'Blood',
        resultStatus: 'Final',
        resultingLab: {
          name: 'Springfield General Hospital Lab',
          address: ['123 Main Street', 'Springfield, NT 49007'],
          phoneNumber: '(555) 636-3000',
          labDirector: 'Julius Hibbert, MD',
          cliaNumber: '',
        },
        resultType: 'LAB',
        read: 'Read',
      },
      resultComponents: [
        {
          componentInfo: { componentID: 'COMP-GLU', name: 'Glucose', commonName: 'Glucose', units: 'mg/dL' },
          componentResultInfo: { value: '92', isValueRtf: false, numericValue: 92, referenceRange: { low: 65, high: 99, displayLow: '65', displayHigh: '99', lowerBoundExclusive: false, upperBoundExclusive: false, formattedReferenceRange: '65 - 99 mg/dL' }, abnormalFlagCategoryValue: 'Unknown' },
          componentComments: { isRTF: false, hasContent: false, contentAsString: '', contentAsHtml: '' },
        },
        {
          componentInfo: { componentID: 'COMP-NA', name: 'Sodium', commonName: 'Sodium', units: 'mmol/L' },
          componentResultInfo: { value: '140', isValueRtf: false, numericValue: 140, referenceRange: { low: 135, high: 145, displayLow: '135', displayHigh: '145', lowerBoundExclusive: false, upperBoundExclusive: false, formattedReferenceRange: '135 - 145 mmol/L' }, abnormalFlagCategoryValue: 'Unknown' },
          componentComments: { isRTF: false, hasContent: false, contentAsString: '', contentAsHtml: '' },
        },
        {
          componentInfo: { componentID: 'COMP-K', name: 'Potassium', commonName: 'Potassium', units: 'mmol/L' },
          componentResultInfo: { value: '4.2', isValueRtf: false, numericValue: 4.2, referenceRange: { low: 3.5, high: 5.1, displayLow: '3.5', displayHigh: '5.1', lowerBoundExclusive: false, upperBoundExclusive: false, formattedReferenceRange: '3.5 - 5.1 mmol/L' }, abnormalFlagCategoryValue: 'Unknown' },
          componentComments: { isRTF: false, hasContent: false, contentAsString: '', contentAsHtml: '' },
        },
        {
          componentInfo: { componentID: 'COMP-CREAT', name: 'Creatinine', commonName: 'Creatinine', units: 'mg/dL' },
          componentResultInfo: { value: '0.9', isValueRtf: false, numericValue: 0.9, referenceRange: { low: 0.6, high: 1.3, displayLow: '0.6', displayHigh: '1.3', lowerBoundExclusive: false, upperBoundExclusive: false, formattedReferenceRange: '0.6 - 1.3 mg/dL' }, abnormalFlagCategoryValue: 'Unknown' },
          componentComments: { isRTF: false, hasContent: false, contentAsString: '', contentAsHtml: '' },
        },
        {
          componentInfo: { componentID: 'COMP-ALT', name: 'ALT', commonName: 'ALT', units: 'U/L' },
          componentResultInfo: { value: '30', isValueRtf: false, numericValue: 30, referenceRange: { low: 9, high: 46, displayLow: '9', displayHigh: '46', lowerBoundExclusive: false, upperBoundExclusive: false, formattedReferenceRange: '9 - 46 U/L' }, abnormalFlagCategoryValue: 'Unknown' },
          componentComments: { isRTF: false, hasContent: false, contentAsString: '', contentAsHtml: '' },
        },
      ],
      studyResult: {
        narrative: { isRTF: false, hasContent: false, contentAsString: '', contentAsHtml: '', signingInstantTimestamp: '' },
        impression: { isRTF: false, hasContent: false, contentAsString: '', contentAsHtml: '', signingInstantTimestamp: '' },
        combinedRTFNarrativeImpression: { isRTF: false, hasContent: false, contentAsString: '', contentAsHtml: '', signingInstantTimestamp: '' },
        addenda: [],
        transcriptions: [],
        ecgDiagnosis: [],
        hasStudyContent: false,
      },
      shouldHideHistoricalData: false,
      resultNote: { isRTF: false, hasContent: false, contentAsString: '', contentAsHtml: '', signingInstantTimestamp: '' },
      reportDetails: { isDownloadablePDFReport: false, reportID: '', openRemotely: false, reportContext: '', reportVars: { ordId: 'RES-CMP', ordDat: 'RES-CMP-DAT' } },
      scans: [],
      imageStudies: [],
      indicators: [],
      geneticProfileLink: '',
      shareEverywhereLogin: false,
      showProviderNotReviewed: false,
      providerComments: [],
      resultLetter: { isRTF: false, hasContent: false, contentAsString: '', contentAsHtml: '', signingInstantTimestamp: '' },
      warningType: '',
      warningMessage: '',
      variants: [],
      tooManyVariants: false,
      hasComment: false,
      hasAllDetails: true,
      isAbnormal: false,
    },
  ],
  orderLimitReached: false,
  ordersDeduplicated: false,
  hideEncInfo: false,
};

export const cbcLabResultsDetails = {
  orderName: 'Complete Blood Count',
  key: 'RES-CBC',
  results: [
    {
      name: 'Complete Blood Count',
      key: 'RES-CBC',
      showName: false,
      showDetails: true,
      orderMetadata: {
        orderProviderName: 'Julius Hibbert, MD',
        readingProviderName: '',
        resultTimestampDisplay: 'Jan 10, 2026 10:30 AM',
        prioritizedInstantISO: '2026-01-10T10:30:00',
        prioritizedInstantDisplay: 'Jan 10, 2026 10:30 AM',
        latestUpdateInstantISO: '2026-01-10T10:30:00',
        collectionTimestampsDisplay: 'Jan 10, 2026 9:00 AM',
        specimensDisplay: 'Blood',
        resultStatus: 'Final',
        resultingLab: {
          name: 'Springfield General Hospital Lab',
          address: ['123 Main Street', 'Springfield, NT 49007'],
          phoneNumber: '(555) 636-3000',
          labDirector: 'Julius Hibbert, MD',
          cliaNumber: '',
        },
        resultType: 'LAB',
        read: 'Read',
      },
      resultComponents: [
        {
          componentInfo: { componentID: 'COMP-WBC', name: 'White Blood Cell Count', commonName: 'WBC', units: 'K/uL' },
          componentResultInfo: { value: '6.8', isValueRtf: false, numericValue: 6.8, referenceRange: { low: 4, high: 11, displayLow: '4.0', displayHigh: '11.0', lowerBoundExclusive: false, upperBoundExclusive: false, formattedReferenceRange: '4.0 - 11.0 K/uL' }, abnormalFlagCategoryValue: 'Unknown' },
          componentComments: { isRTF: false, hasContent: false, contentAsString: '', contentAsHtml: '' },
        },
        {
          componentInfo: { componentID: 'COMP-RBC', name: 'Red Blood Cell Count', commonName: 'RBC', units: 'M/uL' },
          componentResultInfo: { value: '4.9', isValueRtf: false, numericValue: 4.9, referenceRange: { low: 4.2, high: 5.8, displayLow: '4.2', displayHigh: '5.8', lowerBoundExclusive: false, upperBoundExclusive: false, formattedReferenceRange: '4.2 - 5.8 M/uL' }, abnormalFlagCategoryValue: 'Unknown' },
          componentComments: { isRTF: false, hasContent: false, contentAsString: '', contentAsHtml: '' },
        },
        {
          componentInfo: { componentID: 'COMP-HGB', name: 'Hemoglobin', commonName: 'Hemoglobin', units: 'g/dL' },
          componentResultInfo: { value: '14.8', isValueRtf: false, numericValue: 14.8, referenceRange: { low: 13.2, high: 17.1, displayLow: '13.2', displayHigh: '17.1', lowerBoundExclusive: false, upperBoundExclusive: false, formattedReferenceRange: '13.2 - 17.1 g/dL' }, abnormalFlagCategoryValue: 'Unknown' },
          componentComments: { isRTF: false, hasContent: false, contentAsString: '', contentAsHtml: '' },
        },
        {
          componentInfo: { componentID: 'COMP-HCT', name: 'Hematocrit', commonName: 'Hematocrit', units: '%' },
          componentResultInfo: { value: '44.1', isValueRtf: false, numericValue: 44.1, referenceRange: { low: 38.5, high: 50, displayLow: '38.5', displayHigh: '50.0', lowerBoundExclusive: false, upperBoundExclusive: false, formattedReferenceRange: '38.5 - 50.0 %' }, abnormalFlagCategoryValue: 'Unknown' },
          componentComments: { isRTF: false, hasContent: false, contentAsString: '', contentAsHtml: '' },
        },
        {
          componentInfo: { componentID: 'COMP-PLT', name: 'Platelet Count', commonName: 'Platelets', units: 'K/uL' },
          componentResultInfo: { value: '245', isValueRtf: false, numericValue: 245, referenceRange: { low: 140, high: 400, displayLow: '140', displayHigh: '400', lowerBoundExclusive: false, upperBoundExclusive: false, formattedReferenceRange: '140 - 400 K/uL' }, abnormalFlagCategoryValue: 'Unknown' },
          componentComments: { isRTF: false, hasContent: false, contentAsString: '', contentAsHtml: '' },
        },
      ],
      studyResult: {
        narrative: { isRTF: false, hasContent: false, contentAsString: '', contentAsHtml: '', signingInstantTimestamp: '' },
        impression: { isRTF: false, hasContent: false, contentAsString: '', contentAsHtml: '', signingInstantTimestamp: '' },
        combinedRTFNarrativeImpression: { isRTF: false, hasContent: false, contentAsString: '', contentAsHtml: '', signingInstantTimestamp: '' },
        addenda: [],
        transcriptions: [],
        ecgDiagnosis: [],
        hasStudyContent: false,
      },
      shouldHideHistoricalData: false,
      resultNote: { isRTF: false, hasContent: false, contentAsString: '', contentAsHtml: '', signingInstantTimestamp: '' },
      reportDetails: { isDownloadablePDFReport: false, reportID: '', openRemotely: false, reportContext: '', reportVars: { ordId: 'RES-CBC', ordDat: 'RES-CBC-DAT' } },
      scans: [],
      imageStudies: [],
      indicators: [],
      geneticProfileLink: '',
      shareEverywhereLogin: false,
      showProviderNotReviewed: false,
      providerComments: [],
      resultLetter: { isRTF: false, hasContent: false, contentAsString: '', contentAsHtml: '', signingInstantTimestamp: '' },
      warningType: '',
      warningMessage: '',
      variants: [],
      tooManyVariants: false,
      hasComment: false,
      hasAllDetails: true,
      isAbnormal: false,
    },
  ],
  orderLimitReached: false,
  ordersDeduplicated: false,
  hideEncInfo: false,
};

// ─── Historical lab trends ──────────────────────────────────────────
// GetMultipleHistoricalResultComponents on real instances returns a MAP of
// component id → trend (never a list), plus the component ordering and report
// id. Keyed here by the orderID the scraper sends (the result-group key).
function trendPoint(value: number, low: number, high: number, range: string, dateISO: string) {
  return {
    value: String(value),
    isValueRtf: false,
    numericValue: value,
    referenceRange: { low, high, displayLow: String(low), displayHigh: String(high), lowerBoundExclusive: false, upperBoundExclusive: false, formattedReferenceRange: range },
    abnormalFlagCategoryValue: 'Unknown',
    dateISO,
  };
}
export const historicalResultsByOrder: Record<string, {
  historicalResults: Record<string, unknown>;
  orderedComponentIDs: string[];
  reportID: string;
  shouldShowBedsideActiveView: boolean;
}> = {
  'GRP-LIPID': {
    historicalResults: {
      'COMP-CHOL': {
        oldestResultISO: '2024-01-08T09:00:00',
        hideGraph: false,
        showAbnormalFlag: true,
        historicalResultData: [
          trendPoint(255, 125, 200, '125 - 200 mg/dL', '2024-01-08T09:00:00'),
          trendPoint(268, 125, 200, '125 - 200 mg/dL', '2025-01-06T09:00:00'),
          trendPoint(280, 125, 200, '125 - 200 mg/dL', '2026-01-10T09:00:00'),
        ],
        componentID: 'COMP-CHOL',
        name: 'Total Cholesterol',
        commonName: 'Total Cholesterol',
        units: 'mg/dL',
      },
      'COMP-LDL': {
        oldestResultISO: '2024-01-08T09:00:00',
        hideGraph: false,
        showAbnormalFlag: true,
        historicalResultData: [
          trendPoint(170, 0, 100, '0 - 100 mg/dL', '2024-01-08T09:00:00'),
          trendPoint(182, 0, 100, '0 - 100 mg/dL', '2025-01-06T09:00:00'),
          trendPoint(190, 0, 100, '0 - 100 mg/dL', '2026-01-10T09:00:00'),
        ],
        componentID: 'COMP-LDL',
        name: 'LDL Cholesterol',
        commonName: 'LDL Cholesterol',
        units: 'mg/dL',
      },
    },
    orderedComponentIDs: ['COMP-CHOL', 'COMP-LDL'],
    reportID: '',
    shouldShowBedsideActiveView: false,
  },
};

// ─── Immunizations ──────────────────────────────────────────────────
export const immunizations = {
  organizationImmunizationList: [
    {
      organization: { organizationName: 'Springfield General Hospital' },
      orgImmunizations: [
        { name: 'Influenza (Flu)', id: 'IMM-001', formattedAdministeredDates: ['10/01/2025', '10/15/2024'] },
        { name: 'Tdap', id: 'IMM-002', formattedAdministeredDates: ['05/12/2020'] },
        { name: 'COVID-19 Vaccine', id: 'IMM-003', formattedAdministeredDates: ['09/01/2025', '03/15/2024'] },
        { name: 'Hepatitis B', id: 'IMM-004', formattedAdministeredDates: ['01/20/1990', '02/20/1990', '07/20/1990'] },
      ],
    },
  ],
};

// ─── Visits ─────────────────────────────────────────────────────────
//
// A visit row is built from three helpers so the fields a reader reaches for
// first can't be left to `conformToShape`'s neutral defaults — see "The trap"
// in fake-mychart/README.md for why an omitted field is indistinguishable from
// an empty one, and `src/data/__tests__/visits.unit.test.ts` for the guard.
//
// What is capture-backed here is the *field set* (realShapes.ts) and
// `Instant`'s `/Date(ms)/` encoding (pinned by `visitTimestamp()` in
// scrapers/myChart/chart/visits/visits.ts). The display strings follow Epic's
// en-US conventions; they are formatted by hand rather than through
// `toLocaleString` so the fake's output doesn't shift with the host's ICU
// build or locale.

/**
 * The zone every fixture department sits in. One constant because the row's
 * `TimeZone` (from `visitWhere`) and the zone `Instant` is converted out of
 * (in `visitTiming`) are the same fact, and a fixture where they drift apart
 * is exactly the bug this file is meant to make impossible.
 */
export const CLINIC_TIME_ZONE = 'America/New_York';

const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'] as const;
const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday',
  'Friday', 'Saturday'] as const;

/**
 * The UTC offset `zone` was on at `utcMs`, in milliseconds.
 *
 * Read out of `Intl` with an explicit IANA zone and numeric `en-US` fields, so
 * it does not move with the host's locale or `TZ` the way `toLocaleString`
 * would.
 */
function zoneOffsetMs(zone: string, utcMs: number): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: zone, hour12: false,
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  }).formatToParts(new Date(utcMs));
  const at = (type: string) => Number(parts.find((p) => p.type === type)!.value);
  // `hour12: false` renders midnight as hour 24 in some ICU builds.
  return Date.UTC(at('year'), at('month') - 1, at('day'), at('hour') % 24, at('minute'), at('second')) - utcMs;
}

/**
 * The instant a wall clock in `zone` names.
 *
 * Guessed once from the zone's offset at the same wall clock read as UTC, then
 * re-read at the corrected instant so a time near a DST transition lands on the
 * offset actually in force.
 */
function utcMsForZonedWallClock(zone: string, naiveUtcMs: number): number {
  const firstGuess = naiveUtcMs - zoneOffsetMs(zone, naiveUtcMs);
  return naiveUtcMs - zoneOffsetMs(zone, firstGuess);
}

/**
 * The visit's timing: every field derived from its `PrimaryDate`
 * ('MM/DD/YYYY hh:mm:ss AM'), plus the three flags that govern how MyChart
 * shows that time. One source, so `Date`, `Time`, `ShortDate`, `Instant` and
 * the rest always agree. (The row's `TimeZone` is the department's, and comes
 * from `visitWhere` with the rest of the department.)
 *
 * `PrimaryDate` is the clinic's wall clock with no offset and `Instant` is the
 * absolute time — which is the whole reason `TimeZone` rides beside them. So
 * `Instant` is the wall clock **converted out of the department's zone**, not
 * the wall clock stamped with a `Z`: stamping it makes the two fields disagree
 * by the clinic's UTC offset, and a client that builds a reminder from
 * `Instant` — the field it is supposed to build one from — lands four hours
 * early with nothing in the fake to catch it.
 *
 * Every other field here stays on the wall clock read as UTC, because they are
 * renderings of the clinic's calendar date rather than of an instant.
 */
export function visitTiming(primaryDate: string, timeZone: string = CLINIC_TIME_ZONE) {
  const parts = /^(\d{2})\/(\d{2})\/(\d{4}) (\d{2}):(\d{2}):(\d{2}) (AM|PM)$/.exec(primaryDate);
  if (!parts) throw new Error(`fixture PrimaryDate is not 'MM/DD/YYYY hh:mm:ss AM': ${primaryDate}`);
  const [, mm, dd, yyyy, hh, min, , meridiem] = parts as unknown as string[];

  const month = Number(mm), dayOfMonth = Number(dd), year = Number(yyyy);
  const hour12 = Number(hh) % 12;
  const hour24 = meridiem === 'PM' ? hour12 + 12 : hour12;
  const wallClockMs = Date.UTC(year, month - 1, dayOfMonth, hour24, Number(min));
  const shortDate = `${month}/${dayOfMonth}/${year}`;

  return {
    PrimaryDate: primaryDate,
    Instant: `/Date(${utcMsForZonedWallClock(timeZone, wallClockMs)})/`,
    // A "DAT" is Epic's day number for the visit's date — the clinic's
    // calendar date, so it comes off the wall clock and not off `Instant`.
    Dat: String(toEpicDte(new Date(wallClockMs))),
    Date: `${DAY_NAMES[new Date(wallClockMs).getUTCDay()]} ${MONTH_NAMES[month - 1]} ${dayOfMonth}, ${year}`,
    ShortDate: shortDate,
    HighlightDate: shortDate,
    Time: `${hour12 === 0 ? 12 : hour12}:${min} ${meridiem}`,
    IsAM: meridiem === 'AM',
    Month: month,
    DateOfMonth: String(dayOfMonth),
    Year: String(year),
    // Not derived from PrimaryDate — these say whether the time is shown at all.
    CanShowAppointmentTime: true,
    IsTimeToBeDetermined: false,
    IsHideVisitTime: false,
  };
}

/** The provider fields, in all three places MyChart repeats them. */
function visitWho(name: string, encryptedId: string) {
  const provider = { EncryptedId: encryptedId, Name: name, IsPerson: true };
  return {
    Providers: [provider],
    OtherProviders: [],
    NumberOfOthers: 0,
    PrimaryProvider: provider,
    PrimaryProviderName: name,
    IsSingleProvider: true,
  };
}

/**
 * The department fields, replacing the invented `Location`/`LocationAddress`.
 * MyChart repeats the department's zone on the row itself, so both are set
 * from one value here.
 */
function visitWhere(id: string, name: string, address: string[]) {
  const timeZone = CLINIC_TIME_ZONE;
  return {
    TimeZone: timeZone,
    PrimaryDepartment: {
      Id: id,
      Name: name,
      Address: address,
      HasAddress: true,
      PhoneNumber: '555-0100',
      TimeZone: timeZone,
    },
  };
}

/**
 * The days MyChart highlights on the visits calendar: one per day an upcoming
 * visit falls on. Derived from the visits themselves rather than hand-listed,
 * so the two can't drift.
 */
function highlightDays(...buckets: { HighlightDate: string }[][]): string[] {
  return [...new Set(buckets.flat().map((v) => v.HighlightDate))];
}

const SPRINGFIELD_GENERAL = ['123 Main Street', 'Springfield, NT 49007'];
const NUCLEAR_HEALTH_CENTER = ['100 Industrial Way', 'Springfield, NT 49007'];

// Hoisted out of the container literal so HighlightDays can be derived from
// the visits rather than hand-listed alongside them.
const UPCOMING_LATER_VISITS = [
  {
      HasPaymentFeature: true,
      HasQuestionnaireFeature: true,
      HasNewPvdFeature: false,
      ...visitTiming('04/15/2026 09:00:00 AM'),
      CsnForECheckIn: 'CSN-HOMER-001',
      RescheduledDatString: null,
      IsNoShow: false,
      LeftWithoutSeen: false,
      DischargeDate: null,
      HasDownloadSummaryLink: false,
      HasTransmitSummaryLink: false,
      CanRedirectToApptDetails: false,
      PastVisitBucket: null,
      IsClinicalInformationAvailable: false,
      IsClinicalNoteAvailable: false,
      OwnedBy: 0,
      AdmissionDateRange: null,
      IsApptDetailsEnabled: true,
      IsRequestCancelEnabled: true,
      IsDirectCancelEnabled: true,
      IsRescheduleEnabled: true,
      IsCopayEnabled: true,
      IsVisitSummaryEnabled: true,
      IsDownloadSummaryEnabled: true,
      IsTransmitCEEnabled: true,
      IsTransmitDirectEnabled: false,
      IsDischargeInstrEnabled: true,
      IsPatHandoutsEnabled: false,
      IsIPReviewEnabled: false,
      IsDischargeSummaryEnabled: true,
      IsProviderLinkEnabled: true,
      IsPreadmissionEnabled: true,
      IsEcheckInCompleted: false,
      Csn: 'CSN-HOMER-001',
      Id: 'VISIT-HOMER-001',
      ReferenceID: '',
      OrganizationLinks: [],
      PrimaryOrganizationLink: null,
      Organization: {
        OrganizationId: 'ORG-SPRINGFIELD',
        OrganizationIdentifier: null,
        RelatedOrganizations: null,
        HasChildOrgs: false,
      },
      ...visitWho('Julius Hibbert, MD', 'PROV-HIBBERT'),
      ...visitWhere('DEP-SGH-PRIMARY', 'Springfield General Hospital', SPRINGFIELD_GENERAL),
      VisitTypeName: 'Annual Physical',
      IsUsingFallbackVisitTypeName: false,
      // What decides whether the reschedule workflow will open for this visit.
      CanReschedule: true,
      CanDirectlyCancel: true,
  },
];

const UPCOMING_IN_PROGRESS_VISITS: typeof UPCOMING_LATER_VISITS = [];
const UPCOMING_NEXT_N_DAYS_VISITS: typeof UPCOMING_LATER_VISITS = [];

export const upcomingVisits = {
  LaterVisitsList: UPCOMING_LATER_VISITS,
  // Real LoadUpcoming responses carry these alongside LaterVisitsList; none of
  // the invented keys the fake used to add (EarlierVisitsList, PastVisitsList,
  // ApptTypes, IsScrollToEnabled) appear on any captured instance.
  InProgressVisits: UPCOMING_IN_PROGRESS_VISITS,
  NextNDaysVisits: UPCOMING_NEXT_N_DAYS_VISITS,
  HighlightDays: highlightDays(
    UPCOMING_IN_PROGRESS_VISITS, UPCOMING_NEXT_N_DAYS_VISITS, UPCOMING_LATER_VISITS,
  ),
  HasPVG: false,
};

// Lightweight past-visit factory for filler history. Real MyChart returns far
// more than one page of past visits, so we need enough entries here to force
// the scraper's LoadPast pagination loop to make multiple requests (see the
// `serializedIndex` continuation handling in the MyChart route + issue #189).
function fakePastVisit(
  csn: string,
  primaryDate: string,
  visitType: string,
  provider: string,
): Record<string, unknown> {
  return {
    ...visitTiming(primaryDate),
    ...visitWho(provider, `PROV-${csn}`),
    ...visitWhere('DEP-SGH-PRIMARY', 'Springfield General Hospital', SPRINGFIELD_GENERAL),
    Csn: csn,
    Id: `VISIT-${csn}`,
    VisitTypeName: visitType,
    IsUsingFallbackVisitTypeName: false,
    IsPastVisit: true,
    // Filler history: no note in the notes fixture, so the flag is false on
    // purpose rather than by omission.
    IsClinicalNoteAvailable: false,
    Organization: {
      OrganizationId: 'ORG-SPRINGFIELD',
      OrganizationIdentifier: null,
      RelatedOrganizations: null,
      HasChildOrgs: false,
    },
  };
}

// Filler past visits (newest→oldest). Combined with the 3 detailed visits
// below, this gives 22 total → 3 pages at the route's real-MyChart page size
// of 10 (10 + 10 + 2), so the scraper's pagination loop must follow the
// `serializedIndex` continuation through several requests, not just one extra.
// CSN-HOMER-023 (the oldest) is only reachable on the third page.
const EXTRA_PAST_VISITS = [
  fakePastVisit('CSN-HOMER-005', '06/15/2025 09:00:00 AM', 'Office Visit', 'Julius Hibbert, MD'),
  fakePastVisit('CSN-HOMER-006', '04/02/2025 11:30:00 AM', 'Telephone', 'Julius Hibbert, MD'),
  fakePastVisit('CSN-HOMER-007', '02/18/2025 02:00:00 PM', 'Office Visit', 'Nick Riviera, MD'),
  fakePastVisit('CSN-HOMER-008', '12/05/2024 10:15:00 AM', 'Lab Work', 'Julius Hibbert, MD'),
  fakePastVisit('CSN-HOMER-009', '11/12/2024 03:45:00 PM', 'Office Visit', 'Julius Hibbert, MD'),
  fakePastVisit('CSN-HOMER-010', '10/01/2024 08:30:00 AM', 'Procedure', 'Nick Riviera, MD'),
  fakePastVisit('CSN-HOMER-011', '09/15/2024 01:00:00 PM', 'Office Visit', 'Julius Hibbert, MD'),
  fakePastVisit('CSN-HOMER-012', '08/20/2024 09:45:00 AM', 'Telephone', 'Julius Hibbert, MD'),
  fakePastVisit('CSN-HOMER-013', '07/10/2024 12:00:00 PM', 'Office Visit', 'Julius Hibbert, MD'),
  fakePastVisit('CSN-HOMER-014', '05/22/2024 10:30:00 AM', 'Office Visit', 'Julius Hibbert, MD'),
  fakePastVisit('CSN-HOMER-015', '03/14/2024 09:15:00 AM', 'Procedure', 'Nick Riviera, MD'),
  fakePastVisit('CSN-HOMER-016', '01/30/2024 02:45:00 PM', 'Telephone', 'Julius Hibbert, MD'),
  fakePastVisit('CSN-HOMER-017', '11/08/2023 11:00:00 AM', 'Office Visit', 'Julius Hibbert, MD'),
  fakePastVisit('CSN-HOMER-018', '09/19/2023 08:45:00 AM', 'Lab Work', 'Julius Hibbert, MD'),
  fakePastVisit('CSN-HOMER-019', '07/06/2023 01:30:00 PM', 'Office Visit', 'Nick Riviera, MD'),
  fakePastVisit('CSN-HOMER-020', '04/25/2023 10:00:00 AM', 'Office Visit', 'Julius Hibbert, MD'),
  fakePastVisit('CSN-HOMER-021', '02/11/2023 03:15:00 PM', 'Telephone', 'Julius Hibbert, MD'),
  fakePastVisit('CSN-HOMER-022', '12/02/2022 09:30:00 AM', 'Office Visit', 'Julius Hibbert, MD'),
  fakePastVisit('CSN-HOMER-023', '08/15/2022 11:45:00 AM', 'Annual Physical', 'Julius Hibbert, MD'),
];

// The fake's store of past visits. The route pages them into real MyChart's
// LoadPast envelope (List[orgId].List + SerializedIndex), so this holds only
// the rows — the invented LaterVisitsList/EarlierVisitsList/ApptTypes/
// IsScrollToEnabled keys that used to sit alongside them were never served.
export const pastVisits = {
  PastVisitsList: [
    {
      HasPaymentFeature: true,
      HasQuestionnaireFeature: false,
      HasNewPvdFeature: false,
      ...visitTiming('01/10/2026 09:00:00 AM'),
      CsnForECheckIn: 'CSN-HOMER-002',
      RescheduledDatString: null,
      IsNoShow: false,
      LeftWithoutSeen: false,
      DischargeDate: null,
      HasDownloadSummaryLink: true,
      HasTransmitSummaryLink: true,
      CanRedirectToApptDetails: true,
      PastVisitBucket: null,
      IsClinicalInformationAvailable: true,
      // The notes fixture holds notes for this CSN, so the flag a reader gates
      // get_visit_notes on has to say so.
      IsClinicalNoteAvailable: true,
      OwnedBy: 0,
      AdmissionDateRange: null,
      IsApptDetailsEnabled: true,
      IsRequestCancelEnabled: false,
      IsDirectCancelEnabled: false,
      IsRescheduleEnabled: false,
      IsCopayEnabled: false,
      IsVisitSummaryEnabled: true,
      IsDownloadSummaryEnabled: true,
      IsTransmitCEEnabled: true,
      IsTransmitDirectEnabled: false,
      IsDischargeInstrEnabled: true,
      IsPatHandoutsEnabled: false,
      IsIPReviewEnabled: false,
      IsDischargeSummaryEnabled: true,
      IsProviderLinkEnabled: true,
      IsPreadmissionEnabled: false,
      IsEcheckInCompleted: false,
      Csn: 'CSN-HOMER-002',
      Id: 'VISIT-HOMER-002',
      ReferenceID: '',
      OrganizationLinks: [],
      PrimaryOrganizationLink: null,
      Organization: {
        OrganizationId: 'ORG-SPRINGFIELD',
        OrganizationIdentifier: null,
        RelatedOrganizations: null,
        HasChildOrgs: false,
      },
      ...visitWho('Julius Hibbert, MD', 'PROV-HIBBERT'),
      ...visitWhere('DEP-SGH-PRIMARY', 'Springfield General Hospital', SPRINGFIELD_GENERAL),
      VisitTypeName: 'Annual Physical',
      IsUsingFallbackVisitTypeName: false,
      IsPastVisit: true,
    },
    {
      HasPaymentFeature: true,
      HasQuestionnaireFeature: false,
      HasNewPvdFeature: false,
      ...visitTiming('11/20/2025 02:30:00 PM'),
      CsnForECheckIn: 'CSN-HOMER-003',
      RescheduledDatString: null,
      IsNoShow: false,
      LeftWithoutSeen: false,
      DischargeDate: null,
      HasDownloadSummaryLink: true,
      HasTransmitSummaryLink: true,
      CanRedirectToApptDetails: true,
      PastVisitBucket: null,
      IsClinicalInformationAvailable: true,
      // The notes fixture holds notes for this CSN, so the flag a reader gates
      // get_visit_notes on has to say so.
      IsClinicalNoteAvailable: true,
      OwnedBy: 0,
      AdmissionDateRange: null,
      IsApptDetailsEnabled: true,
      IsRequestCancelEnabled: false,
      IsDirectCancelEnabled: false,
      IsRescheduleEnabled: false,
      IsCopayEnabled: false,
      IsVisitSummaryEnabled: true,
      IsDownloadSummaryEnabled: true,
      IsTransmitCEEnabled: true,
      IsTransmitDirectEnabled: false,
      IsDischargeInstrEnabled: true,
      IsPatHandoutsEnabled: false,
      IsIPReviewEnabled: false,
      IsDischargeSummaryEnabled: true,
      IsProviderLinkEnabled: true,
      IsPreadmissionEnabled: false,
      IsEcheckInCompleted: false,
      Csn: 'CSN-HOMER-003',
      Id: 'VISIT-HOMER-003',
      ReferenceID: '',
      OrganizationLinks: [],
      PrimaryOrganizationLink: null,
      Organization: {
        OrganizationId: 'ORG-SPRINGFIELD',
        OrganizationIdentifier: null,
        RelatedOrganizations: null,
        HasChildOrgs: false,
      },
      ...visitWho('Nick Riviera, MD', 'PROV-NICK'),
      ...visitWhere('DEP-SGH-ER', 'Springfield General Hospital ER', SPRINGFIELD_GENERAL),
      VisitTypeName: 'ER Visit - Donut Incident',
      IsUsingFallbackVisitTypeName: false,
      IsPastVisit: true,
      EncounterIsEDVisit: true,
    },
    {
      HasPaymentFeature: true,
      HasQuestionnaireFeature: false,
      HasNewPvdFeature: false,
      ...visitTiming('08/05/2025 10:00:00 AM'),
      CsnForECheckIn: 'CSN-HOMER-004',
      RescheduledDatString: null,
      IsNoShow: false,
      LeftWithoutSeen: false,
      DischargeDate: null,
      HasDownloadSummaryLink: true,
      HasTransmitSummaryLink: true,
      CanRedirectToApptDetails: true,
      PastVisitBucket: null,
      IsClinicalInformationAvailable: true,
      // The notes fixture holds notes for this CSN, so the flag a reader gates
      // get_visit_notes on has to say so.
      IsClinicalNoteAvailable: true,
      OwnedBy: 0,
      AdmissionDateRange: null,
      IsApptDetailsEnabled: true,
      IsRequestCancelEnabled: false,
      IsDirectCancelEnabled: false,
      IsRescheduleEnabled: false,
      IsCopayEnabled: false,
      IsVisitSummaryEnabled: true,
      IsDownloadSummaryEnabled: true,
      IsTransmitCEEnabled: true,
      IsTransmitDirectEnabled: false,
      IsDischargeInstrEnabled: true,
      IsPatHandoutsEnabled: false,
      IsIPReviewEnabled: false,
      IsDischargeSummaryEnabled: true,
      IsProviderLinkEnabled: true,
      IsPreadmissionEnabled: false,
      IsEcheckInCompleted: false,
      Csn: 'CSN-HOMER-004',
      Id: 'VISIT-HOMER-004',
      ReferenceID: '',
      OrganizationLinks: [],
      PrimaryOrganizationLink: null,
      Organization: {
        OrganizationId: 'ORG-SPRINGFIELD',
        OrganizationIdentifier: null,
        RelatedOrganizations: null,
        HasChildOrgs: false,
      },
      ...visitWho('Julius Hibbert, MD', 'PROV-HIBBERT'),
      ...visitWhere('DEP-SNPP-HEALTH', 'Springfield Nuclear Power Plant Health Center', NUCLEAR_HEALTH_CENTER),
      VisitTypeName: 'Radiation Screening',
      IsUsingFallbackVisitTypeName: false,
      IsPastVisit: true,
    },
    ...EXTRA_PAST_VISITS,
  ],
};

// ─── Messages / Conversations ───────────────────────────────────────
/**
 * One message in a thread. Real MyChart carries exactly one of `empKey` (staff)
 * / `wprKey` (patient side) and leaves `displayName` empty — the name is looked
 * up in the `users` / `viewers` maps on the conversation payload.
 */
/**
 * An attachment as the thread endpoints describe it — never its bytes, which
 * `GetDocumentDetailsLegacy` + the download link serve from
 * `messageAttachmentFiles`. `type: 2` is `MessageDocType.DCS`, the only kind
 * observed on a live instance (18 attachments across two instances).
 */
export type FakeConversationAttachment = {
  type: number;
  dcsId: string;
  etxId: string;
  name: string;
  fileExtension: string;
  legacyUrlForCommunityJump: string;
  organizationId: string;
};

export type FakeConversationMessage = {
  wmgId: string;
  author: { displayName: string; empKey?: string; wprKey?: string };
  deliveryInstantISO: string;
  /**
   * Written here as the plain text the sender typed; `conversations` below
   * serves every one of them through `epicMessageBody`, because real MyChart
   * has no bare-string body. Newlines become separate Epic paragraphs.
   */
  body: string;
  attachments?: FakeConversationAttachment[];
};

/**
 * Enough threads to push the inbox past one page. Real MyChart answers
 * `GetConversationList` 50 conversations at a time (measured on the one live
 * instance with more than 50), so a fixture with fewer never exercises the
 * paging a large inbox needs, and a client that read only the first page
 * would pass against the fake and drop a patient's older threads in
 * production. One reminder a week, older than every seeded thread — 48, so the
 * four seeded threads make 52: just past a page, and no more than that,
 * because every one of them is rendered into the processor examples doc.
 */
const FILLER_THREADS: FakeConversationThread[] = Array.from({ length: 48 }, (_, i) => {
  const n = i + 1;
  const sent = new Date(Date.UTC(2025, 9, 27, 9, 0, 0) - i * 7 * 24 * 60 * 60 * 1000).toISOString().replace('.000Z', 'Z');
  return {
    hthId: `CONV-${String(100 + i)}`,
    subject: `Appointment reminder ${n}`,
    previewText: 'This is a reminder of your upcoming appointment...',
    audience: [{ name: 'Springfield General Front Desk' }],
    userOverrideNames: {},
    messages: [
      {
        wmgId: `MSG-${String(1000 + i)}`,
        author: { empKey: 'PROV-FRONTDESK', displayName: '' },
        deliveryInstantISO: sent,
        body: `This is a reminder of your upcoming appointment. Reminder ${n} of 48. Please arrive fifteen minutes early.`,
      },
    ],
  };
});

export type FakeConversationThread = {
  hthId: string;
  subject: string;
  previewText: string;
  audience: { name: string }[];
  /** Per-thread display names that win over the shared `users` map. */
  userOverrideNames: Record<string, string>;
  messages: FakeConversationMessage[];
  messageType?: string;
  /** Served by `GetConversationDetails` only; a thread without one takes replies. */
  replyFlags?: { canReply: boolean; cannotReplyReason: number };
};

type FakeConversations = {
  conversations: FakeConversationThread[];
  users: Record<string, { name: string }>;
  viewers: Record<string, { name: string; isSelf: boolean }>;
};

/**
 * Bodies below are plain text; `conversations` wraps every one of them in
 * Epic's formatter markup on the way out. Wrapping here, in one pass, rather
 * than at each of the thirteen call sites, is what stops a fourteenth message
 * from quietly shipping as a bare string.
 */
const SEEDED_CONVERSATIONS: FakeConversations = {
  conversations: [
    {
      hthId: 'CONV-001',
      subject: 'Weight Management Follow-up',
      previewText: 'Homer, we discussed your weight loss goals...',
      audience: [{ name: 'Julius Hibbert, MD' }],
      userOverrideNames: {},
      // Real MyChart leaves author.displayName empty on every message and
      // expects the client to resolve the name through the users / viewers
      // maps below, so the fixture does the same. Filling it in here would
      // let a scraper that never looks at the maps pass against the fake and
      // return blank sender names against every real instance.
      messages: [
        {
          wmgId: 'MSG-001',
          author: { empKey: 'PROV-HIBBERT', displayName: '' },
          deliveryInstantISO: '2026-01-10T14:30:00Z',
          // Two paragraphs with a blank line between them: Epic renders that
          // blank as an `&nbsp;`-only paragraph, and the processor has to give
          // it back as a blank line rather than a stray space.
          body: 'Homer, as we discussed during your visit, I strongly recommend reducing your donut intake to no more than 3 per day.\n\nYour cholesterol levels are concerning.',
        },
        {
          wmgId: 'MSG-002',
          author: { wprKey: 'WPR-HOMER', displayName: '' },
          deliveryInstantISO: '2026-01-10T15:45:00Z',
          body: "But doc, donuts are a food group! Can't I just take more pills instead?",
        },
        {
          wmgId: 'MSG-003',
          author: { empKey: 'PROV-HIBBERT', displayName: '' },
          deliveryInstantISO: '2026-01-11T09:00:00Z',
          body: "No Homer, that's not how it works. Let's schedule a nutritionist appointment. I'm also referring you to a weight management program.",
        },
      ],
    },
    {
      hthId: 'CONV-002',
      subject: 'Discount Surgery Consultation',
      previewText: 'Hi-Everybody! I have great news about...',
      audience: [{ name: 'Nick Riviera, MD' }],
      userOverrideNames: {},
      messages: [
        {
          wmgId: 'MSG-004',
          author: { empKey: 'PROV-NICK', displayName: '' },
          deliveryInstantISO: '2025-12-15T10:00:00Z',
          // The ampersand exercises the entity round-trip: Epic escapes it on
          // the way out and the processor has to put it back.
          body: "Hi-Everybody! I have great news about a new discount liposuction & lap-band procedure. Only $29.95! Results may vary.",
        },
        {
          wmgId: 'MSG-005',
          author: { wprKey: 'WPR-HOMER', displayName: '' },
          deliveryInstantISO: '2025-12-15T11:30:00Z',
          body: "Woohoo! Sign me up, Dr. Nick! That's cheaper than a month of donuts!",
        },
        {
          wmgId: 'MSG-006',
          author: { wprKey: 'WPR-HOMER', displayName: '' },
          deliveryInstantISO: '2025-12-16T08:05:00Z',
          body: 'Attached my insurance card and the coverage letter, as requested.',
          // As a live instance lists them: the extension upper-case, no
          // organization, no community link, and `type: 2` (a DCS document).
          attachments: [
            { type: 2, dcsId: 'WP-DCS-COVERAGE', etxId: '', name: 'proof of coverage.pdf', fileExtension: 'PDF', legacyUrlForCommunityJump: '', organizationId: '' },
            { type: 2, dcsId: 'WP-DCS-CARD', etxId: '', name: 'insurance card.png', fileExtension: 'PNG', legacyUrlForCommunityJump: '', organizationId: '' },
          ],
        },
      ],
    },
    {
      // Longer than one page, so `hasMoreMessages` is set on the listing and
      // reading the whole thread takes the paging loop. Real MyChart inlines
      // at most CONVERSATION_PAGE_SIZE messages per conversation.
      hthId: 'CONV-003',
      subject: 'Back pain after the bowling tournament',
      previewText: 'Following up on the imaging we ordered...',
      audience: [{ name: 'Julius Hibbert, MD' }],
      // A per-conversation override of the shared users map: this thread
      // renders the department name rather than the covering provider's.
      userOverrideNames: { 'PROV-MONROE': 'Springfield Spine Clinic' },
      messages: [
        {
          wmgId: 'MSG-010',
          author: { wprKey: 'WPR-HOMER', displayName: '' },
          deliveryInstantISO: '2025-11-01T08:00:00Z',
          body: 'My back has been killing me since the bowling tournament. Is that normal?',
        },
        {
          wmgId: 'MSG-011',
          author: { empKey: 'PROV-HIBBERT', displayName: '' },
          deliveryInstantISO: '2025-11-01T13:15:00Z',
          body: 'How long has the pain been going on, and does it radiate down either leg?',
        },
        {
          wmgId: 'MSG-012',
          author: { wprKey: 'WPR-HOMER', displayName: '' },
          deliveryInstantISO: '2025-11-02T07:45:00Z',
          body: 'About four days. It only hurts when I sit, stand, walk, or breathe.',
        },
        {
          wmgId: 'MSG-013',
          author: { empKey: 'PROV-HIBBERT', displayName: '' },
          deliveryInstantISO: '2025-11-02T16:20:00Z',
          body: "Let's get imaging. I have placed the order; the department will reach out to schedule.",
        },
        {
          wmgId: 'MSG-014',
          author: { empKey: 'PROV-MONROE', displayName: '' },
          deliveryInstantISO: '2025-11-03T09:05:00Z',
          body: 'We have openings Thursday morning and Friday afternoon. Which works better?',
        },
        {
          wmgId: 'MSG-015',
          author: { wprKey: 'WPR-HOMER', displayName: '' },
          deliveryInstantISO: '2025-11-03T09:40:00Z',
          body: 'Friday afternoon. Thursday is donut day at the plant.',
        },
        {
          wmgId: 'MSG-016',
          author: { empKey: 'PROV-MONROE', displayName: '' },
          deliveryInstantISO: '2025-11-03T10:12:00Z',
          body: 'Booked for Friday at 2:00 PM. Please arrive fifteen minutes early.',
        },
        {
          wmgId: 'MSG-017',
          author: { empKey: 'PROV-HIBBERT', displayName: '' },
          deliveryInstantISO: '2025-11-07T11:00:00Z',
          body: 'Imaging looks reassuring. Keep moving gently and follow up if the pain worsens.',
        },
      ],
    },
    {
      // A customer-service thread closed to replies, as captured on one live
      // instance: `messageType` 14 and `cannotReplyReason` 3. SendReply to it
      // answers 200 with "" and files nothing.
      hthId: 'CONV-004',
      subject: 'Question about my bill',
      previewText: 'Thank you for contacting Patient Services...',
      audience: [{ name: 'Springfield General Patient Services' }],
      userOverrideNames: {},
      messageType: '14',
      replyFlags: { canReply: false, cannotReplyReason: 3 },
      messages: [
        {
          wmgId: 'MSG-020',
          author: { wprKey: 'WPR-HOMER', displayName: '' },
          deliveryInstantISO: '2025-11-20T10:00:00Z',
          body: 'Why was I charged twice for the same visit?',
        },
        {
          wmgId: 'MSG-021',
          author: { empKey: 'PROV-CUSTSVC', displayName: '' },
          deliveryInstantISO: '2025-11-21T14:00:00Z',
          body: 'Thank you for contacting Patient Services. The duplicate charge has been removed from your account.',
        },
      ],
    },
    ...FILLER_THREADS,
  ],
  users: {
    'PROV-HIBBERT': { name: 'Julius Hibbert, MD' },
    'PROV-NICK': { name: 'Nick Riviera, MD' },
    'PROV-MONROE': { name: 'Marvin Monroe, MD' },
    'PROV-FRONTDESK': { name: 'Springfield General Front Desk' },
    'PROV-CUSTSVC': { name: 'Springfield General Patient Services' },
  },
  viewers: {
    'WPR-HOMER': { name: 'Homer Simpson', isSelf: true },
  },
};

for (const thread of SEEDED_CONVERSATIONS.conversations) {
  for (const message of thread.messages) message.body = epicMessageBody(message.body);
}

export const conversations: FakeConversations = SEEDED_CONVERSATIONS;

/**
 * The bytes behind each attachment above, keyed by `dcsId`, plus what
 * `GetDocumentDetailsLegacy` reports about the file. Kept apart from the
 * conversation fixture so `conformToShape` never serves them as fields of an
 * attachment. A one-page PDF and a 1×1 PNG: real files, so a client that
 * checks the magic bytes gets the real answer.
 */
export const messageAttachmentFiles: Record<string, { mimeType: string; displayName: string; base64: string }> = {
  'WP-DCS-COVERAGE': {
    mimeType: 'application/pdf',
    displayName: 'MyChart_Document_1',
    base64:
      'JVBERi0xLjQKMSAwIG9iago8PCAvVHlwZSAvQ2F0YWxvZyAvUGFnZXMgMiAwIFIgPj4KZW5kb2JqCjIgMCBvYmoKPDwgL1R5cGUgL1BhZ2VzIC9LaWRzIFszIDAgUl0gL0NvdW50IDEgPj4KZW5kb2JqCjMgMCBvYmoKPDwgL1R5cGUgL1BhZ2UgL1BhcmVudCAyIDAgUiAvTWVkaWFCb3ggWzAgMCAyMDAgMTAwXSAvQ29udGVudHMgNCAwIFIgL1Jlc291cmNlcyA8PCAvRm9udCA8PCAvRjEgNSAwIFIgPj4gPj4gPj4KZW5kb2JqCjQgMCBvYmoKPDwgL0xlbmd0aCA0NyA+PgpzdHJlYW0KQlQgL0YxIDE0IFRmIDIwIDUwIFRkIChQcm9vZiBvZiBjb3ZlcmFnZSkgVGogRVQKZW5kc3RyZWFtCmVuZG9iago1IDAgb2JqCjw8IC9UeXBlIC9Gb250IC9TdWJ0eXBlIC9UeXBlMSAvQmFzZUZvbnQgL0hlbHZldGljYSA+PgplbmRvYmoKeHJlZgowIDYKMDAwMDAwMDAwMCA2NTUzNSBmIAowMDAwMDAwMDA5IDAwMDAwIG4gCjAwMDAwMDAwNTggMDAwMDAgbiAKMDAwMDAwMDExNSAwMDAwMCBuIAowMDAwMDAwMjQxIDAwMDAwIG4gCjAwMDAwMDAzMzggMDAwMDAgbiAKdHJhaWxlcgo8PCAvU2l6ZSA2IC9Sb290IDEgMCBSID4+CnN0YXJ0eHJlZgo0MDgKJSVFT0YK',
  },
  'WP-DCS-CARD': {
    mimeType: 'image/png',
    displayName: 'MyChart_Document_2',
    base64: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGP4//8/AAX+Av4N70a4AAAAAElFTkSuQmCC',
  },
};

// ─── Billing ────────────────────────────────────────────────────────
export const billingSummary = [
  {
    guarantorId: '742',
    guarantorName: 'Homer Simpson',
    // $500 charged, $150 to insurance, $350 to the patient, of which $75 has
    // been paid (see billingPayments). The balance has to move when a payment
    // is recorded against it, or the fixture teaches that it doesn't.
    amountDue: '$275.00',
    lastPaid: 'Last paid: $75.00 on 01/20/2026',
    detailsId: 'WP-BILLING-001',
    detailsContext: 'WP-BILLING-CTX-001',
  },
  // A second guarantor account, so one account's GetVisits can fail while the
  // other answers. The scraper loops over accounts and insurance benefits are
  // per account, but no live capture of a two-card summary page has been
  // checked, and one account's GetVisits failing alone is unobserved. Its
  // charges, statements and payments are its own (`billingOtherAccounts`);
  // every billing endpoint is keyed by the account's `id`.
  {
    guarantorId: '743',
    guarantorName: 'Homer Simpson',
    amountDue: '$40.00',
    lastPaid: '',
    detailsId: 'WP-BILLING-002',
    detailsContext: 'WP-BILLING-CTX-002',
  },
];

export const billingEncId = 'WP-BILLING-ENC-001';

export const billingVisits = {
  Success: true,
  Data: {
    VisitList: [],
    VisitListAmount: '',
    BadDebtVisitList: [],
    BadDebtVisitListAmount: '',
    PaymentPlanVisitList: [],
    PaymentPlanVisitListAmount: '',
    PaymentPlanVisitListPostResolutionAmount: '',
    NotPaymentPlanVisitList: [],
    NotPaymentPlanVisitListAmount: '',
    AdvanceBillVisitList: [],
    AdvanceBillVisitListAmount: '',
    InformationalVisitList: [
      {
        GroupType: 2,
        Index: 0,
        BillingSystem: 1,
        IsSBO: true,
        BillingSystemDisplay: 'Physician Services',
        AdjustmentsOnly: false,
        DateRangeDisplay: null,
        StartDate: 67300,
        StartDayOfMonth: 10,
        StartMonth: 1,
        StartYear: 2026,
        StartDateDisplay: 'Jan 10, 2026',
        StartDateAccessibleText: 'January 10, 2026',
        Description: 'Annual Physical at Springfield General Hospital',
        Patient: 'Patient: Homer Simpson',
        Provider: 'Provider: Julius Hibbert, MD',
        ProviderId: null,
        HospitalAccountDisplay: 'Account #HS-742-001',
        HospitalAccountId: 'HS-742-001',
        SupressDayFromDate: false,
        CanAddToPaymentPlan: false,
        PrimaryPayer: 'Primary Payer: Springfield Nuclear Power Plant Employee Health Plan',
        IsLTCSeries: false,
        ChargeAmount: '$500.00',
        InsuranceAmountDue: '$150.00',
        InsuranceAmountDueRaw: 150,
        SelfAmountDue: '$275.00',
        SelfAmountDueRaw: 275,
        IsPatientNotResponsible: false,
        PatientNotResponsibleYet: false,
        InsurancePaymentAmount: '$0.00',
        InsuranceEstimatedPaymentAmount: null,
        SelfPaymentAmount: '$75.00',
        SelfAdjustmentAmount: null,
        SelfDiscountAmount: null,
        ContestedChargeAmount: null,
        ContestedPaymentAmount: null,
        ShowInsuranceHelp: true,
        SelfPaymentPlanAmountDue: null,
        SelfPaymentPlanAmountDueRaw: 0,
        IsExpanded: false,
        BlockExpanding: false,
        ProcedureList: [
          {
            BillingSystem: 1,
            Description: 'Office Visit, Established Patient - Annual Physical',
            Amount: '$350.00',
            PaymentList: null,
            InsuranceAmountDue: null,
            SelfAmountDue: '$275.00',
            HasAmountDue: true,
            SelfBadDebtAmount: null,
            HasBadDebtAmount: false,
            AdjustmentsOnly: false,
            IsContested: false,
          },
          {
            BillingSystem: 1,
            Description: 'Lab Work - Lipid Panel',
            Amount: '$150.00',
            PaymentList: null,
            InsuranceAmountDue: null,
            SelfAmountDue: '$0.00',
            HasAmountDue: false,
            SelfBadDebtAmount: null,
            HasBadDebtAmount: false,
            AdjustmentsOnly: false,
            IsContested: false,
          },
        ],
        ProcedureGroupList: null,
        CoverageInfoList: null,
        ShowCoverageHelp: true,
        VisitAutoPay: null,
        ShowVisitAutoPay: false,
        LevelOfDetailLoaded: 2,
        SelfBadDebtAmount: null,
        SelfBadDebtAmountRaw: 0,
        IsClosedHospitalAccount: false,
        IsBadDebtHAR: false,
        IsPaymentPlanEstimate: false,
        IsResolvedEstimatedPPAccount: false,
        NotOnPlanAmount: null,
        NotOnPlanAmountRaw: 0,
        EmptyVisitEstimateID: null,
        EstimateInfo: null,
        PatFriendlyAccountStatus: 3,
        VisitBadDebtScenario: 0,
        PatFriendlyAccountStatusAccessibleText: 'Account status: Outstanding',
        VisitStatusesEqualToClosed: [8, 9],
        IsOnPaymentPlan: false,
        IsNotOnPaymentPlan: true,
      },
    ],
    // Epic pages GetVisits and lazy-loads the rows past the first page: the
    // activity renders them collapsed and hydrates one when it is expanded.
    // An unhydrated row is not empty, it is fabricated — `Description` is the
    // "{VisitType} at {Facility}" template with both slots blank, the
    // procedure and coverage lists are null, `HospitalAccountId` is an
    // encrypted handle rather than the HAR number, and every amount is the
    // string "$0.00" even when the visit was charged hundreds of dollars.
    // The service date is real; only the detail is missing.
    //
    // Copied from a live instance that answered with 25 such rows out of 45
    // alongside `ShowingAll: false`. Serving only hydrated rows would let a
    // processor that reads "$0.00" as a settled balance pass here and
    // undercount on a real chart, which is the bug this fixture exists to
    // catch, so the stubs are here on purpose and must not be "fixed" by
    // filling them in.
    UnifiedVisitList: [
      {
        GroupType: 0,
        Index: 1,
        BillingSystem: 2,
        IsSBO: false,
        BillingSystemDisplay: 'Hospital Services',
        DateRangeDisplay: null,
        StartDate: 67278,
        StartDayOfMonth: 14,
        StartMonth: 3,
        StartYear: 2025,
        StartDateDisplay: 'Mar 14, 2025',
        StartDateAccessibleText: 'March 14, 2025',
        Description: 'Visit at ',
        Patient: null,
        Provider: null,
        ProviderId: '',
        HospitalAccountDisplay: null,
        HospitalAccountId: 'WP-24aG9kR2wQ7pL4xNvB8sT1cE-3D-3D-24hM5jY0uZ3fD6nK9rW2qX7bV4tP1gS8cA5eH0iL3oJ6-3D',
        PrimaryPayer: null,
        ChargeAmount: '$0.00',
        InsuranceAmountDue: null,
        InsuranceAmountDueRaw: 0,
        SelfAmountDue: '$0.00',
        SelfAmountDueRaw: 0,
        InsurancePaymentAmount: '$0.00',
        SelfPaymentAmount: null,
        ProcedureList: null,
        ProcedureGroupList: null,
        CoverageInfoList: null,
        ShowCoverageHelp: true,
        LevelOfDetailLoaded: 0,
        PatFriendlyAccountStatus: 0,
        PatFriendlyAccountStatusAccessibleText: '',
        VisitStatusesEqualToClosed: [8, 9],
        IsOnPaymentPlan: false,
        IsNotOnPaymentPlan: false,
        AgencyInformation: { Name: null, PhoneNumber: null, AgencyID: 0 },
        AgencyInformationDescription: null,
      },
      {
        GroupType: 0,
        Index: 2,
        BillingSystem: 2,
        IsSBO: false,
        BillingSystemDisplay: 'Hospital Services',
        DateRangeDisplay: null,
        StartDate: 67054,
        StartDayOfMonth: 2,
        StartMonth: 8,
        StartYear: 2024,
        StartDateDisplay: 'Aug 2, 2024',
        StartDateAccessibleText: 'August 2, 2024',
        Description: 'Visit at ',
        Patient: null,
        Provider: null,
        ProviderId: '',
        HospitalAccountDisplay: null,
        HospitalAccountId: 'WP-24bH1mS4xR8qN5yPwC9uV2dF-3D-3D-24kQ7lZ3vA6gE9pM0sX5tY8cB1nR4wJ7fD2hK6oI9-3D',
        PrimaryPayer: null,
        ChargeAmount: '$0.00',
        InsuranceAmountDue: null,
        InsuranceAmountDueRaw: 0,
        SelfAmountDue: '$0.00',
        SelfAmountDueRaw: 0,
        InsurancePaymentAmount: '$0.00',
        SelfPaymentAmount: null,
        ProcedureList: null,
        ProcedureGroupList: null,
        CoverageInfoList: null,
        ShowCoverageHelp: true,
        LevelOfDetailLoaded: 0,
        PatFriendlyAccountStatus: 0,
        PatFriendlyAccountStatusAccessibleText: '',
        VisitStatusesEqualToClosed: [8, 9],
        IsOnPaymentPlan: false,
        IsNotOnPaymentPlan: false,
        AgencyInformation: { Name: null, PhoneNumber: null, AgencyID: 0 },
        AgencyInformationDescription: null,
      },
      // No entry in `billingHydratedVisits`: MyChart answers this stub's
      // GetMoreVisits with `Success: true` and an empty list, every time. One
      // live instance did that for 2 of its 15 stubs, and Epic's own "load
      // all" could not load them either. The rows that do load must still
      // reach the caller, with this one reported as unloaded.
      {
        GroupType: 0,
        Index: 3,
        BillingSystem: 2,
        IsSBO: false,
        BillingSystemDisplay: 'Hospital Services',
        DateRangeDisplay: null,
        StartDate: 66900,
        StartDayOfMonth: 1,
        StartMonth: 3,
        StartYear: 2024,
        StartDateDisplay: 'Mar 1, 2024',
        StartDateAccessibleText: 'March 1, 2024',
        Description: 'Visit at ',
        Patient: null,
        Provider: null,
        ProviderId: '',
        HospitalAccountDisplay: null,
        HospitalAccountId: 'WP-24cK5nT6yS9rP2zQxD3wW4eG-3D-3D-24mR8pA1xB7hF0qN3tY6uZ9dC2oS5vK8gE1jL4iM7-3D',
        PrimaryPayer: null,
        ChargeAmount: '$0.00',
        InsuranceAmountDue: null,
        InsuranceAmountDueRaw: 0,
        SelfAmountDue: '$0.00',
        SelfAmountDueRaw: 0,
        InsurancePaymentAmount: '$0.00',
        SelfPaymentAmount: null,
        ProcedureList: null,
        ProcedureGroupList: null,
        CoverageInfoList: null,
        ShowCoverageHelp: true,
        LevelOfDetailLoaded: 0,
        PatFriendlyAccountStatus: 0,
        PatFriendlyAccountStatusAccessibleText: '',
        VisitStatusesEqualToClosed: [8, 9],
        IsOnPaymentPlan: false,
        IsNotOnPaymentPlan: false,
        AgencyInformation: { Name: null, PhoneNumber: null, AgencyID: 0 },
        AgencyInformationDescription: null,
      },
    ],
    NoBalanceVisitList: [],
    AdjustmentVisitList: [],
    AdjustmentVisitListAmount: '',
    VisitAutoPayVisitList: [],
    VisitAutoPayVisitListAmount: '',
    HasVisits: true,
    ShowingAll: false,
    HasUnconvertedPBVisits: false,
    CanMakePayment: true,
    CanEditPaymentPlan: false,
    URLMakePayment: null,
    URLEditPaymentPlan: null,
    Filters: {
      FilterClass: 'col-9',
      Options: [
        { OptionClass: 'col-3', OptionLabel: 'Active accounts' },
        { OptionClass: 'col-3', OptionLabel: 'Year to date' },
        { OptionClass: 'col-3', OptionLabel: 'Last year' },
        { OptionClass: 'col-3', OptionLabel: 'Date range' },
      ],
    },
    PartialPaymentPlanAlert: { Code: 0, Banner: { HeaderText: '', DetailText: '', BannerType: 'informationalType', BannerTypeReact: 'informational' } },
    BillingSystem: 3,
  },
};

/**
 * What `GetMoreVisits` returns for the first two stubs in `billingVisits`: the same
 * rows, populated — real description, real amounts, `LevelOfDetailLoaded: 2`,
 * and the line items with the procedure code MyChart buries in markup
 * (`<span class='subtlecolor'>`), exactly as a live instance sends it.
 *
 * A hydrated row does NOT carry the encrypted handle back. Its
 * `HospitalAccountId` is the plain account number, the same value the
 * populated rows in `billingVisits` carry, and `Index` restarts at 0 for the
 * returned list — both checked against a live capture (25 stubs, 25 rows
 * back, zero overlap on `HospitalAccountId`). There is nothing to join on, so
 * the answer pairs with the request positionally; the fake must reproduce
 * that or a scraper that only works against a key-based join looks correct
 * here and silently returns `"$0.00"` against the real thing.
 */
export const billingHydratedVisits = [
  {
    GroupType: 0,
    Index: 0,
    BillingSystem: 2,
    IsSBO: false,
    BillingSystemDisplay: 'Hospital Services',
    DateRangeDisplay: null,
    StartDate: 67278,
    StartDayOfMonth: 14,
    StartMonth: 3,
    StartYear: 2025,
    StartDateDisplay: 'Mar 14, 2025',
    StartDateAccessibleText: 'March 14, 2025',
    Description: 'Physical Therapy at Springfield General Hospital',
    Patient: 'Patient: Homer Simpson',
    Provider: 'Provider: Julius Hibbert, MD',
    ProviderId: '',
    HospitalAccountDisplay: 'Account #HS-742-002',
    HospitalAccountId: 'HS-742-002',
    PrimaryPayer: 'Primary Payer: Springfield Nuclear Power Plant Employee Health Plan',
    ChargeAmount: '$450.00',
    InsuranceAmountDue: '$0.00',
    InsuranceAmountDueRaw: 0,
    SelfAmountDue: '$90.00',
    SelfAmountDueRaw: 90,
    InsurancePaymentAmount: '$360.00',
    SelfPaymentAmount: '$0.00',
    ProcedureList: [
      {
        BillingSystem: 2,
        Description: "Physical Therapy Evaluation - <span class='subtlecolor'>97161 (CPT®)</span>",
        Amount: '$250.00',
        PaymentList: null,
        InsuranceAmountDue: null,
        SelfAmountDue: '$90.00',
        HasAmountDue: true,
        SelfBadDebtAmount: null,
        HasBadDebtAmount: false,
        AdjustmentsOnly: false,
        IsContested: false,
      },
      {
        BillingSystem: 2,
        Description: "Therapeutic Exercise - <span class='subtlecolor'>97110 (CPT®)</span>",
        Amount: '$200.00',
        PaymentList: null,
        InsuranceAmountDue: null,
        SelfAmountDue: '$0.00',
        HasAmountDue: false,
        SelfBadDebtAmount: null,
        HasBadDebtAmount: false,
        AdjustmentsOnly: false,
        IsContested: false,
      },
    ],
    ProcedureGroupList: null,
    CoverageInfoList: [
      {
        CoverageName: 'Springfield Nuclear Power Plant Employee Health Plan',
        Billed: '$450.00',
        Covered: '-$360.00',
        PendingInsurance: null,
        RemainingResponsibility: '$90.00',
        Copay: '$90.00',
        Deductible: null,
        Coinsurance: null,
        NotCovered: null,
        Benefits: [{ Name: 'Copay', Amount: '$90.00' }],
      },
    ],
    ShowCoverageHelp: true,
    LevelOfDetailLoaded: 2,
    PatFriendlyAccountStatus: 8,
    PatFriendlyAccountStatusAccessibleText: 'Account status: Paid in full',
    VisitStatusesEqualToClosed: [8, 9],
    IsOnPaymentPlan: false,
    IsNotOnPaymentPlan: false,
    AgencyInformation: { Name: null, PhoneNumber: null, AgencyID: 0 },
    AgencyInformationDescription: null,
  },
  {
    GroupType: 0,
    Index: 1,
    BillingSystem: 2,
    IsSBO: false,
    BillingSystemDisplay: 'Hospital Services',
    DateRangeDisplay: null,
    StartDate: 67054,
    StartDayOfMonth: 2,
    StartMonth: 8,
    StartYear: 2024,
    StartDateDisplay: 'Aug 2, 2024',
    StartDateAccessibleText: 'August 2, 2024',
    Description: 'Emergency Department at Springfield General Hospital',
    Patient: 'Patient: Homer Simpson',
    Provider: null,
    ProviderId: '',
    HospitalAccountDisplay: 'Account #HS-742-003',
    HospitalAccountId: 'HS-742-003',
    PrimaryPayer: 'Primary Payer: Springfield Nuclear Power Plant Employee Health Plan',
    ChargeAmount: '$325.00',
    InsuranceAmountDue: '$0.00',
    InsuranceAmountDueRaw: 0,
    SelfAmountDue: '$0.00',
    SelfAmountDueRaw: 0,
    InsurancePaymentAmount: '$325.00',
    SelfPaymentAmount: '$0.00',
    ProcedureList: [
      {
        BillingSystem: 2,
        Description: "Office Visit, New Patient - <span class='subtlecolor'>99203 (CPT®)</span>",
        Amount: '$325.00',
        PaymentList: null,
        InsuranceAmountDue: null,
        SelfAmountDue: '$0.00',
        HasAmountDue: false,
        SelfBadDebtAmount: null,
        HasBadDebtAmount: false,
        AdjustmentsOnly: false,
        IsContested: false,
      },
    ],
    ProcedureGroupList: null,
    CoverageInfoList: null,
    ShowCoverageHelp: true,
    LevelOfDetailLoaded: 2,
    PatFriendlyAccountStatus: 8,
    PatFriendlyAccountStatusAccessibleText: 'Account status: Paid in full',
    VisitStatusesEqualToClosed: [8, 9],
    IsOnPaymentPlan: false,
    IsNotOnPaymentPlan: false,
    AgencyInformation: { Name: null, PhoneNumber: null, AgencyID: 0 },
    AgencyInformationDescription: null,
  },
];

/**
 * What the billing endpoints answer for the accounts after the first in
 * `billingSummary`, keyed by the account's `detailsId` (the `id` every request
 * carries). The first account's answers are `billingVisits`,
 * `billingStatements` and `billingPayments`.
 */
export const billingOtherAccounts: Record<string, { visits: unknown; statements: unknown; payments: unknown }> = {
  'WP-BILLING-002': {
    visits: {
      ...billingVisits,
      Data: {
        ...billingVisits.Data,
        InformationalVisitList: [
          {
            ...billingVisits.Data.InformationalVisitList[0]!,
            StartDate: 67250,
            StartDayOfMonth: 14,
            StartMonth: 2,
            StartYear: 2025,
            StartDateDisplay: 'Feb 14, 2025',
            StartDateAccessibleText: 'February 14, 2025',
            Description: 'Lab Visit at Springfield Physician Associates',
            HospitalAccountDisplay: 'Account #HS-743-001',
            HospitalAccountId: 'HS-743-001',
            ChargeAmount: '$120.00',
            InsuranceAmountDue: '$80.00',
            InsuranceAmountDueRaw: 80,
            SelfAmountDue: '$40.00',
            SelfAmountDueRaw: 40,
            SelfPaymentAmount: '$0.00',
            ProcedureList: [
              {
                BillingSystem: 1,
                Description: 'Lab Work - Comprehensive Metabolic Panel',
                Amount: '$120.00',
                PaymentList: null,
                InsuranceAmountDue: null,
                SelfAmountDue: '$40.00',
                HasAmountDue: true,
                SelfBadDebtAmount: null,
                HasBadDebtAmount: false,
                AdjustmentsOnly: false,
                IsContested: false,
              },
            ],
          },
        ],
        UnifiedVisitList: [],
      },
    },
    statements: { Success: true, DataDetailBill: { StatementList: [] }, DataStatement: { StatementList: [] } },
    payments: { Success: true, Data: { PaymentList: [] } },
  },
};

export const billingStatements = {
  Success: true,
  DataDetailBill: { StatementList: [] },
  DataStatement: {
    StatementList: [
      {
        Show: true,
        Date: 0,
        DayOfMonth: 15,
        Month: 1,
        Year: 2026,
        DateDisplay: '20260115',
        FormattedDateDisplay: 'Jan 15, 2026',
        Description: 'Sent via postal mail',
        LinkText: 'View (PDF)',
        LinkDescription: 'View the statement sent on January 15, 2026 (PDF).',
        IsRead: false,
        ImagePath: 'HOMER-STMT-001',
        // Null on a live instance's web API; only the mobile app's download uses it.
        Token: null,
        IsPaperless: false,
        PrintID: 'HOMER-PRINT-001',
        MagicId: 'HOMER-MAGIC-001',
        StatementAmountDisplay: '$350.00',
        IsEB: false,
        Format: 1,
        IsDetailBill: false,
        BillingSystem: 3,
        EncBillingSystem: 'HOMER-ENC-BS-001',
        RecordID: 'HOMER-REC-001',
      },
    ],
    HasUnread: true,
    HasRead: false,
    ShowAll: false,
    IsPaperless: false,
    PaperlessStatus: 0,
    ShowPaperlessSignup: false,
    ShowPaperlessCancel: false,
    URLPaperlessBilling: null,
    IsPaperlessAllowedForSA: false,
    IsDetailBillModel: true,
    noStatementsString: 'No itemized bills are available for viewing.',
    allReadString: 'All itemized bills were previously read.',
    loadMoreString: 'Show all itemized bills',
  },
};

export const billingPayments = {
  Success: true,
  Data: {
    PaymentList: [
      {
        ID: 'HOMER-PMT-001',
        ElementID: 'past_HOMER-PMT-001',
        Index: '0',
        DayOfMonth: 20,
        Month: 1,
        Year: 2026,
        FormattedDateDisplay: 'Jan 20, 2026',
        Description: 'MyChart Payment',
        SubText: null,
        HtmlSubText: '<img alt="Visa" class="brandImage" src="/MyChartPRD/en-US/images/3rdparty/Visa.png"></img> x4242',
        PaymentAmountDisplay: '$75.00',
        UndistributedAmountDisplay: null,
        CoverageInfo: null,
        Receipt: null,
        IsBadDebtAdj: false,
        IsWriteOffAdj: false,
        IsSurchargeAdj: false,
        CanEdit: false,
        EditPaymentOptions: null,
        CanCancel: false,
        CancelCommandOptions: null,
        ConsentDocument: null,
        ViewConsentOptions: null,
        IsCardExpiringSoon: false,
        HasCardExpired: false,
      },
      {
        ID: 'HOMER-PMT-002',
        ElementID: 'past_HOMER-PMT-002',
        Index: '1',
        DayOfMonth: 5,
        Month: 12,
        Year: 2025,
        FormattedDateDisplay: 'Dec 5, 2025',
        Description: 'MyChart Payment',
        SubText: null,
        HtmlSubText: '<img alt="Visa" class="brandImage" src="/MyChartPRD/en-US/images/3rdparty/Visa.png"></img> x4242',
        PaymentAmountDisplay: '$150.00',
        UndistributedAmountDisplay: null,
        CoverageInfo: null,
        Receipt: null,
        IsBadDebtAdj: false,
        IsWriteOffAdj: false,
        IsSurchargeAdj: false,
        CanEdit: false,
        EditPaymentOptions: null,
        CanCancel: false,
        CancelCommandOptions: null,
        ConsentDocument: null,
        ViewConsentOptions: null,
        IsCardExpiringSoon: false,
        HasCardExpired: false,
      },
    ],
    Filters: null,
  },
};

// The "Insurance benefits" card, keyed by the guarantor account's `detailsId`
// — `api/billing-details/GetBenefitsSummary` takes that id as `guarantorId`,
// so this endpoint is per billing account rather than per coverage.
//
// The bucket split mirrors what the live capture showed: `accountBucket`
// entirely blank (empty-string amounts, `rollPeriod` the string "0") while
// `patientBucket` carries the numbers. Keeping the blank side blank is what
// makes a scraper that reads the wrong bucket fail here instead of in
// production. `insuranceLimit` is the other observed case — a named
// accumulator the payer populated nothing for.
const blankBenefitBucket = {
  isLimit: false,
  type: '',
  totalAmount: '',
  usedAmount: '',
  remainingAmount: '',
  usedRatio: 0,
  isTotalZero: false,
  rollPeriodEndDate: '',
  rollPeriod: '0',
  numberOfPeriods: 0,
  usedOnPrevLevel: '',
};

export const billingBenefits: Record<string, Record<string, unknown>> = {
  'WP-BILLING-001': {
    coverageName: 'Springfield Nuclear Power Plant Employee Health Plan (PPO)',
    payerName: 'Springfield Mutual Health',
    payerLogoBlobMagicId: 'WP-PAYER-LOGO-001',
    lastUpdatedText: 'Last updated 1/15/2026',
    benefitsPatientId: 'WP-BENEFITS-PAT-001',
    helpText: 'These amounts come from your insurer and may not include your most recent visits.',
    coverageId: 'WP-COVERAGE-SNPP-1',
    queryKey: 'WP-BENEFITS-QUERY-001',
    noCoverageAvailable: false,
    hasAmbiguousCoverages: false,
    hasRTEUpdateInProgress: false,
    canAccessInsuranceHub: true,
    canAccessInsuranceSummary: true,
    canAccessCustomerService: true,
    canAccessAnyLinks: true,
    insuranceHubUrl: '/insurance-hub',
    payerPhoneNumber: '555-0100',
    showPhoneNumberAsAction: true,
    showPhoneNumberAsTextOnly: false,
    showInsuranceSummaryMessage: false,
    deductible: {
      type: 'Deductible',
      network: 'In Network',
      name: 'In-network deductible',
      accountBucket: blankBenefitBucket,
      patientBucket: {
        isLimit: true,
        type: 'Family',
        totalAmount: '$2,000.00',
        usedAmount: '$1,240.00',
        remainingAmount: '$760.00',
        usedRatio: 0.62,
        isTotalZero: false,
        rollPeriodEndDate: '12/31/2026',
        rollPeriod: 'ConYear',
        numberOfPeriods: 1,
        usedOnPrevLevel: '',
      },
    },
    moop: {
      type: 'MOOP',
      network: 'In Network',
      name: 'In-network out-of-pocket maximum',
      accountBucket: blankBenefitBucket,
      patientBucket: {
        isLimit: true,
        type: 'Family',
        totalAmount: '$6,000.00',
        usedAmount: '$1,240.00',
        remainingAmount: '$4,760.00',
        usedRatio: 0.2067,
        isTotalZero: false,
        rollPeriodEndDate: '12/31/2026',
        rollPeriod: 'ConYear',
        numberOfPeriods: 1,
        usedOnPrevLevel: '',
      },
    },
    insuranceLimit: {
      type: 'Limit',
      network: 'In Network',
      name: 'In-network benefit limit',
      accountBucket: blankBenefitBucket,
      patientBucket: blankBenefitBucket,
    },
  },
};

// ─── Letters ────────────────────────────────────────────────────────
// Intentionally NOT in date order so getLetters can prove its newest-first
// sort actually fires. The empty-dateISO entry exercises the
// MISSING_DATE-sorts-last contract in scrapers/myChart/util.ts.
export const letters = {
  letters: [
    { dateISO: '2025-11-20T16:00:00Z', reason: 'After Visit Summary - ER Visit', viewed: true, empId: 'PROV-NICK', hnoId: 'LTR-002', csn: 'CSN-HOMER-003' },
    { dateISO: '', reason: 'Sector 7G Safety Notice', viewed: false, empId: 'PROV-HIBBERT', hnoId: 'LTR-003', csn: 'CSN-HOMER-004' },
    { dateISO: '2026-01-10T16:00:00Z', reason: 'After Visit Summary - Annual Physical', viewed: false, empId: 'PROV-HIBBERT', hnoId: 'LTR-001', csn: 'CSN-HOMER-002' },
  ],
  users: {
    'PROV-HIBBERT': { name: 'Julius Hibbert, MD', photoUrl: '', empId: 'PROV-HIBBERT' },
    'PROV-NICK': { name: 'Nick Riviera, MD', photoUrl: '', empId: 'PROV-NICK' },
  },
};

export const letterDetails: Record<string, { bodyHTML: string }> = {
  'LTR-001': {
    bodyHTML: '<h2>After Visit Summary</h2><p>Patient: Homer Simpson</p><p>Date: January 10, 2026</p><p>Provider: Dr. Julius Hibbert</p><p>Reason: Annual Physical</p><p>Assessment: Patient is obese (BMI 35.3). Hypertension not well controlled. Hypercholesterolemia - lipid panel shows elevated LDL and triglycerides.</p><p>Plan: Continue current medications. Referred to weight management program. Follow up in 3 months. Dietary counseling recommended - reduce donut consumption.</p>',
  },
  'LTR-002': {
    bodyHTML: '<h2>After Visit Summary</h2><p>Patient: Homer Simpson</p><p>Date: November 20, 2025</p><p>Provider: Dr. Nick Riviera</p><p>Reason: ER Visit - Donut Incident</p><p>Assessment: Patient presented with abdominal distress after consuming 48 donuts in a single sitting.</p><p>Plan: Gastric lavage performed. Patient discharged with instructions to limit donut intake. Follow up with PCP.</p>',
  },
  'LTR-003': {
    bodyHTML: '<h2>Sector 7G Safety Notice</h2><p>Reminder: do not consume donuts found near the reactor core. Report any glowing pastries to the safety inspector immediately.</p>',
  },
};

// ─── Goals ───────────────────────────────────────────────────────────
// Real envelopes are `careTeamGoals` / `patientGoals`, observed on four
// captured instances. Every captured list was empty, so no real *element* has
// been seen; the field names below are the ones `epic.px.client.goals` reads
// off them (`title`, `goalId`, `goalType`, `complianceType`, `readings[]`,
// `createdByUser`, `creationDate` on a care-team goal; `text` on a patient
// goal), which is Epic's own client code rather than a guess. They are not a
// capture, and `docs/processor-layer-todo.md` still lists both as shapes to
// capture — the processors pass elements through whole for that reason.
//
// `goalType` and `complianceType` are the enums the same bundle declares:
// 1 Diet, 2 Exercise, 3 Weight, 4 BloodPressure, 5 ResultComponent,
// 6 PatientStated, 7 Contingency, 8 General; complianceType 1 is numeric.
export const careTeamGoals = {
  careTeamGoals: [
    {
      goalId: 'IGO-1001',
      title: 'Lose 50 lbs',
      goalType: 3,
      complianceType: 1,
      createdByUser: 'Julius Hibbert, MD',
      creationDate: '01/10/2026',
      readings: [
        { value: '260', numericValue: 260, instantTakenIso: '2026-01-10T09:00:00Z', pattern: 'lt', target1: '210' },
        { value: '252', numericValue: 252, instantTakenIso: '2026-03-14T09:00:00Z', pattern: 'lt', target1: '210' },
      ],
    },
    {
      goalId: 'IGO-1002',
      title: 'Lower cholesterol',
      goalType: 5,
      complianceType: 1,
      createdByUser: 'Julius Hibbert, MD',
      creationDate: '01/10/2026',
      readings: [
        { value: '280', numericValue: 280, instantTakenIso: '2026-01-10T09:00:00Z', pattern: 'lt', target1: '200' },
      ],
    },
  ],
};

// One real goal, and then the empty editable slot MyChart appends for every
// patient — three of the four captured accounts returned that slot and nothing
// else. It is the fake's job to serve it: a scraper that counts it as a goal
// gives every patient in the product one nameless goal, and that regression
// has to fail here rather than in production.
export const patientGoals = {
  patientGoals: [
    {
      goalId: 'PGO-2001',
      text: 'Eat one vegetable per week',
      goalType: 6,
      complianceType: 0,
      readings: [],
      lastUpdatedDate: '01/15/2026',
      creationDate: '01/15/2026',
      isSharingNotesEnabled: false,
    },
    {
      goalId: '',
      text: '',
      goalType: 0,
      complianceType: 0,
      readings: [],
      lastUpdatedDate: '',
      creationDate: '',
      isSharingNotesEnabled: false,
    },
  ],
};

// ─── Referrals ──────────────────────────────────────────────────────
export const referrals = {
  referralList: [
    {
      internalId: 'REF-001',
      externalId: 'REF-EXT-001',
      status: 'Approved',
      statusString: 'Approved',
      creationDate: '01/10/2026',
      start: '01/10/2026',
      end: '04/10/2026',
      referredByProviderName: 'Julius Hibbert, MD',
      referredToProviderName: 'Nick Riviera, MD',
      referredToFacility: 'Springfield Cardiology Associates',
    },
  ],
};

// ─── Preventive Care ────────────────────────────────────────────────
// The `HealthAdvisories/GetTopics` envelope (`realShapes.healthAdvisoriesGetTopics`).
// The activity page itself is a client-rendered shell on the captured instance,
// so this — not any markup — is where the advisories live.
//
// Three topics covering the three `StatusCode` values a chart with history
// shows: overdue with a due date and one prior completion, not-due with a
// future due date, and satisfied. `DueDateOverride` is 'Due' on the overdue
// one, as the capture has it for a topic whose due date is in the past.
export const preventiveCare = {
  HealthAdvisoryViewModelList: [
    {
      TopicId: '32',
      CareGapType: '10',
      Name: 'Colonoscopy',
      StatusCode: '100_OVERDUE',
      Status: 'Overdue',
      DueDateISO: '2024-01-01',
      FormattedDueDate: 'January 1, 2024',
      DueDateOverride: 'Due',
      LastDoneDateISO: '2014-01-01',
      FormattedLastDoneDate: 'January 1, 2014',
      LastCompletedDateISO: '2014-01-01',
      FormattedLastCompletedDate: 'January 1, 2014',
      FormattedDoneDates: ['January 1, 2014'],
      ActionDateISO: '2024-01-01',
      IsActionable: true,
      CanRequestAppointment: true,
      ContentLinkURL: 'https://healthwise.example.org/colonoscopy',
      ContentLinkTarget: '_blank',
    },
    {
      TopicId: '9',
      CareGapType: '22',
      Name: 'Influenza Vaccine',
      StatusCode: '500_NOTDUE',
      Status: 'Not due',
      DueDateISO: '2026-10-01',
      FormattedDueDate: 'October 1, 2026',
      LastDoneDateISO: '2025-10-05',
      FormattedLastDoneDate: 'October 5, 2025',
      LastCompletedDateISO: '2025-10-05',
      FormattedLastCompletedDate: 'October 5, 2025',
      FormattedDoneDates: ['October 5, 2025'],
      ContentLinkURL: 'https://healthwise.example.org/influenza-vaccine',
      ContentLinkTarget: '_blank',
    },
    {
      TopicId: '25',
      CareGapType: '31',
      Name: 'Lipid Panel',
      StatusCode: '700_SATISFIED',
      Status: 'Completed',
      LastDoneDateISO: '2026-01-10',
      FormattedLastDoneDate: 'January 10, 2026',
      LastCompletedDateISO: '2026-01-10',
      FormattedLastCompletedDate: 'January 10, 2026',
      FormattedDoneDates: ['January 10, 2026', 'January 12, 2024'],
      ContentLinkURL: 'https://healthwise.example.org/lipid-panel',
      ContentLinkTarget: '_blank',
    },
  ],
  HealthAdvisorySettings: {
    HasApptDetailsSecurity: true,
    HasUpcomingApptSecurity: true,
  },
};

// ─── Documents ──────────────────────────────────────────────────────
// The Document Center's "other documents" list, shaped to
// `realShapes.loadOtherDocuments`. `dateRaw` is an Epic day number and `date`
// is its M/D/YYYY rendering; on the captured account the two agreed on all 42
// documents, so `fakeDocument` derives one from the other rather than letting
// a hand-typed pair drift apart.
//
// MyChart answers this endpoint 25 documents at a time, so a fixture with
// fewer never exercises the paging — and a scraper that read only the first
// page would pass against the fake while dropping the rest of a patient's
// documents in production. Four seeded documents carry the states worth
// asserting on (unread, e-signed, a description, a non-PDF extension) and the
// filler takes the list to 27: one past a page, and no more.
const EPIC_EPOCH_UTC = Date.UTC(1840, 11, 31);

/**
 * `dcsID`, `docID` and `dat` are long opaque tokens on a real instance —
 * `WP-` and then base64 with `$`, `+` and `=` percent-escaped into `-24`,
 * `-2B` and `-3D`, measured at 85-94, 82-114 and 82-92 characters. Short
 * stand-ins are not a harmless simplification here: the markdown renderer
 * drops a list out of table form as soon as one cell exceeds 60 characters,
 * so tidy ids make the fake render a compact table no real account ever gets.
 */
function opaqueId(seed: string, length: number): string {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let h = 2166136261;
  let out = '';
  while (out.length < length) {
    h = Math.imul(h ^ (seed.charCodeAt(out.length % seed.length) + out.length), 16777619) >>> 0;
    out += alphabet[h % alphabet.length];
  }
  return `WP-24${out.slice(0, length - 12)}-2B${out.slice(4, 8)}-3D-3D`;
}

function fakeDocument(fields: {
  n: number;
  docType: string;
  docExt: string;
  blobCat: string;
  dateISO: string;
  docDesc?: string;
  isNew?: boolean;
  wasESigned?: boolean;
}) {
  const at = new Date(`${fields.dateISO}T00:00:00Z`);
  return {
    blobCat: fields.blobCat,
    dcsID: opaqueId(`dcs${fields.n}`, 88),
    docID: opaqueId(`doc${fields.n}`, 104),
    date: `${at.getUTCMonth() + 1}/${at.getUTCDate()}/${at.getUTCFullYear()}`,
    dateRaw: String(Math.round((at.valueOf() - EPIC_EPOCH_UTC) / 86_400_000)),
    dat: opaqueId(`dat${fields.n}`, 86),
    docExt: fields.docExt,
    docDesc: fields.docDesc ?? '',
    docType: fields.docType,
    pendingApprovalStatus: 0,
    rejectionReasonFreetext: '',
    wasESigned: fields.wasESigned ?? false,
    downloadOnly: false,
    new: fields.isNew ?? false,
    isExpired: false,
    pendingRequiredSignatures: false,
    onlyAllowedPreview: false,
  };
}

export const documents = {
  documents: [
    fakeDocument({ n: 1, docType: 'After Visit Summary', docExt: 'PDF', blobCat: '20', dateISO: '2026-01-10', isNew: true }),
    fakeDocument({ n: 2, docType: 'Consent - Procedure', docExt: 'HTML', blobCat: '3', dateISO: '2025-11-04', wasESigned: true }),
    fakeDocument({ n: 3, docType: 'Insurance Card', docExt: 'JPG', blobCat: '185', dateISO: '2025-09-18', docDesc: 'Front and back' }),
    fakeDocument({ n: 4, docType: 'Outside Records', docExt: 'TIF', blobCat: '20', dateISO: '2025-06-02' }),
    // One visit summary a month, older than every seeded document.
    ...Array.from({ length: 23 }, (_, i) =>
      fakeDocument({
        n: 5 + i,
        docType: 'Visit Summary',
        docExt: 'PDF',
        blobCat: '20',
        dateISO: new Date(Date.UTC(2025, 4 - i, 15)).toISOString().slice(0, 10),
      })),
  ],
};

/**
 * The bytes behind a Document Center document, keyed by `dcsID`. Not every
 * document has an entry: on the captured account 1 of 42 answered
 * `GetDocumentDetails` with `downloadUrl` and `token` both empty — MyChart
 * offering it for viewing in the portal and serving no file — and its
 * `previewUrl` then streamed 200 with an empty body. `documents[4]` is that
 * document, so the refusal has something to be measured against.
 *
 * `displayName` is MyChart's own name for the file and is what the download's
 * `Content-Disposition` carries; it is not the `docType` the list shows.
 */
export const documentFiles: Record<string, { mimeType: string; displayName: string; base64: string }> = {
  [documents.documents[0]!.dcsID]: { mimeType: 'application/pdf', displayName: 'After Visit Summary', base64: 'JVBERi0xLjQKMSAwIG9iago8PCAvVHlwZSAvQ2F0YWxvZyAvUGFnZXMgMiAwIFIgPj4KZW5kb2JqCjIgMCBvYmoKPDwgL1R5cGUgL1BhZ2VzIC9LaWRzIFszIDAgUl0gL0NvdW50IDEgPj4KZW5kb2JqCjMgMCBvYmoKPDwgL1R5cGUgL1BhZ2UgL1BhcmVudCAyIDAgUiAvTWVkaWFCb3ggWzAgMCAyMDAgMTAwXSAvQ29udGVudHMgNCAwIFIgL1Jlc291cmNlcyA8PCAvRm9udCA8PCAvRjEgNSAwIFIgPj4gPj4gPj4KZW5kb2JqCjQgMCBvYmoKPDwgL0xlbmd0aCA0NyA+PgpzdHJlYW0KQlQgL0YxIDE0IFRmIDIwIDUwIFRkIChQcm9vZiBvZiBjb3ZlcmFnZSkgVGogRVQKZW5kc3RyZWFtCmVuZG9iago1IDAgb2JqCjw8IC9UeXBlIC9Gb250IC9TdWJ0eXBlIC9UeXBlMSAvQmFzZUZvbnQgL0hlbHZldGljYSA+PgplbmRvYmoKeHJlZgowIDYKMDAwMDAwMDAwMCA2NTUzNSBmIAowMDAwMDAwMDA5IDAwMDAwIG4gCjAwMDAwMDAwNTggMDAwMDAgbiAKMDAwMDAwMDExNSAwMDAwMCBuIAowMDAwMDAwMjQxIDAwMDAwIG4gCjAwMDAwMDAzMzggMDAwMDAgbiAKdHJhaWxlcgo8PCAvU2l6ZSA2IC9Sb290IDEgMCBSID4+CnN0YXJ0eHJlZgo0MDgKJSVFT0YK' },
  // An e-signed document really is served as HTML — 8 of 42 on the capture —
  // so the download path must not mistake it for a login page.
  [documents.documents[1]!.dcsID]: { mimeType: 'text/html', displayName: 'Consent - Procedure', base64: 'PG1haW4+PGgxPkNvbnNlbnQgLSBQcm9jZWR1cmU8L2gxPjxwPlNpZ25lZCBlbGVjdHJvbmljYWxseS48L3A+PC9tYWluPg==' },
  [documents.documents[2]!.dcsID]: { mimeType: 'image/jpeg', displayName: 'Insurance Card Front', base64: '/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////////////////////////wAARCAABAAEDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD+/iiiigD/2Q==' },
  [documents.documents[3]!.dcsID]: { mimeType: 'image/tiff', displayName: 'Outside Records 2025', base64: 'SUkqAAgAAAABAAAAAAAAAAA=' },
};

// ─── Questionnaires ─────────────────────────────────────────────────
// Shaped to the captured `/api/questionnaire/GetQuestionnaireList` response
// (`realShapes.getQuestionnaireList`): one assigned questionnaire with a due
// date, one optional one. The numeric enums (`status`, `type`, `contextType`)
// stay at the skeleton's neutral 0 — no capture shows what their values mean,
// and a wrong enum conforms exactly as well as a right one.
export const questionnaires = {
  assignedQuestionnaires: [
    {
      dueDateISO: '2026-04-15',
      apptDateISO: '2026-04-22',
      questionnaire: {
        id: 'QNR-1041',
        rootName: 'Annual Health Risk Assessment',
        name: 'Annual Health Risk Assessment',
        preText: 'Please finish this before your visit with Dr. Hibbert.',
      },
    },
  ],
  optionalQuestionnaires: [
    {
      description: 'Tell us how you have been feeling over the past two weeks.',
      questionnaire: {
        id: 'QNR-2088',
        rootName: 'Mood and Wellbeing Check-In',
        name: 'Mood and Wellbeing Check-In',
      },
    },
  ],
  questionnaireContextLists: [],
  completedQuestionnaires: [],
};

// ─── Care Journeys ──────────────────────────────────────────────────
export const careJourneys = {
  careJourneys: [
    { id: 'CJ-001', name: 'Weight Management Program', description: 'Comprehensive program including dietary counseling, exercise plan, and regular check-ins', status: 'Active', providerName: 'Julius Hibbert, MD' },
  ],
};

// ─── Activity Feed ──────────────────────────────────────────────────
// Real FetchItemFeed responses group items per patient tab under
// `singleItemFeedViewModels` (one entry per record the account can see), each
// carrying `feedItems` whose text lives in `displayText` and whose links live
// in `primaryAction.uri`. The flat `{items: [...]}` the fake used to return
// exists on no captured instance.
function feedItem(identifier: string, displayText: string, type: string, priorityInstant: number, uri: string) {
  const action = { uriId: '', uri, uriType: 0, uriDisplayText: '', uriAccessibleText: '', uriIconKey: '', isHidden: false };
  return {
    phone: '', smsActive: false, allTextEnabled: false, email: '', allEmailEnabled: false, canEditInfo: false,
    displayText, type, defaultType: type, groupCount: 0, priority: 0, priorityInstant,
    iconKey: '', subiconKey: '', shouldShowWatermark: false,
    primaryAction: action,
    secondaryAction: { ...action, uri: '' },
    tertiaryAction: { uriId: '', uriType: 0, uriDisplayText: '', uriAccessibleText: '', uriIconKey: '', isHidden: false },
    defaultAction: action,
    identifier, topicId: 0, isH2GEnabled: false,
  };
}
export const activityFeed = {
  singleItemFeedViewModels: [
    {
      eptId: 'EPT-HOMER',
      displayName: 'Homer',
      photoUrl: '',
      tabColor: 0,
      zeroStateIconKey: '',
      isSelected: true,
      feedItems: [
        feedItem('FEED-001', 'New Lab Results Available', 'TestResult', Date.parse('2026-01-10T10:30:00Z'), '/app/test-results'),
        feedItem('FEED-002', 'Annual Physical with Dr. Hibbert on April 15, 2026 at 9:00 AM', 'Appointment', Date.parse('2026-04-08T09:00:00Z'), '/Visits'),
        feedItem('FEED-003', 'New Message from Dr. Hibbert', 'Message', Date.parse('2026-01-11T08:00:00Z'), '/app/communication-center'),
      ],
    },
  ],
};

// ─── Education Materials ────────────────────────────────────────────
// Real GetPatEducationTitles responses are a bare ARRAY of titles — there is
// no `educationTitles` wrapper on any captured instance — and the title text
// lives in `displayName`.
export const educationMaterials = [
  { elementId: 'EDU-001', displayName: 'Heart Health: What You Need to Know', assignedDate: '01/10/2026', eduKey: 'EDU-KEY-001', numTopics: 3, numPoints: 12, isAdmitted: false, encounterContext: 0, wasAssignedThisVisit: false, canUserTrackUnderstanding: true, numPagesReviewed: 0, numPagesUnderstood: 0, numPagesQuestions: 0, thumbnailImage: '', thumbnailImageBlobToken: '', thumbnailIcon: 0, tvSupported: false, removeThumbnails: false },
  { elementId: 'EDU-002', displayName: 'Managing Your Cholesterol', assignedDate: '01/10/2026', eduKey: 'EDU-KEY-002', numTopics: 2, numPoints: 8, isAdmitted: false, encounterContext: 0, wasAssignedThisVisit: false, canUserTrackUnderstanding: true, numPagesReviewed: 0, numPagesUnderstood: 0, numPagesQuestions: 0, thumbnailImage: '', thumbnailImageBlobToken: '', thumbnailIcon: 0, tvSupported: false, removeThumbnails: false },
];

// ─── EHI Export ─────────────────────────────────────────────────────
// Real envelope is `ehieTemplates` (with the EHIE availability flags), not the
// `templates` key the fake used to invent.
export const ehiExport = {
  isNoBuildEhie: false,
  existingEHIE: false,
  ehieTemplates: [
    { description: 'Complete export of all health information', hideAdditionalComments: false, name: 'Full Health Record', id: 'EHI-001' },
  ],
};

// ─── Requested Records ───────────────────────────────
// `/api/requested-records/GetReleaseRecords`. **Modelled from Epic's shipped
// client, not from a capture** — no capture archive holds a response for this
// endpoint, so the field set here is what
// `epic.px.client.requested-records.js` destructures off the payload, read on
// 171 real instances. See `scrapers/myChart/chart/requestedRecords/README.md`.
//
// One released EHI export, encrypted and downloadable, and one expired VDT
// package. `pendingReleases` starts empty so a submitted export has somewhere
// to land.
export const requestedRecords = {
  pendingReleases: [] as Array<Record<string, unknown>>,
  currentReleases: [
    {
      releaseId: 'REL-EHI-001',
      documentId: 'DOC-EHI-001',
      packageName: 'EHI Export.zip',
      title: null,
      description: 'Complete export of all health information',
      type: 'EHI',
      status: '2',
      requestDate: '01/14/2026',
      requester: 'Homer Simpson',
      recipient: '',
      expireDateAndTime: '02/13/2026 11:59 PM',
      isEncrypted: true,
      password: 'KX7F2QJ9',
      // Real MyChart reports null here even on a package that downloads; the
      // documentId above is what says there is a file.
      isDownloadable: null,
    },
  ],
  pastReleases: [
    {
      releaseId: 'REL-VDT-001',
      documentId: 'DOC-VDT-001',
      packageName: 'Visit Records.zip',
      title: '',
      description: 'Download my record',
      type: 'VDT',
      status: '4',
      requestDate: '09/02/2025',
      requester: 'Homer Simpson',
      recipient: '',
      expireDateAndTime: '10/02/2025 11:59 PM',
      isEncrypted: false,
      password: '',
      isDownloadable: false,
    },
  ],
  isNotify: false,
  hideDownloadWarning: false,
};

// The bytes behind a downloadable release, keyed by `releaseId`. Read directly
// rather than through the per-record dataset, like `documentFiles`.
export const releasePackages: Record<string, { mimeType: string; fileName: string; base64: string }> = {
  'REL-EHI-001': { mimeType: 'application/zip', fileName: 'EHI Export.zip', base64: 'UEsDBBQAAAAAAAAAAAB4Bvb0JgAAACYAAAAVAAAAZWhpLWV4cG9ydC9yZWFkbWUudHh0RWxlY3Ryb25pYyBIZWFsdGggSW5mb3JtYXRpb24gZXhwb3J0LgpQSwECFAAUAAAAAAAAAAAAeAb29CYAAAAmAAAAFQAAAAAAAAAAAAAAAAAAAAAAZWhpLWV4cG9ydC9yZWFkbWUudHh0UEsFBgAAAAABAAEAQwAAAFkAAAAAAA==' },
};

// ─── Upcoming Orders ────────────────────────────────────────────────
// Real GetUpcomingOrders responses are keyed MAPS (orderList, orderGroupList,
// providerList) plus a settings object — never a bare `orders` array. Every
// captured account had the maps empty, so the order VALUE shape here is
// modelled, not verified; the envelope is.
export const upcomingOrders = {
  orderGroupList: {},
  orderList: {
    'ORD-001': { orderName: 'Lipid Panel', orderType: 'Lab', status: 'Ordered', orderedDate: '01/10/2026', orderedByProvider: 'Julius Hibbert, MD', facilityName: 'Springfield General Hospital' },
    'ORD-002': { orderName: 'HbA1c', orderType: 'Lab', status: 'Ordered', orderedDate: '01/10/2026', orderedByProvider: 'Julius Hibbert, MD', facilityName: 'Springfield General Hospital' },
  },
  providerList: {
    'PROV-HIBBERT': { name: 'Julius Hibbert, MD', providerId: 'PROV-HIBBERT' },
  },
  upcomingOrdersSettings: { canHideOrUnhideReminders: false },
};

// ─── Linked Accounts ────────────────────────────────────────────────
export const linkedAccounts = {
  OrgList: {
    'ORG-SHELBYVILLE': {
      OrganizationName: 'Shelbyville Medical Center',
      LogoUrl: '',
      // An object on a real instance, not a string: a string here does not
      // conform, so the whole encounter was served as the template's empty
      // Patient/Physician/Department/Date/Time.
      LastEncounterDetail: {
        Patient: 'Homer Jay Simpson',
        Physician: 'Nick Riviera, MD',
        Department: 'Springfield General Hospital Radiology',
        Date: 'Sep 15, 2025',
        Time: '3:00 PM',
      },
    },
  },
};

// ─── Contact Information ────────────────────────────────────────────
// Only `SecureCommunicationInfo` used to be set here, so `get_profile` served
// an empty address and empty phone numbers with `Success: false` — for an
// address the instance holds and hands out on the pharmacy and emergency-contact
// records. `Success` is what says the call answered for this field, so a
// populated address with `Success: false` is the same lie in a different place.
export const contactInfo = {
  PermanentAddress: {
    Success: true,
    Street: HOMER_ADDRESS[0],
    City: HOMER_ADDRESS[1],
    State: { Title: 'North Takoma', Abbreviation: 'NT' },
    Zip: HOMER_ADDRESS[2],
    Country: { Title: 'United States of America' },
    FormattedValues: [HOMER_ADDRESS[0], `${HOMER_ADDRESS[1]}, NT ${HOMER_ADDRESS[2]}`],
  },
  HomePhone: '(555) 636-2700',
  WorkPhone: '(555) 511-7000',
  SecureCommunicationInfo: {
    EmailAddress: 'homer.simpson@springfieldnuclear.example.com',
  },
};

// ─── TOTP Setup ─────────────────────────────────────────────────────
export const totpInfo = {
  IsTotpEnabled: false,
};

// Shape of the TotpQrCode response. `encodedSecretKey` is a placeholder — the
// route replaces it with a freshly minted secret per call, the way a real
// instance does, and remembers it so VerifyCode can check the submitted code
// against it.
export const totpQrCode = {
  encodedSecretKey: 'JBSWY3DPEHPK3PXP', // standard base32 test secret
};

// ─── Message Compose ────────────────────────────────────────────────
export const subtopics = {
  topicList: [
    { displayName: 'Medical Question', value: 'TOPIC-001' },
    { displayName: 'Medication Refill', value: 'TOPIC-002' },
    { displayName: 'Appointment Request', value: 'TOPIC-003' },
    { displayName: 'Billing Question', value: 'TOPIC-004' },
  ],
};

// recipientType: 1 = individual provider, 6 = department/pool (billing, customer service, etc.)
export const messageRecipients = [
  {
    recipientType: 1,
    displayName: 'Julius Hibbert, MD',
    specialty: 'Internal Medicine',
    userId: 'PROV-HIBBERT',
    departmentId: 'DEP-001',
    poolId: 'POOL-001',
    providerId: 'PROV-HIBBERT',
    organizationId: '',
  },
  {
    recipientType: 1,
    displayName: 'Nick Riviera, MD',
    specialty: 'General Surgery',
    userId: 'PROV-NICK',
    departmentId: 'DEP-002',
    poolId: 'POOL-002',
    providerId: 'PROV-NICK',
    organizationId: '',
  },
  {
    recipientType: 6,
    displayName: 'Billing Department',
    specialty: 'Billing',
    userId: 'POOL-BILLING',
    departmentId: 'DEP-BILLING',
    poolId: 'POOL-BILLING',
    providerId: '',
    organizationId: '',
  },
  {
    recipientType: 6,
    displayName: 'Customer Service',
    specialty: 'Customer Service',
    userId: 'POOL-CS',
    departmentId: 'DEP-CS',
    poolId: 'POOL-CS',
    providerId: '',
    organizationId: '',
  },
];

export const messageViewers = {
  viewers: [
    { wprId: 'WPR-HOMER', isSelf: true },
  ],
};

// ─── Imaging / eUnity ──────────────────────────────────────────────

// DICOM UIDs for Homer's skull X-ray study (crayons stuck in brain!)
export const imaging = {
  studyUID: '1.2.840.114350.2.362.2.742742.2.1234567890.1',
  accessionNumber: 'E12345742',
  serviceInstance: 'SPRINGFIELDstudystrategy',
  patientId: '742$$$SPRINGFIELD',
  series: [
    {
      seriesUID: '1.3.51.0.7.748833181.4805.29255.36386.22408.54239.53943',
      instanceUID: '1.3.51.0.7.1272019023.37494.53573.32951.58539.52999.27202',
      seriesDescription: 'SKULL AP',
      cloPrefix: 'skull_ap',
    },
    {
      seriesUID: '1.3.51.0.7.3271007396.35359.25929.40621.44249.10393.55955',
      instanceUID: '1.3.51.0.7.1476580709.39260.10317.37364.41212.20646.62903',
      seriesDescription: 'SKULL LATERAL',
      cloPrefix: 'skull_lateral',
    },
  ],
};

// Imaging lab results — returned when groupType=2 or when querying imaging results
export const imagingLabResultsList = {
  areResultsFullyLoaded: true,
  isGroupingFullyLoaded: true,
  groupBy: 'ORDER',
  newResultGroups: [
    {
      key: 'GRP-XRAY',
      contactType: '',
      resultList: ['RES-XRAY'],
      isInpatient: false,
      isEDVisit: false,
      isCurrentAdmission: false,
      visitProviderID: 'PROV-HIBBERT',
      organizationID: 'ORG-SPRINGFIELD',
      sortDate: '2025-08-05T10:00:00',
      formattedDate: 'Aug 5, 2025',
      isLargeGroup: false,
    },
    {
      key: 'GRP-CT',
      contactType: '',
      resultList: ['RES-CT'],
      isInpatient: false,
      isEDVisit: false,
      isCurrentAdmission: false,
      visitProviderID: 'PROV-HIBBERT',
      organizationID: 'ORG-SPRINGFIELD',
      sortDate: '2025-09-15T14:30:00',
      formattedDate: 'Sep 15, 2025',
      isLargeGroup: false,
    },
  ],
  organizationLoadMoreInfo: {},
  // Real lists carry a newResults entry for every result the groups reference;
  // the empty map here previously existed on no captured instance.
  newResults: {
    'RES-XRAY^': {
      name: 'XR Skull 2 Views',
      key: 'RES-XRAY',
      showName: false,
      showDetails: true,
      orderMetadata: {
        orderProviderName: 'Julius Hibbert, MD',
        authorizingProviderName: 'Julius Hibbert, MD',
        authorizingProviderID: 'PROV-HIBBERT',
        prioritizedInstantISO: '2025-08-05T11:00:00',
        prioritizedInstantDisplay: 'Aug 5, 2025 11:00 AM',
        resultType: 'IMAGING',
        read: 'Read',
      },
      resultComponents: [],
      shouldHideHistoricalData: false,
      scans: [],
      shareEverywhereLogin: false,
      showProviderNotReviewed: false,
      providerComments: [],
      tooManyVariants: false,
      hasComment: false,
      hasAllDetails: false,
      // Both imaging impressions describe foreign bodies in the cranial vault
      // and recommend follow-up. A present-and-false flag is worse than an
      // absent one: a triage layer filtering on isAbnormal drops the study.
      isAbnormal: true,
    },
    'RES-CT^': {
      name: 'CT Head without Contrast',
      key: 'RES-CT',
      showName: false,
      showDetails: true,
      orderMetadata: {
        orderProviderName: 'Julius Hibbert, MD',
        authorizingProviderName: 'Julius Hibbert, MD',
        authorizingProviderID: 'PROV-HIBBERT',
        prioritizedInstantISO: '2025-09-15T15:00:00',
        prioritizedInstantDisplay: 'Sep 15, 2025 3:00 PM',
        resultType: 'IMAGING',
        read: 'Read',
      },
      resultComponents: [],
      shouldHideHistoricalData: false,
      scans: [],
      shareEverywhereLogin: false,
      showProviderNotReviewed: false,
      providerComments: [],
      tooManyVariants: false,
      hasComment: false,
      hasAllDetails: false,
      isAbnormal: true,
    },
  },
  newProviderPhotoInfo: {},
};

export const imagingLabResultDetails = {
  orderName: 'XR Skull 2 Views',
  key: 'RES-XRAY',
  results: [
    {
      name: 'XR Skull 2 Views',
      key: 'RES-XRAY',
      showName: false,
      showDetails: true,
      orderMetadata: {
        orderProviderName: 'Julius Hibbert, MD',
        readingProviderName: 'Julius Hibbert, MD',
        resultTimestampDisplay: 'Aug 5, 2025 11:00 AM',
        prioritizedInstantISO: '2025-08-05T11:00:00',
        prioritizedInstantDisplay: 'Aug 5, 2025 11:00 AM',
        latestUpdateInstantISO: '2025-08-05T11:00:00',
        collectionTimestampsDisplay: 'Aug 5, 2025 10:00 AM',
        specimensDisplay: '',
        resultStatus: 'Final',
        resultingLab: {
          name: 'Springfield General Hospital Radiology',
          address: ['123 Main Street', 'Springfield, NT 49007'],
          phoneNumber: '(555) 636-3000',
          labDirector: 'Julius Hibbert, MD',
          cliaNumber: '',
        },
        resultType: 'IMAGING',
        read: 'Read',
      },
      resultComponents: [],
      studyResult: {
        narrative: {
          isRTF: false,
          hasContent: true,
          contentAsString: 'FINDINGS: Calvarium is intact. Multiple radiopaque foreign bodies identified within the cranial vault consistent with crayon-shaped objects (at least 5). No acute fracture. No intracranial hemorrhage. Sella turcica is normal.',
          contentAsHtml: '<p>FINDINGS: Calvarium is intact. Multiple radiopaque foreign bodies identified within the cranial vault consistent with crayon-shaped objects (at least 5). No acute fracture. No intracranial hemorrhage. Sella turcica is normal.</p>',
          signingInstantTimestamp: '2025-08-05T11:00:00Z',
        },
        impression: {
          isRTF: false,
          hasContent: true,
          contentAsString: 'IMPRESSION: Multiple crayon-shaped foreign bodies within the cranial vault. Clinical correlation recommended. Consider neurosurgical consultation for foreign body removal. Patient states he has had crayons in his brain since childhood.',
          contentAsHtml: '<p>IMPRESSION: Multiple crayon-shaped foreign bodies within the cranial vault. Clinical correlation recommended. Consider neurosurgical consultation for foreign body removal. Patient states he has had crayons in his brain since childhood.</p>',
          signingInstantTimestamp: '2025-08-05T11:00:00Z',
        },
        combinedRTFNarrativeImpression: { isRTF: false, hasContent: false, contentAsString: '', contentAsHtml: '', signingInstantTimestamp: '' },
        addenda: [],
        transcriptions: [],
        ecgDiagnosis: [],
        hasStudyContent: true,
      },
      shouldHideHistoricalData: false,
      resultNote: { isRTF: false, hasContent: false, contentAsString: '', contentAsHtml: '', signingInstantTimestamp: '' },
      reportDetails: {
        isDownloadablePDFReport: false,
        reportID: 'RPT-IMAGING-001',
        openRemotely: false,
        reportContext: '',
        reportVars: { ordId: 'ORD-XRAY-001', ordDat: 'ORD-XRAY-001-DAT' },
      },
      scans: [],
      imageStudies: [
        {
          studyId: imaging.studyUID,
          studyDescription: 'XR Skull 2 Views',
          studyDate: '2025-08-05',
          modality: 'CR',
          viewerUrl: '',
          numberOfImages: 2,
        },
      ],
      indicators: [],
      geneticProfileLink: '',
      shareEverywhereLogin: false,
      showProviderNotReviewed: false,
      providerComments: [],
      resultLetter: { isRTF: false, hasContent: false, contentAsString: '', contentAsHtml: '', signingInstantTimestamp: '' },
      warningType: '',
      warningMessage: '',
      variants: [],
      tooManyVariants: false,
      hasComment: false,
      hasAllDetails: true,
      isAbnormal: false,
    },
  ],
  orderLimitReached: false,
  ordersDeduplicated: false,
  hideEncInfo: false,
};

// ─── Passkey Management ─────────────────────────────────────────────
export const passkeyCreationOptions = {
  rp: { id: '', name: 'Springfield General MyChart' },
  attestation: 'none' as const,
  authenticatorSelection: {
    requireResidentKey: true,
    residentKey: 'required',
    userVerification: 'preferred',
  },
  // Challenge is generated dynamically per request
  pubKeyCredParams: [
    { type: 'public-key', alg: -7 },
    { type: 'public-key', alg: -257 },
  ],
  timeout: 60000,
  user: {
    id: Buffer.from('homer-simpson-user-id').toString('base64'),
    name: 'homer',
    displayName: 'Homer Jay Simpson',
  },
};

// ─── Self-scheduling (Scheduling/GetSchedulingWorkflowData) ────────
// Who Homer can book online and for what, as the signed-in "Schedule an
// Appointment" page opens with it. Ids are the fake's own; a real instance
// sends opaque encrypted ones. Hibbert books for three reasons, so a caller
// has to say which; the follow-up's visit type sits behind a decision tree
// that, as on the instance captured, completes without asking anything.
const SCHEDULING_PAIR_ID = 'PROV-HIBBERT^DEP-SGH-PRIMARY';

function schedulingReason(id: string, categoryValue: string, title: string, visitTypeId: string) {
  return {
    Id: id,
    CategoryValue: categoryValue,
    Title: title,
    DisplayName: title,
    CanDirectSchedule: true,
    DefaultVisitTypeId: visitTypeId,
    AllowProviderSelect: true,
    ReasonForVisitFirst: true,
    DirectProviderDepartmentPairIDs: [SCHEDULING_PAIR_ID],
    RequestProviderDepartmentPairIDs: [],
    QuickScheduleProviderDepartmentPairIDs: [],
  };
}

function schedulingVisitType(id: string, displayName: string, telehealthMode: number, decisionTreeId: string) {
  return {
    ID: id,
    DisplayName: displayName,
    AllowProviderSelect: true,
    DefaultTelehealthMode: telehealthMode,
    AllowedTelehealthModes: [telehealthMode],
    TelehealthModeDisplayNames: { [String(telehealthMode)]: displayName },
    DecisionTreeId: decisionTreeId,
  };
}

export const schedulingWorkflowData = {
  WorkflowSettings: {
    WorkflowType: 0,
    FromDaysOffset: 0,
    ToDaysOffset: 180,
    Csn: null,
    ShowInsuranceVerificationStep: true,
    RequireRescheduleReason: false,
    RescheduleReasons: [],
  },
  Providers: [
    {
      ID: 'PROV-HIBBERT',
      Name: 'Julius Hibbert, MD',
      NameLastFirst: 'Hibbert, Julius, MD',
      Specialties: [{ Title: 'Internal Medicine', Abbreviation: 'IM' }],
      IsPCP: true,
      IsStandardProvider: true,
      Credentials: 'MD',
    },
  ],
  Departments: [
    {
      ID: 'DEP-SGH-PRIMARY',
      Name: 'Springfield General Hospital',
      Address: SPRINGFIELD_GENERAL,
      PhoneNumber: '555-0100',
      TimeZone: { DisplayName: 'Eastern Time' },
      ToDaysOffset: 180,
    },
  ],
  ProviderDepartmentPairs: [{ ProviderId: 'PROV-HIBBERT', DepartmentId: 'DEP-SGH-PRIMARY', IsTeamMember: false }],
  ReasonsForVisit: [
    schedulingReason('RFV-FOLLOW-UP', '10', 'Follow-up visit', 'VT-FOLLOW-UP'),
    schedulingReason('RFV-VIDEO', '50', 'Video visit', 'VT-VIDEO'),
    schedulingReason('RFV-PHYSICAL', '2', 'Annual physical exam', 'VT-PHYSICAL'),
  ],
  VisitTypes: [
    schedulingVisitType('VT-FOLLOW-UP', 'Follow Up Appointment', 1, 'TREE-FOLLOW-UP'),
    schedulingVisitType('VT-VIDEO', 'Video Visit', 2, ''),
    schedulingVisitType('VT-PHYSICAL', 'Annual Physical', 1, ''),
  ],
  // Present and empty outside a reschedule, exactly as captured.
  OriginalAppointmentInfo: {
    BundleId: null,
    FromDte: null,
    ToDte: null,
    Dat: null,
    SingleReasonForVisitId: null,
    BundleReasonForVisitId: null,
    OriginalAppointments: null,
    IsForceSameDay: false,
  },
};

/**
 * An upcoming-visit row for an appointment booked through `Scheduling/*`,
 * built the same way as the fixture's own rows so every derived field agrees.
 */
export function scheduledVisitRow(v: {
  csn: string;
  primaryDate: string;
  visitTypeName: string;
  durationMinutes: number;
  arrivalTime: string;
  providerName: string;
  providerId: string;
  departmentId: string;
  departmentName: string;
}): Record<string, unknown> {
  return {
    ...UPCOMING_LATER_VISITS[0],
    ...visitTiming(v.primaryDate),
    Csn: v.csn,
    CsnForECheckIn: v.csn,
    Id: `VISIT-${v.csn}`,
    ...visitWho(v.providerName, v.providerId),
    ...visitWhere(v.departmentId, v.departmentName, SPRINGFIELD_GENERAL),
    VisitTypeName: v.visitTypeName,
    DurationInMinutes: v.durationMinutes,
    ArrivalTime: v.arrivalTime,
    CanReschedule: true,
    CanDirectlyCancel: true,
  };
}

// ─── CT Imaging (multi-slice) ──────────────────────────────────────
// Homer had a CT of his head to see how many crayons are in there.
// 3 series: Axial (5 slices), Bone Recon (3 slices), Scout (1 slice)
function generateInstanceUIDs(seriesBase: string, count: number): string[] {
  const uids: string[] = [];
  for (let i = 1; i <= count; i++) {
    uids.push(`${seriesBase}.${i}`);
  }
  return uids;
}

export const ctImaging = {
  studyUID: '1.2.840.114350.2.362.2.742742.2.9876543210.1',
  accessionNumber: 'CT98765742',
  serviceInstance: 'SPRINGFIELDstudystrategy',
  patientId: '742$$$SPRINGFIELD',
  series: [
    {
      // Real eUnity servers emit a "SeriesSelector" pseudo-series at the head
      // of a CT study's instance list — a viewer UI construct, not images.
      // Its seriesUID is derived from the studyUID (unlike real series, whose
      // UIDs come from the modality), and every CustomImageServlet request
      // for it answers HTTP 200 with a small `application/cloerror` payload.
      // Faked here so clients are forced to handle a study whose first
      // instances are junk: a download budget spent on attempts rather than
      // successes returns zero images on exactly this shape.
      seriesUID: '1.2.840.114350.2.362.2.742742.2.9876543210.1.9999',
      instanceUIDs: generateInstanceUIDs('1.2.840.114350.2.362.2.742742.2.9876543210.1.9999', 3),
      seriesDescription: 'SeriesSelector',
      cloError: true,
    },
    {
      seriesUID: '1.3.51.0.7.100000001.11111.22222.33333.44444.55555.66666',
      instanceUIDs: generateInstanceUIDs('1.3.51.0.7.100000001.11111.22222.33333.44444.55555.66666', 5),
      seriesDescription: 'AXIAL',
      cloPrefix: 'checkerboard_512x512',
      // Per-slice DICOM Image Position (Patient), in mm, one entry per
      // instance — each instance's CLOWRAPPER carries its own position, like
      // a real eUnity server. z runs DESCENDING against instance number
      // (superior-first acquisition), so instance order ≠ anatomical order
      // and a client that skips position sorting is observably wrong.
      slicePositions: [
        { x: -125, y: -125, z: 200 },
        { x: -125, y: -125, z: 160 },
        { x: -125, y: -125, z: 120 },
        { x: -125, y: -125, z: 80 },
        { x: -125, y: -125, z: 40 },
      ],
      // These wrappers additionally carry the constructs a flat scalar object
      // never reaches, each a distinct AMF3 decode path: a VOI LUT whose table
      // is a byte array, annotation overlays inside externalizable
      // ArrayCollection nodes, and ImagePhaseInfo -1 sentinels (negative
      // integers, which only a sign-extending reader gets right).
      richWrapperMetadata: true,
    },
    {
      seriesUID: '1.3.51.0.7.200000002.77777.88888.99999.11111.22222.33333',
      instanceUIDs: generateInstanceUIDs('1.3.51.0.7.200000002.77777.88888.99999.11111.22222.33333', 3),
      seriesDescription: 'BONE RECON',
      cloPrefix: 'gradient_h_512x512',
      // z ASCENDING with instance number — the common case, so both
      // directions are covered.
      slicePositions: [
        { x: -125, y: -125, z: 40 },
        { x: -125, y: -125, z: 80 },
        { x: -125, y: -125, z: 120 },
      ],
    },
    {
      seriesUID: '1.3.51.0.7.300000003.44444.55555.66666.77777.88888.99999',
      instanceUIDs: ['1.3.51.0.7.300000003.44444.55555.66666.77777.88888.99999.1'],
      seriesDescription: 'SCOUT',
      cloPrefix: 'diagonal_510x510',
    },
    {
      // An 8-bit image (bitsStored 8). A real eUnity serves these with one
      // byte plane per subband — no MSB blocks — and the overflow bits at
      // bit 8, a layout the decoder once rejected outright.
      seriesUID: '1.3.51.0.7.400000004.12121.23232.34343.45454.56565.67676',
      instanceUIDs: ['1.3.51.0.7.400000004.12121.23232.34343.45454.56565.67676.1'],
      seriesDescription: 'SCREEN SAVE',
      cloPrefix: 'checkerboard_8bit_512x512',
    },
  ],
};

export const ctLabResultDetails = {
  orderName: 'CT Head without Contrast',
  key: 'RES-CT',
  results: [
    {
      name: 'CT Head without Contrast',
      key: 'RES-CT',
      showName: false,
      showDetails: true,
      orderMetadata: {
        orderProviderName: 'Julius Hibbert, MD',
        readingProviderName: 'Julius Hibbert, MD',
        resultTimestampDisplay: 'Sep 15, 2025 3:00 PM',
        prioritizedInstantISO: '2025-09-15T15:00:00',
        prioritizedInstantDisplay: 'Sep 15, 2025 3:00 PM',
        latestUpdateInstantISO: '2025-09-15T15:00:00',
        collectionTimestampsDisplay: 'Sep 15, 2025 2:30 PM',
        specimensDisplay: '',
        resultStatus: 'Final',
        resultingLab: {
          name: 'Springfield General Hospital Radiology',
          address: ['123 Main Street', 'Springfield, NT 49007'],
          phoneNumber: '(555) 636-3000',
          labDirector: 'Julius Hibbert, MD',
          cliaNumber: '',
        },
        resultType: 'IMAGING',
        read: 'Read',
      },
      resultComponents: [],
      studyResult: {
        narrative: {
          isRTF: false,
          hasContent: true,
          contentAsString: 'FINDINGS: CT of the head without contrast. Multiple radiopaque foreign bodies identified within the cranial vault, consistent with crayon-shaped objects (at least 5 individual crayons). No acute intracranial hemorrhage. No midline shift. Ventricles are normal in size and configuration. Gray-white matter differentiation is preserved. No acute fracture identified.',
          contentAsHtml: '<p>FINDINGS: CT of the head without contrast. Multiple radiopaque foreign bodies identified within the cranial vault, consistent with crayon-shaped objects (at least 5 individual crayons). No acute intracranial hemorrhage. No midline shift. Ventricles are normal in size and configuration. Gray-white matter differentiation is preserved. No acute fracture identified.</p>',
          signingInstantTimestamp: '2025-09-15T15:00:00Z',
        },
        impression: {
          isRTF: false,
          hasContent: true,
          contentAsString: 'IMPRESSION: 1. Multiple crayon-shaped foreign bodies within the cranial vault, unchanged from prior X-ray. 2. No acute intracranial abnormality. 3. Recommend continued monitoring. Patient declines surgical removal stating "the crayons keep me creative."',
          contentAsHtml: '<p>IMPRESSION: 1. Multiple crayon-shaped foreign bodies within the cranial vault, unchanged from prior X-ray. 2. No acute intracranial abnormality. 3. Recommend continued monitoring. Patient declines surgical removal stating "the crayons keep me creative."</p>',
          signingInstantTimestamp: '2025-09-15T15:00:00Z',
        },
        combinedRTFNarrativeImpression: { isRTF: false, hasContent: false, contentAsString: '', contentAsHtml: '', signingInstantTimestamp: '' },
        addenda: [],
        transcriptions: [],
        ecgDiagnosis: [],
        hasStudyContent: true,
      },
      shouldHideHistoricalData: false,
      resultNote: { isRTF: false, hasContent: false, contentAsString: '', contentAsHtml: '', signingInstantTimestamp: '' },
      reportDetails: {
        isDownloadablePDFReport: false,
        reportID: 'RPT-IMAGING-001',
        openRemotely: false,
        reportContext: '',
        reportVars: { ordId: 'ORD-CT-001', ordDat: 'ORD-CT-001-DAT' },
      },
      // Mass General Brigham shape: the viewer link is a structured fdiLink on
      // the result — the report HTML carries no data-fdi-context at all. The
      // X-ray result below keeps the data-fdi-context shape, so both viewer
      // discovery paths stay covered.
      fdiLink: { redirectUrl: '/Extensibility/Redirection/FdiRedirection?fdi=FDI-CT-001&ord=ORD-CT-001' },
      scans: [],
      imageStudies: [
        {
          studyId: ctImaging.studyUID,
          studyDescription: 'CT Head without Contrast',
          studyDate: '2025-09-15',
          modality: 'CT',
          viewerUrl: '',
          numberOfImages: 9,
        },
      ],
      indicators: [],
      geneticProfileLink: '',
      shareEverywhereLogin: false,
      showProviderNotReviewed: false,
      providerComments: [],
      resultLetter: { isRTF: false, hasContent: false, contentAsString: '', contentAsHtml: '', signingInstantTimestamp: '' },
      warningType: '',
      warningMessage: '',
      variants: [],
      tooManyVariants: false,
      hasComment: false,
      hasAllDetails: true,
      isAbnormal: false,
    },
  ],
  orderLimitReached: false,
  ordersDeduplicated: false,
  hideEncInfo: false,
};

// No data-fdi-context here on purpose: the CT result advertises its viewer
// via the structured fdiLink above (the Mass General Brigham shape).
export const ctReportContent = {
  reportContent: `<div class="report-content"><h3>CT Head without Contrast</h3><p>FINDINGS: Multiple radiopaque foreign bodies within cranial vault consistent with crayons (at least 5).</p></div>`,
  reportCss: '',
};

// Report content HTML with data-fdi-context for image viewer access
export const imagingReportContent = {
  reportContent: `<div class="report-content"><h3>XR Skull 2 Views</h3><p>FINDINGS: Multiple radiopaque foreign bodies within cranial vault consistent with crayons.</p><div data-fdi-context='${JSON.stringify({ fdi: 'FDI-XRAY-001', ord: 'ORD-XRAY-001' })}'><a href="#">View Images</a></div></div>`,
  reportCss: '',
};

// `reportID` names a report template, so both imaging results above post the
// same one ('RPT-IMAGING-001'); only `assumedVariables.ordId` picks the report
// (scrapers/myChart/chart/labs/README.md, "reportID names a report template").
export const imagingReportsByOrder: Record<string, { reportContent: string; reportCss: string }> = {
  'ORD-XRAY-001': imagingReportContent,
  'ORD-CT-001': ctReportContent,
};

// ─── Clinical Notes (Shared Notes tab) ──────────────────────────────
//
// Each past visit can have multiple clinical notes (operative, anesthesia,
// progress, etc.). The scraper at scrapers/myChart/notes/notes.ts hits
// /api/visit-notes/GetVisitNotes with a CSN and gets back a list of notes,
// then fetches each note body via /api/report-content/LoadReportContent
// with reportMnemonic=OPEN_NOTES.

export const visitNotesByCsn: Record<string, {
  lrpID: string;
  depPhoneNumber: string;
  isAtLeastOneNoteSensitive: boolean;
  noteList: Array<{
    hnoID: string;
    hnoDAT: string;
    displayName: string;
    iso: string;
    isAddendum: boolean;
    isNoteSensitive: boolean;
    provider: { name: string; magicID: string };
  }>;
}> = {
  // ER Visit - Donut Incident (3 notes: triage, attending, discharge summary)
  'CSN-HOMER-003': {
    lrpID: 'LRP-HOMER-003',
    depPhoneNumber: '555-0123',
    isAtLeastOneNoteSensitive: false,
    noteList: [
      {
        hnoID: 'HNO-HOMER-003-A',
        hnoDAT: '67890',
        displayName: 'ED Triage Note',
        iso: '2025-11-20T14:15:00Z',
        isAddendum: false,
        isNoteSensitive: false,
        provider: { name: 'Nick Riviera, MD', magicID: 'PROV-NICK' },
      },
      {
        hnoID: 'HNO-HOMER-003-B',
        hnoDAT: '67891',
        displayName: 'ED Provider Note',
        iso: '2025-11-20T15:00:00Z',
        isAddendum: false,
        isNoteSensitive: false,
        provider: { name: 'Nick Riviera, MD', magicID: 'PROV-NICK' },
      },
      {
        hnoID: 'HNO-HOMER-003-C',
        hnoDAT: '67892',
        displayName: 'Discharge Summary',
        iso: '2025-11-20T18:30:00Z',
        isAddendum: false,
        isNoteSensitive: false,
        provider: { name: 'Nick Riviera, MD', magicID: 'PROV-NICK' },
      },
    ],
  },
  // Annual Physical (1 note)
  'CSN-HOMER-002': {
    lrpID: 'LRP-HOMER-002',
    depPhoneNumber: '555-0100',
    isAtLeastOneNoteSensitive: false,
    noteList: [
      {
        hnoID: 'HNO-HOMER-002-A',
        hnoDAT: '67800',
        displayName: 'Progress Note',
        iso: '2026-01-10T09:30:00Z',
        isAddendum: false,
        isNoteSensitive: false,
        provider: { name: 'Julius Hibbert, MD', magicID: 'PROV-HIBBERT' },
      },
    ],
  },
  // Radiation Screening (no notes - empty list to verify 'no notes' path)
  'CSN-HOMER-004': {
    lrpID: 'LRP-HOMER-004',
    depPhoneNumber: '555-0100',
    isAtLeastOneNoteSensitive: false,
    noteList: [],
  },
};

// Keyed on hnoID. Returned by /api/report-content/LoadReportContent with
// reportMnemonic=OPEN_NOTES.
export const noteContent: Record<string, { reportContent: string; reportCss: string }> = {
  'HNO-HOMER-003-A': {
    reportContent: '<div class="note-body"><h3>ED Triage Note</h3><p><strong>Patient:</strong> Homer J. Simpson</p><p><strong>Chief Complaint:</strong> Severe abdominal pain.</p><p><strong>Triage Vitals:</strong> BP 158/95, HR 110, Temp 98.4F, SpO2 99%.</p><p><strong>HPI:</strong> 69yo male presents with acute abdominal distress after reported ingestion of 48 donuts in a single sitting at Lard Lad Donuts. Pain onset 30 min prior to arrival.</p><p><strong>Triage:</strong> ESI Level 3.</p></div>',
    reportCss: '',
  },
  'HNO-HOMER-003-B': {
    reportContent: '<div class="note-body"><h3>ED Provider Note</h3><p><strong>Patient:</strong> Homer J. Simpson</p><p><strong>Provider:</strong> Nick Riviera, MD</p><p><strong>Assessment:</strong> Acute gastric distention secondary to massive caloric overload. No signs of perforation on imaging. No peritoneal signs.</p><p><strong>Plan:</strong> NPO. IV fluids. Antiemetic. Observation. Surgical consult not indicated at this time. If symptoms worsen, repeat imaging.</p></div>',
    reportCss: '',
  },
  'HNO-HOMER-003-C': {
    reportContent: '<div class="note-body"><h3>Discharge Summary</h3><p><strong>Patient:</strong> Homer J. Simpson</p><p><strong>Disposition:</strong> Discharged home in stable condition.</p><p><strong>Discharge Instructions:</strong> Clear liquid diet for 24 hours, advance as tolerated. Avoid donuts. Follow up with PCP within one week.</p><p><strong>Discharge Medications:</strong> Ondansetron 4mg PRN nausea.</p></div>',
    reportCss: '',
  },
  'HNO-HOMER-002-A': {
    reportContent: '<div class="note-body"><h3>Progress Note - Annual Physical</h3><p><strong>Patient:</strong> Homer J. Simpson, age 69</p><p><strong>Provider:</strong> Julius Hibbert, MD</p><p><strong>Subjective:</strong> Patient reports overall feeling well. No acute complaints. Continues to work at Springfield Nuclear Power Plant.</p><p><strong>Objective:</strong> BP 145/95, HR 88, BMI 35.3 (obese).</p><p><strong>Assessment:</strong> Obesity. Hypertension, not at goal. Hypercholesterolemia.</p><p><strong>Plan:</strong> Reinforce dietary counseling. Continue current medications. Return in 3 months for re-evaluation.</p></div>',
    reportCss: '',
  },
};

// Keyed on CSN. Returned by /api/report-content/LoadReportContent with
// reportMnemonic=AMB_AVS (After Visit Summary).
export const avsByCsn: Record<string, { reportContent: string; reportCss: string }> = {
  'CSN-HOMER-002': {
    reportContent: '<div class="avs-body"><h2>After Visit Summary</h2><p><strong>Patient:</strong> Homer J. Simpson</p><p><strong>Visit Date:</strong> January 10, 2026</p><p><strong>Provider:</strong> Julius Hibbert, MD</p><p><strong>Reason for Visit:</strong> Annual Physical</p><h3>What we discussed today</h3><ul><li>Weight management - referred to dietitian</li><li>Blood pressure not at goal - continue current medications</li><li>Lipid panel results - reviewed</li></ul><h3>Medications</h3><ul><li>Lisinopril 10mg daily</li><li>Atorvastatin 20mg daily</li></ul><h3>Next Steps</h3><p>Follow up in 3 months. Schedule lipid panel before next visit.</p></div>',
    reportCss: '',
  },
  'CSN-HOMER-003': {
    reportContent: '<div class="avs-body"><h2>After Visit Summary</h2><p><strong>Patient:</strong> Homer J. Simpson</p><p><strong>Visit Date:</strong> November 20, 2025</p><p><strong>Provider:</strong> Nick Riviera, MD</p><p><strong>Reason for Visit:</strong> ER - Acute abdominal distress</p><h3>Discharge Instructions</h3><ul><li>Clear liquid diet for 24 hours</li><li>Avoid donuts and other large-volume meals</li><li>Return to ER if pain worsens, vomiting blood, or fever develops</li></ul><h3>Medications Prescribed</h3><ul><li>Ondansetron 4mg PRN nausea (10 tablets)</li></ul><h3>Follow Up</h3><p>Schedule appointment with PCP (Dr. Hibbert) within one week.</p></div>',
    reportCss: '',
  },
  'CSN-HOMER-004': {
    reportContent: '<div class="avs-body"><h2>After Visit Summary</h2><p><strong>Patient:</strong> Homer J. Simpson</p><p><strong>Visit Date:</strong> August 5, 2025</p><p><strong>Provider:</strong> Julius Hibbert, MD</p><p><strong>Reason for Visit:</strong> Radiation Exposure Screening (occupational)</p><h3>Findings</h3><p>Routine screening for Springfield Nuclear Power Plant Sector 7G employee. No acute findings. CBC within normal limits.</p><h3>Follow Up</h3><p>Next annual screening due August 2026.</p></div>',
    reportCss: '',
  },
};

// ─── Account settings ───────────────────────────────────────────────
// Modelled on five captured instances (November 2026). Real
// `GetPreferences` normalises this tree into four maps keyed by opaque ids;
// the handler does that, so the fixture can stay a readable list. Channel
// `type` and `toggleStatus` use the bundle's own codes: type 1 Email, 3 Mail,
// 4 Phone, 6 Push, 100 Text; toggleStatus 0 Off, 1 On, 3 LockedOn.
//
// Homer has an email address and no mobile number on file and never agreed
// to text messages, so every Text toggle is off and his text-consent map is
// empty — the same story `GetContactInformation` and `GetConsentData` tell.
const EMAIL = '1', MAIL = '3', PUSH = '6', TEXT = '100';
const OFF = 0, ON = 1, LOCKED_ON = 3;

export type FakeNotificationConcept = {
  title: string;
  description: string;
  medias: Array<{ type: string; toggleStatus: number }>;
  requiredForPaperlessBilling?: boolean;
  additionalItemSection?: {
    sectionType: string;
    sectionDescription: string;
    options: Array<{ description: string; selected: boolean }>;
  };
};

export const notificationPreferences: {
  groupers: Array<{ title: string; description: string; otherPreferencesLinkPath?: string; otherPreferencesLinkText?: string; concepts: FakeNotificationConcept[] }>;
  smsFlagOn: boolean;
  userAcceptsSms: boolean;
  canApplyToAll: boolean;
  showContactInformation: boolean;
} = {
  groupers: [
    {
      title: 'Appointments',
      description: 'Reminders and updates about upcoming appointments',
      concepts: [
        {
          title: 'Status Updates',
          description: 'Receive a notification when an appointment changes.',
          medias: [{ type: EMAIL, toggleStatus: ON }, { type: TEXT, toggleStatus: OFF }, { type: PUSH, toggleStatus: ON }],
          additionalItemSection: {
            sectionType: 'Checkbox',
            sectionDescription: 'Receive reminders when your appointment has been: ',
            options: [
              { description: 'Scheduled', selected: true },
              { description: 'Changed', selected: true },
              { description: 'Canceled', selected: true },
              { description: 'Missed', selected: false },
            ],
          },
        },
        {
          title: 'Wait List Offer',
          description: 'Receive a notification when an earlier appointment opens up.',
          medias: [{ type: EMAIL, toggleStatus: ON }, { type: TEXT, toggleStatus: OFF }],
          additionalItemSection: {
            sectionType: 'Checkbox',
            sectionDescription: '',
            options: [{ description: 'Automatically sign up my appointments for earlier offers', selected: true }],
          },
        },
      ],
    },
    {
      title: 'Messages',
      description: 'New messages and letters',
      concepts: [
        { title: 'New Message', description: 'Receive a notification when you have a new message.', medias: [{ type: EMAIL, toggleStatus: ON }, { type: TEXT, toggleStatus: OFF }, { type: PUSH, toggleStatus: ON }] },
        { title: 'Letters', description: 'Receive a notification when a new letter is available.', medias: [{ type: EMAIL, toggleStatus: OFF }, { type: PUSH, toggleStatus: OFF }] },
      ],
    },
    {
      title: 'Health',
      description: 'Test results and prescriptions',
      concepts: [
        { title: 'Test Result', description: 'Receive a notification when a new test result is available.', medias: [{ type: EMAIL, toggleStatus: ON }, { type: TEXT, toggleStatus: OFF }, { type: PUSH, toggleStatus: ON }] },
        { title: 'Prescription', description: 'Receive a notification when a prescription is ready.', medias: [{ type: EMAIL, toggleStatus: OFF }, { type: TEXT, toggleStatus: OFF }] },
      ],
    },
    {
      title: 'Billing',
      description: 'Statements and payment reminders',
      concepts: [
        { title: 'Statement', description: 'Receive a notification when a new statement is available.', medias: [{ type: EMAIL, toggleStatus: ON }, { type: MAIL, toggleStatus: OFF }], requiredForPaperlessBilling: true },
      ],
    },
    {
      title: 'Account Management',
      description: 'Changes to your account',
      concepts: [
        { title: 'Password Changed', description: 'Receive a notification when your password is changed.', medias: [{ type: EMAIL, toggleStatus: LOCKED_ON }, { type: TEXT, toggleStatus: OFF }] },
      ],
    },
    {
      title: 'Care Companion',
      description: 'Tasks in your care plan',
      otherPreferencesLinkPath: '/app/care-companion/settings',
      otherPreferencesLinkText: 'Care Companion Settings',
      concepts: [
        { title: 'New Task', description: 'Receive a notification when a new task is assigned.', medias: [{ type: PUSH, toggleStatus: ON }] },
      ],
    },
  ],
  smsFlagOn: true,
  userAcceptsSms: false,
  canApplyToAll: false,
  showContactInformation: true,
};

export const notificationContactInformation = {
  email: 'homer.simpson@springfieldnuclear.example.com',
  mobilePhone: '',
  emailPending: false,
  mobilePending: false,
  showLinkToContactInfo: true,
  mediaTypesMissingContactMethod: [],
  proxyContextName: '',
  mobileIsVerified: false,
};

// Paperless status codes, from `epic.px.client.paperless-settings`:
// -1 NotEligible, 1 SignedUp, 2 Declined, 3 NoResponse, 4 Mixed.
export const paperlessSettings = {
  billingInfo: { isLTCEnabled: false, hasAnAuthUser: false, status: 1, allowSignup: true, showNoNotifsPopup: false, allowCancel: true },
  eobInfo: { status: -1, allowSignup: false, showNoNotifsPopup: false, allowCancel: false },
  invoiceInfo: { status: -1, allowSignup: false, showNoNotifsPopup: false, allowCancel: false },
  avsInfo: { status: 3, allowSignup: true, showNoNotifsPopup: false, allowCancel: false },
  showContactInfo: true,
  expandID: '',
};

// All five captured instances offered these two options and sent "" for the
// choice — the patient never picked, so the org's default applies.
export const resultsReleasePreferences = {
  options: [
    { value: '1', titleUtf8: 'Show me test results as soon as possible' },
    { value: '2', titleUtf8: 'Wait to show me test results' },
  ],
  chosenRRPreference: '',
};

// `twoFactorTOTPOn` is not here: the handler reads the session user's live
// TOTP state, so it agrees with `GetTwoFactorInfo` after a setup or opt-out.
export const securitySettings = {
  passwordLastUpdated: 'Jan 10, 2026',
  twoFactorEmailSmsOn: false,
  twoFactorRequired: false,
  rememberWebDevices: false,
  rememberWebDevicesAllowed: false,
  isUserOptedIntoPreviewFeatures: false,
  arePreviewFeaturesEnabled: true,
  nativeLoginAllowed: true,
  passwordChangeAvailable: true,
  commPrefAvailable: true,
  passkeyLoginAvailable: true,
  systemMethodsList: [1, 2, 3],
  allowEmailSmsToggle: true,
  allowTotpToggle: true,
  isMyChartCentral: false,
  isUserDoubleActivated: false,
  deactivateAccountAllowed: true,
  hasPersonalInformationSecurity: true,
};

export const textOptInConsent = {
  consentData: { phone: '', shortCodesConsent: {} as Record<string, boolean> },
  primarySender: {
    callToAction: 'Text messages about your care at Springfield General will be sent to the phone number above. Message and data rates may apply. Text STOP to opt out.',
    termsAndConditionsURL: '',
    privacyPolicyURL: '',
    shortCode: '55555',
    displayName: '',
    hasRcsSender: false,
  },
  secondarySenders: [],
};

export const careEverywhereConfiguration = {
  dxtId: 1001,
  isPatientOptedIn: true,
  doesPatientReqConsent: false,
  authorizationRequirements: 3,
  canSignAllOrgAuthorizations: true,
  hasNonStandardProspectiveAuth: false,
  hasAuthsOnFile: false,
  authNotReqReason: 0,
  authReqReason: 0,
  canAuthOverride: false,
  mcesAccessLevel: 0,
  hideMCESEduVideo: false,
  isThresholdMet: false,
  userLocale: 'en-US',
  canChangeCeStatus: true,
  hasPatientRequiredAuth: false,
  isPayerOnly: false,
  orgLogo: '',
  orgAuthPreferences: false,
  needsAuthorization: false,
  authorizationMnemonic: false,
  allowToggleDXT234: true,
};
