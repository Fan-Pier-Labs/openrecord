// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/** The `Care` group — everything the care team sends, orders, or assigns. */

import { fetchCareTeamRaw, careTeamProcessor } from '../../../../scrapers/myChart/chart/careTeam/careTeam';
import { fetchProviderDetailsRaw, providerDetailsProcessor } from '../../../../scrapers/myChart/chart/providerDetails/providerDetails';
import { fetchProviderPhoto } from '../../../../scrapers/myChart/chart/providerDetails/providerPhoto';
import { fetchReferralsRaw, referralsProcessor } from '../../../../scrapers/myChart/chart/referrals/referrals';
import {
  fetchLettersRaw,
  fetchLetterDetailsRaw,
  lettersProcessor,
  letterDetailsProcessor,
} from '../../../../scrapers/myChart/chart/letters/letters';
import { fetchDocumentsRaw, documentsProcessor } from '../../../../scrapers/myChart/chart/documents/documents';
import { downloadDocument } from '../../../../scrapers/myChart/chart/documents/documentDownload';
import { fetchUpcomingOrdersRaw, upcomingOrdersProcessor } from '../../../../scrapers/myChart/chart/upcomingOrders/upcomingOrders';
import { fetchQuestionnairesRaw, questionnairesProcessor } from '../../../../scrapers/myChart/chart/questionnaires/questionnaires';
import { fetchCareJourneysRaw, careJourneysProcessor } from '../../../../scrapers/myChart/chart/careJourneys/careJourneys';
import { fetchActivityFeedRaw, activityFeedProcessor } from '../../../../scrapers/myChart/chart/activityFeed/activityFeed';
import { fetchEducationMaterialsRaw, educationMaterialsProcessor } from '../../../../scrapers/myChart/chart/educationMaterials/educationMaterials';
import { fetchEhiExportRaw, ehiExportProcessor } from '../../../../scrapers/myChart/chart/ehiExport/ehiExport';
import { requestEhiExport } from '../../../../scrapers/myChart/chart/ehiExport/ehiExportRequest';
import { fetchRequestedRecordsRaw, requestedRecordsProcessor } from '../../../../scrapers/myChart/chart/requestedRecords/requestedRecords';
import { downloadRequestedRecord } from '../../../../scrapers/myChart/chart/requestedRecords/recordDownload';
import { fetchLinkedAccountsRaw, linkedAccountsProcessor } from '../../../../scrapers/myChart/chart/otherMyCharts/otherMyCharts';
import { optStr, requireStr } from '../args';
import type { CapabilityImpl } from '../types';

export const CARE_CAPABILITIES: readonly CapabilityImpl[] = [
  {
    id: 'get_care_team',
    title: 'Care team',
    description: 'Providers on the care team, including outside providers, each with their role, specialty and NPI.',
    kind: 'read',
    group: 'Care',
    params: [],
    run: (request) => fetchCareTeamRaw(request),
    processor: careTeamProcessor,
  },
  {
    id: 'get_provider_details',
    title: 'Provider details',
    description:
      "One provider's profile: credentials, specialties, NPI, clinic locations with phone numbers, state licenses and photo URL. Identify the provider with the `ID` from get_care_team.",
    kind: 'read',
    group: 'Care',
    lessFrequentlyUsed: true,
    params: [
      {
        name: 'provider_id',
        type: 'string',
        description: 'The provider\'s `ID` from get_care_team. Copy it verbatim; it is an opaque token, not an NPI.',
        required: true,
      },
    ],
    run: (request, args) => fetchProviderDetailsRaw(request, requireStr(args, 'provider_id')),
    processor: providerDetailsProcessor,
  },
  {
    id: 'get_provider_photo',
    title: 'Provider photo',
    description: "A provider's headshot, by the `photoUrl` from get_provider_details.",
    kind: 'read',
    group: 'Care',
    lessFrequentlyUsed: true,
    returnsFile: true,
    params: [
      {
        name: 'photo_url',
        type: 'string',
        description: 'The `photoUrl` from get_provider_details, copied verbatim. Only paths on this MyChart instance are fetched.',
        required: true,
      },
    ],
    run: (request, args) => fetchProviderPhoto(request, requireStr(args, 'photo_url')),
  },
  {
    id: 'get_referrals',
    title: 'Referrals',
    description: 'Active and past referrals.',
    kind: 'read',
    group: 'Care',
    params: [],
    run: (request) => fetchReferralsRaw(request),
    processor: referralsProcessor,
  },
  {
    id: 'get_letters',
    title: 'Letters',
    description: 'Letters from providers. Each entry carries the hnoId/csn needed by get_letter_details.',
    kind: 'read',
    group: 'Care',
    lessFrequentlyUsed: true,
    params: [],
    run: (request) => fetchLettersRaw(request),
    processor: lettersProcessor,
  },
  {
    id: 'get_letter_details',
    title: 'Letter contents',
    description: 'The full contents of one letter listed by get_letters.',
    kind: 'read',
    group: 'Care',
    lessFrequentlyUsed: true,
    params: [
      { name: 'hno_id', type: 'string', description: 'hnoId from the chosen get_letters entry.', required: true },
      { name: 'csn', type: 'string', description: 'csn from the chosen get_letters entry.', required: true },
    ],
    run: (request, args) => fetchLetterDetailsRaw(request, requireStr(args, 'hno_id'), requireStr(args, 'csn')),
    processor: letterDetailsProcessor,
  },
  {
    id: 'get_documents',
    title: 'Documents',
    description: 'Clinical documents and visit records.',
    kind: 'read',
    group: 'Care',
    params: [],
    run: (request) => fetchDocumentsRaw(request),
    processor: documentsProcessor,
  },
  {
    id: 'download_document',
    title: 'Download document',
    description:
      'Download one Document Center document as the file MyChart serves for it — a PDF, an image (TIF/JPG/PNG) or an e-signed HTML document. ' +
      'Identify it with the `dcsID` of a document from get_documents, or the `scans[].dcsId` of a lab or imaging result, whose scanned report it fetches the same way. The file is saved on the user’s own device and the path returned.',
    kind: 'read',
    group: 'Care',
    returnsFile: true,
    params: [
      { name: 'document_id', type: 'string', required: true, description: 'The `dcsID` of the chosen document from get_documents, or a result’s `scans[].dcsId` from get_lab_results. Copy it verbatim.' },
    ],
    run: (request, args) => downloadDocument(request, requireStr(args, 'document_id')),
  },
  {
    id: 'get_upcoming_orders',
    title: 'Upcoming orders',
    description: 'Standing/upcoming orders — labs, imaging and procedures the care team has ordered.',
    kind: 'read',
    group: 'Care',
    params: [],
    run: (request) => fetchUpcomingOrdersRaw(request),
    processor: upcomingOrdersProcessor,
  },
  {
    id: 'get_questionnaires',
    title: 'Questionnaires',
    description: 'Open and completed questionnaires / health assessments.',
    kind: 'read',
    group: 'Care',
    lessFrequentlyUsed: true,
    params: [],
    run: (request) => fetchQuestionnairesRaw(request),
    processor: questionnairesProcessor,
  },
  {
    id: 'get_care_journeys',
    title: 'Care journeys',
    description: 'Care journeys and care plans.',
    kind: 'read',
    group: 'Care',
    lessFrequentlyUsed: true,
    params: [],
    run: (request) => fetchCareJourneysRaw(request),
    processor: careJourneysProcessor,
  },
  {
    id: 'get_activity_feed',
    title: 'Activity feed',
    description: 'Recent account activity feed items.',
    kind: 'read',
    group: 'Care',
    lessFrequentlyUsed: true,
    params: [],
    run: (request) => fetchActivityFeedRaw(request),
    processor: activityFeedProcessor,
  },
  {
    id: 'get_education_materials',
    title: 'Education materials',
    description: 'Patient education materials assigned by the care team.',
    kind: 'read',
    group: 'Care',
    lessFrequentlyUsed: true,
    params: [],
    run: (request) => fetchEducationMaterialsRaw(request),
    processor: educationMaterialsProcessor,
  },
  {
    id: 'get_ehi_export',
    title: 'EHI export templates',
    description: 'Electronic Health Information export templates this instance offers.',
    kind: 'read',
    group: 'Care',
    lessFrequentlyUsed: true,
    params: [],
    run: (request) => fetchEhiExportRaw(request),
    processor: ehiExportProcessor,
  },
  {
    id: 'request_ehi_export',
    title: 'Request an EHI export',
    description:
      'Ask this MyChart for an Electronic Health Information export — the whole chart in one package, built by Epic ' +
      'itself. Pick a template id from get_ehi_export; omit it only where the instance offers exactly one, because ' +
      'where it offers several they are not interchangeable (one may hold sensitive data another leaves out) and ' +
      'this refuses rather than choose for you. ' +
      '**Submitting emails the patient.** MyChart notifies them that a records request was filed on their account, ' +
      'so do not call this to find out whether it would work — ask them first. It files a real request that staff ' +
      'at the organization process over hours to days, it cannot be withdrawn from here, and most instances allow ' +
      'only one at a time. The release this returns is read back out of get_requested_records, so it is proof the ' +
      'request was filed; MyChart answering the submit on its own is not.',
    kind: 'write',
    group: 'Care',
    lessFrequentlyUsed: true,
    params: [
      { name: 'template_id', type: 'string', description: 'An `id` from get_ehi_export. Defaults to the first template the instance offers.' },
      { name: 'comment', type: 'string', description: 'Free text filed with the request, where the instance accepts comments.' },
    ],
    run: async (request, args) => {
      const templateId = optStr(args, 'template_id');
      const comment = optStr(args, 'comment');
      const { result } = await requestEhiExport(request, {
        ...(templateId !== undefined ? { templateId } : {}),
        ...(comment !== undefined ? { comment } : {}),
      });
      return result;
    },
  },
  {
    id: 'get_requested_records',
    title: 'Requested records',
    description:
      'Record releases MyChart is preparing or holding for the patient: EHI exports (type "EHI"), ' +
      '"download my record" packages (type "VDT") and releases sent to a third party. This is the status poll for ' +
      'request_ehi_export — read statusName, and download it with download_requested_record once it is Available.',
    kind: 'read',
    group: 'Care',
    lessFrequentlyUsed: true,
    params: [],
    run: (request) => fetchRequestedRecordsRaw(request),
    processor: requestedRecordsProcessor,
  },
  {
    id: 'download_requested_record',
    title: 'Download a released record package',
    description:
      'Download one released record package — an EHI export, a "download my record" bundle or an ROI release — as ' +
      'the file MyChart serves for it, usually a zip. Identify it with a `releaseId` from get_requested_records. ' +
      'The file is saved on the user\u2019s own device and the path returned; an encrypted package also carries the ' +
      'password MyChart generated for it.',
    kind: 'read',
    group: 'Care',
    lessFrequentlyUsed: true,
    returnsFile: true,
    params: [
      { name: 'release_id', type: 'string', required: true, description: 'The `releaseId` of the chosen release from get_requested_records. Copy it verbatim.' },
    ],
    run: (request, args) => downloadRequestedRecord(request, requireStr(args, 'release_id')),
  },
  {
    id: 'get_linked_accounts',
    title: 'Linked MyChart accounts',
    description: 'MyChart accounts at other organizations that are linked to this one.',
    kind: 'read',
    group: 'Care',
    lessFrequentlyUsed: true,
    params: [],
    run: (request) => fetchLinkedAccountsRaw(request),
    processor: linkedAccountsProcessor,
  },
];
