// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import { makeAuthenticatedRequest, SessionExpiredError } from '../../core/makeAuthenticatedRequest';
import type { MyChartRequest } from '../../core/myChartRequest';
import { RawCollector, type RawResponse } from '../../core/rawResponse';
import { getRequestVerificationTokenFromBody } from '../../core/util';
import { list, rec, text } from '../../processors/read';
import { subYears, addYears } from 'date-fns';
import type { BillingAccount, PaymentListResponse, StatementItem, StatementListResponse } from './types';
import type { BillingGetVisits } from './mychart.types';
import { logger } from '../../../../shared/logger';
import { toEpicDteLocal } from '../../../../shared/epicDate';
import type { FilePayload } from '../../core/filePayload';
import { safeFileName } from '../../core/safeFileName';
import { parseBillingAccountsHtml } from './summaryHtml';
import { VISIT_LIST_CATEGORIES, billingProcessor, isStubRow, statementDateISO, type BillingStandard } from './bills.processor';
import { CodedError, DetailedError } from '../../../../shared/detailedError';
import { processorFor, type ModeOption, type ModeOutput, type OutputMode } from '../../processors/processor';

export { parsePaymentUrl, parseBillingAccountsHtml, parseAmount } from './summaryHtml';
export type {
  BillingStandard,
  BillingAccountStandard,
  BillingVisitStandard,
  BillingUnloadedVisitStandard,
  BillingUnloadedReason,
  BillingVisitCategory,
  BillingStatementStandard,
  BillingPaymentStandard,
  BillingProcedureStandard,
  BillingProcedureGroupStandard,
  BillingCoverageInfoStandard,
} from './bills.processor';
export { billingProcessor, mergeVisitLists, VISIT_LIST_CATEGORIES } from './bills.processor';

// Two jobs live here: the `get_billing` read (fetchBillingRaw + the
// processor) and the `download_billing_statement` file download, which
// re-walks the summary and statement lists to find the one statement asked for.

function accountQuery(account: BillingAccount): string {
  return `id=${account.id}&context=${account.context}`;
}

/** A window wide enough to cover a lifetime of visits; the search is bounded by explicit dates. */
function visitsPath(account: BillingAccount): string {
  const date100YearsAgo = subYears(new Date(), 100);
  const date1YearFromNow = addYears(new Date(), 1);
  return `/Billing/Details/GetVisits?noCache=${Math.random()}&${accountQuery(account)}&filterOption=1&searchStartDTE=${toEpicDteLocal(date100YearsAgo)}&searchStopDTE=${toEpicDteLocal(date1YearFromNow)}&cid=`;
}

function paymentListPath(account: BillingAccount): string {
  return `/Billing/Details/LoadPaymentList?noCache=${Math.random()}&${accountQuery(account)}&searchStartDTE=&searchEndDTE=&cid=`;
}

function statementListPath(account: BillingAccount): string {
  return `/Billing/Details/GetStatementList?noCache=${Math.random()}&${accountQuery(account)}&cid=`;
}

function detailsPagePath(account: BillingAccount): string {
  return `/Billing/Details?ID=${account.id}&Context=${account.context}`;
}

const GET_MORE_VISITS_PATH = '/Billing/Details/GetMoreVisits';

/**
 * The hydrate key for one stub, in the three shapes Epic's own client builds
 * (`AccountDetailsController.__processSingleListResponse`): a hospital
 * account, a hospital account billed under a specific provider, or a
 * standalone estimate.
 */
type HydrateKey = { EncAccountID: string } & Record<string, string>;

function hydrateKey(row: Record<string, unknown>): HydrateKey | null {
  const har = text(row.HospitalAccountId);
  const estimate = text(row.EmptyVisitEstimateID);
  if (!har && estimate) return { EncAccountID: estimate, IsPes: 'true', IsHar: 'false' };
  if (!har) return null;
  const provider = text(row.ProviderId);
  return provider
    ? { EncAccountID: har, IsPes: 'false', IsHar: 'true', EncPBSerID: provider }
    : { EncAccountID: har, IsPes: 'false', IsHar: 'true' };
}

/**
 * `listOfAccounts` as ASP.NET model binding wants it —
 * `listOfAccounts[0].EncAccountID=…&listOfAccounts[0].IsHar=true&…` — which
 * is the encoding captured off the real request, not an inference.
 */
function moreVisitsBody(account: BillingAccount, keys: HydrateKey[]): string {
  const params = new URLSearchParams({ id: account.id ?? '', context: account.context ?? '' });
  keys.forEach((key, i) => {
    for (const [field, value] of Object.entries(key)) params.append(`listOfAccounts[${i}].${field}`, value);
  });
  return params.toString();
}

/**
 * Hydrate every stub in a `GetVisits` body — one `GetMoreVisits` POST per
 * stub, fanned out under the per-host limiter.
 *
 * Epic's own client batches these, and a batch is where the trouble is: the
 * answer carries nothing to join on (a stub's `HospitalAccountId` is an
 * encrypted handle, the hydrated row's is the plain account number, and no
 * field on the hydrated row carries the handle back), so a batched answer can
 * only be paired with its request by position. One stub per request makes
 * the correspondence a fact instead of an assumption: the single row that
 * comes back is the answer to the single handle that was posted, and a
 * request that fails names exactly the visit it failed for.
 *
 * Best-effort here, but not silently: a stub still unloaded once the answers
 * are merged goes to `unloadedVisits` with a `notice`, never to `visits`,
 * because a stub's fabricated `"$0.00"` is indistinguishable from a settled
 * visit. A request that fails, or answers without `Success: true`, is tried
 * once more first, so `not_loaded` means it failed twice. An empty success is
 * not retried: on the one instance that sends it, it was the same answer
 * every time.
 */
async function hydrateStubs(
  collector: RawCollector,
  account: BillingAccount,
  visitsBody: unknown,
  token: string | undefined,
): Promise<void> {
  const data = rec(rec<BillingGetVisits>(visitsBody).Data);
  const byHandle = new Map<string, HydrateKey>();
  for (const category of VISIT_LIST_CATEGORIES) {
    for (const row of list(data[category])) {
      if (!isStubRow(row)) continue;
      const key = hydrateKey(rec(row));
      if (key) byHandle.set(key.EncAccountID, key);
    }
  }
  if (byHandle.size === 0) return;
  if (!token) {
    logger.debug(`Billing: ${byHandle.size} unhydrated charge rows but no antiforgery token; leaving them.`);
    return;
  }

  await Promise.all(
    [...byHandle.values()].map(async (key) => {
      for (let attempt = 1; attempt <= 2; attempt++) {
        const { failure, body } = await collector.send(
          {
            path: `${GET_MORE_VISITS_PATH}?noCache=${Math.random()}`,
            method: 'POST',
            headers: {
              'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
              'X-Requested-With': 'XMLHttpRequest',
              __RequestVerificationToken: token,
            },
            body: moreVisitsBody(account, [key]),
          },
          { tolerateFailure: true },
        );
        if (!failure && rec(body).Success === true) return;
        logger.debug(`Billing: GetMoreVisits attempt ${attempt} failed for ${account.guarantorNumber}: ${failure?.message ?? 'Success was not true'}`);
      }
    }),
  );
}

/**
 * `GET /Billing/Summary`, then per account the details page, `GetVisits`,
 * one `GetMoreVisits` per lazy-loaded row, `GetStatementList` and
 * `LoadPaymentList`.
 *
 * The details page is fetched *first* because it carries both the `EncID` the
 * statement download needs and the antiforgery token `GetMoreVisits` requires.
 * The summary is parsed here only to learn which accounts to fetch; the
 * processor re-parses the recorded page to build the account rows.
 *
 * The supplementary calls are best-effort — a statement-list outage should
 * not cost the caller the charge history — and a non-OK response is still
 * recorded. The summary is the payload: a failure there throws. So is the
 * visit list, but per account: one account's `GetVisits` failing must not
 * cost another account its charges, so it is tolerated and the processor
 * names it, and only every account failing throws — there is then nothing
 * loaded to return.
 */
export async function fetchBillingRaw(mychartRequest: MyChartRequest): Promise<RawResponse> {
  const collector = new RawCollector(mychartRequest);
  const summary = await collector.activityPage('/Billing/Summary');
  const accounts = parseBillingAccountsHtml(summary.text, mychartRequest.hostname);
  const visitFailures: Error[] = [];

  for (const account of accounts) {
    let token: string | undefined;
    try {
      const details = await collector.send({ path: detailsPagePath(account) }, { tolerateFailure: true });
      token = getRequestVerificationTokenFromBody(details.text);
    } catch (err) {
      if (err instanceof SessionExpiredError) throw err;
      logger.debug('Failed to fetch billing details page:', (err as Error).message);
    }

    const visits = await collector.send({ path: visitsPath(account) }, { tolerateFailure: true });
    if (visits.failure) {
      visitFailures.push(visits.failure);
    } else {
      try {
        await hydrateStubs(collector, account, visits.body, token);
      } catch (err) {
        if (err instanceof SessionExpiredError) throw err;
        logger.debug('Failed to hydrate billing charge rows:', (err as Error).message);
      }
    }

    for (const path of [statementListPath(account), paymentListPath(account)]) {
      try {
        await collector.send({ path }, { tolerateFailure: true });
      } catch (err) {
        if (err instanceof SessionExpiredError) throw err;
        logger.debug('Failed to fetch billing details:', (err as Error).message);
      }
    }
  }
  if (accounts.length > 0 && visitFailures.length === accounts.length) throw visitFailures[0]!;

  return collector.toRaw();
}

/** What `fetchBillingRaw` returned, in `mode` (default `json`). Pure: no session. */
export const processBilling = processorFor(billingProcessor, 'fetchBillingRaw');

/** `fetchBillingRaw`, then `processBilling` in `mode` (default `json`). */
export async function getBillingHistory<M extends OutputMode = 'json'>(mychartRequest: MyChartRequest, { mode }: ModeOption<M> = {}): Promise<ModeOutput<BillingStandard, M>> {
  return processBilling(await fetchBillingRaw(mychartRequest), mode);
}

export async function getPaymentList(mychartRequest: MyChartRequest, billingAccount: BillingAccount): Promise<PaymentListResponse> {
  const paymentListResponse = await makeAuthenticatedRequest(mychartRequest, { path: paymentListPath(billingAccount) });
  return await paymentListResponse.json() as PaymentListResponse;
}

export async function getStatementList(mychartRequest: MyChartRequest, billingAccount: BillingAccount): Promise<StatementListResponse> {
  const statementsResponse = await makeAuthenticatedRequest(mychartRequest, { path: statementListPath(billingAccount) });
  return await statementsResponse.json() as StatementListResponse;
}

/** The details page's `accountDetailsController.Initialize({...})` keys the statement download needs. */
export interface BillingDetailsModel {
  EncID: string;
  EncBillSys: string;
  EncCID: string;
}

async function getBillingDetailsModel(
  mychartRequest: MyChartRequest,
  billingAccount: BillingAccount,
): Promise<BillingDetailsModel | null> {
  const res = await makeAuthenticatedRequest(mychartRequest, { path: detailsPagePath(billingAccount) });
  const body = await res.text();
  const field = (key: string) => new RegExp(`"${key}"\\s*:\\s*"([^"]*)"`).exec(body)?.[1];
  const encId = field('EncID');
  if (!encId) {
    logger.debug('unable to find EncID on the billing details page');
    return null;
  }
  return { EncID: encId, EncBillSys: field('EncBillSys') ?? '', EncCID: field('EncCID') ?? '' };
}

export async function getEncBillingId(mychartRequest: MyChartRequest, billingAccount: BillingAccount) {
  return (await getBillingDetailsModel(mychartRequest, billingAccount))?.EncID;
}

/**
 * The statement PDF, requested exactly as MyChart's web page does
 * (`$$WP.BillingAccount.Helpers.loadDocument`, `bundles/BillingAccountDetails-controllers`):
 * `id` is the row's `PrintID`, `magicId` its `MagicId`, and `earId`/`billSys`/`cid` come from
 * the details page. The `fileKey`/`token` form is the mobile app's (`epichttp://`), and a
 * live instance answers it 200 with zero bytes.
 */
export async function saveStatementPdf(mychartRequest: MyChartRequest, model: BillingDetailsModel, statement: StatementItem) {
  const query = new URLSearchParams({
    type: '1', // DocumentType.Statement, for statements and itemized bills alike
    id: statement.PrintID,
    earId: model.EncID,
    billSys: model.EncBillSys || statement.EncBillingSystem,
    magicId: statement.MagicId ?? '',
    fileName: `Statement_${statement.DateDisplay}`,
    DocExt: 'PDF',
    PesId: '',
    cid: model.EncCID,
  });
  const statementPdf = await makeAuthenticatedRequest(mychartRequest, { path: `/Billing/Details/DownloadFromBlob/?${query.toString()}` });
  return Buffer.from(await statementPdf.arrayBuffer());
}

/** What `download_billing_statement` returns: the PDF plus the statement it is. */
export interface BillingStatementPdf extends FilePayload {
  statement: {
    RecordID: string;
    dateISO: string | null;
    FormattedDateDisplay: string | null;
    Description: string | null;
    StatementAmountDisplay: string | null;
    IsDetailBill: boolean | null;
  };
}

/**
 * Find the statement whose `RecordID` a caller copied out of `get_billing`,
 * and which guarantor account it belongs to. Both lists are searched, because
 * the itemized bills (`DataDetailBill`) download the same way as statements.
 */
async function findStatement(
  mychartRequest: MyChartRequest,
  recordId: string,
): Promise<{ account: BillingAccount; statement: StatementItem }> {
  const summary = await makeAuthenticatedRequest(mychartRequest, { path: '/Billing/Summary' });
  const accounts = parseBillingAccountsHtml(await summary.text(), mychartRequest.hostname);
  const seen: string[] = [];
  const seenByAccount: string[] = [];
  for (const account of accounts) {
    const statementList = await getStatementList(mychartRequest, account);
    const statements = [
      ...(statementList.DataStatement?.StatementList ?? []),
      ...(statementList.DataDetailBill?.StatementList ?? []),
    ];
    const statement = statements.find((s) => s.RecordID === recordId);
    if (statement) return { account, statement };
    const ids = statements.map((s) => s.RecordID).filter(Boolean);
    seen.push(...ids);
    if (ids.length) seenByAccount.push(`account ${account.guarantorNumber}: ${ids.join(', ')}`);
  }
  const lead = `No billing statement has RecordID "${recordId}". get_billing lists each statement's RecordID; `;
  if (!seen.length) throw new Error(lead + 'this login has no statements on any account.');
  throw new DetailedError(
    lead + `the RecordIDs on this login are ${seen.join(', ')}.`,
    lead + `the statements on this login are — ${seenByAccount.join('; ')}.`,
  );
}

/**
 * One statement or itemized bill as the PDF MyChart serves for it.
 *
 * The bytes are checked for the `%PDF` signature rather than trusted: a
 * stale token or a bad `EncID` comes back from `DownloadFromBlob` as an HTML
 * error page with status 200, and handing that to a caller as a `.pdf` is the
 * silent failure this exists to prevent.
 */
export async function downloadBillingStatement(
  mychartRequest: MyChartRequest,
  recordId: string,
): Promise<BillingStatementPdf> {
  const { account, statement } = await findStatement(mychartRequest, recordId);
  // No ImagePath means MyChart holds no PDF; its web page opens an HTML statement instead.
  if (!statement.ImagePath) {
    throw new CodedError(
      'MYCHART_DOCUMENT_NOT_RELEASED',
      `MyChart has no PDF for statement ${recordId}; it shows that statement only as a page in MyChart. Nothing was downloaded.`,
    );
  }
  const model = await getBillingDetailsModel(mychartRequest, account);
  if (!model) {
    throw new DetailedError(
      "MyChart's billing details page for this statement's account carried no EncID, which the statement download needs.",
      `MyChart's billing details page for account ${account.guarantorNumber} carried no EncID, which the statement download needs.`,
    );
  }
  const bytes = await saveStatementPdf(mychartRequest, model, statement);
  if (bytes.subarray(0, 4).toString() !== '%PDF') {
    throw new DetailedError(
      `MyChart did not return a PDF for statement ${recordId} (${bytes.length} bytes).`,
      `MyChart did not return a PDF for statement ${recordId} (${bytes.length} bytes, starting "${bytes.subarray(0, 40).toString().replace(/\s+/g, ' ')}").`,
    );
  }
  return {
    fileName: safeFileName(`Statement_${statement.DateDisplay || recordId}.pdf`, 'statement.pdf'),
    mimeType: 'application/pdf',
    bytes,
    statement: {
      RecordID: statement.RecordID,
      dateISO: statementDateISO(statement.DateDisplay),
      FormattedDateDisplay: statement.FormattedDateDisplay ?? null,
      Description: statement.Description ?? null,
      StatementAmountDisplay: statement.StatementAmountDisplay ?? null,
      IsDetailBill: statement.IsDetailBill ?? null,
    },
  };
}
