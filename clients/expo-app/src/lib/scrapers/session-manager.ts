// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * Manages MyChart sessions on-device.
 *
 * Handles login, passkey auto-reconnect, session keepalive,
 * and exposes a tool executor for the AI client.
 *
 * On iOS, passes raw `fetch` to scrapers so iOS handles cookies natively
 * via NSHTTPCookieStorage (no tough-cookie needed).
 */
import type { MyChartRequest } from "../../../../../scrapers/myChart/core/myChartRequest";
import { complete2faFlow, type TwoFaDeliveryInfo } from "../../../../../scrapers/myChart/auth/login";

// Every scraper this app can run comes from the shared capability registry —
// see `clients/shared/capabilities/`. It is a static import graph, which is what
// Metro needs (no dynamic import with template literals), and it is the reason
// this client can no longer fall behind the CLI or the desktop extension.
import {
  DEFAULT_PASSKEY_NAME,
  executeCapability,
  getCapability,
  isPublicCapability,
  readAccountArg,
  type Capability,
  type CapabilityContext,
  type StudyImagePayload,
  type FilePayload,
} from "../../../../shared/capabilities";
import { Image } from "react-native";
import { convertBitmapToJpgPureJs } from "../../../../../scrapers/myChart/clo-image-parser/exporters/to_jpg_purejs";
import { hasStudyImage, studyImageToBitmap } from "../../../../../scrapers/myChart/clo-image-parser/studyImageToBitmap";
import { CAN_SHARE_FILES, deleteAllFiles, putFile } from "@/lib/files/file-store";
import { putImageAttachment } from "@/lib/imaging/attachment-store";

import {
  getMyChartAccounts,
  updateMyChartAccount,
  type StoredMyChartAccount,
} from "@/lib/storage/secure-store";
import {
  deserializeCredential,
  serializeCredential,
} from "../../../../../scrapers/myChart/auth/softwareAuthenticator";
import { setupPasskey } from "../../../../../scrapers/myChart/auth/setupPasskey";
import {
  humanLogin,
  machineLogin,
  wireSilentReauthentication,
  type StoredLoginParams,
} from "../../../../../scrapers/myChart/auth/loginModes";
import { sessionStore } from "../../../../../scrapers/myChart/core/sessionStore";
import { getMemorySummary } from "@/lib/storage/database";
import { detailedMessage } from "../../../../../shared/detailedError";
import { fireAndForget } from "../fire-and-forget";

type SessionEntry = {
  account: StoredMyChartAccount;
  request: MyChartRequest;
  status: "logged_in" | "need_2fa" | "expired";
};

// In-memory session store
const sessions = new Map<string, SessionEntry>();

// Track which accounts already kicked off an initial-memory build this
// process lifetime, so we don't fire it twice if the account reconnects.
const initialMemoryStarted = new Set<string>();

/**
 * After a successful login, kick off the on-device memory build in the
 * background if this account has no prior memory yet. Lazy-loaded to
 * avoid pulling AI client + memory module into the initial bundle path.
 */
function maybeKickoffInitialMemory(accountId: string): void {
  if (initialMemoryStarted.has(accountId)) return;
  initialMemoryStarted.add(accountId);
  void (async () => {
    try {
      const existing = await getMemorySummary(accountId);
      if (existing) return;
      // eslint-disable-next-line no-restricted-syntax -- deliberate cold-start deferral: keeps the AI client + memory module out of the initial bundle path
      const { buildInitialMemory } = await import("@/lib/memory/builder");
      await buildInitialMemory(accountId);
    } catch (err) {
      console.warn(`[memory] initial build failed for ${accountId}:`, (err as Error).message);
      initialMemoryStarted.delete(accountId);
    }
  })();
}

export type ConnectResult = {
  /** `needs_human`: only from a machine connect — MyChart wants a code and nothing stored answers it. No code was sent. */
  state: "logged_in" | "need_2fa" | "needs_human" | "invalid_login" | "error";
  accountId: string;
  // Forwarded straight from a login outcome, where a TOTP challenge has no
  // delivery info and a success has no error — so they arrive as explicit undefined.
  twoFaDelivery?: TwoFaDeliveryInfo | undefined;
  error?: string | undefined;
};

/** The stored credentials for one account, as the shared login ladder takes them. */
function storedLoginParams(account: StoredMyChartAccount): StoredLoginParams {
  let passkey = null;
  if (account.passkeyCredential) {
    try {
      passkey = deserializeCredential(account.passkeyCredential);
    } catch {
      // Corrupt stored passkey — fall back to password.
    }
  }
  return {
    hostname: account.hostname,
    username: account.username,
    password: account.password,
    totpSecret: account.totpSecret,
    trustedDeviceId: account.trustedDeviceId,
    passkey,
    // Persist the accepted (incremented) sign counter so the next login
    // starts from the right place and doesn't have to retry.
    onPasskeyUsed: (credential) =>
      updateMyChartAccount(account.id, { passkeyCredential: serializeCredential(credential) }),
  };
}

function adoptLoggedIn(account: StoredMyChartAccount, request: MyChartRequest): ConnectResult {
  const entry: SessionEntry = { account, request, status: "logged_in" };
  sessions.set(account.id, entry);
  manageSession(entry);
  maybeKickoffInitialMemory(account.id);
  return { state: "logged_in", accountId: account.id };
}

/**
 * Connect a MyChart account because the user asked to (the sign-in screen).
 * Human mode: when nothing stored gets past 2FA, MyChart sends a code and the
 * pending login is kept here for `complete2fa`. Only call this from a screen
 * that goes on to collect that code.
 */
export async function connectAccount(account: StoredMyChartAccount): Promise<ConnectResult> {
  const existing = sessions.get(account.id);
  if (existing?.status === "logged_in") {
    return { state: "logged_in", accountId: account.id };
  }
  try {
    const outcome = await humanLogin(storedLoginParams(account));
    switch (outcome.state) {
      case "logged_in":
        return adoptLoggedIn(account, outcome.mychartRequest);
      case "need_2fa":
        sessions.set(account.id, { account, request: outcome.mychartRequest, status: "need_2fa" });
        return { state: "need_2fa", accountId: account.id, twoFaDelivery: outcome.delivery };
      case "invalid_login":
        return { state: "invalid_login", accountId: account.id, error: "Invalid credentials" };
      // Unreachable — the app never passes `acceptTerms: false` — but the
      // state exists, and a person reading the terms is the only way through.
      case "terms_not_accepted":
        return { state: "needs_human", accountId: account.id, error: outcome.reason };
      case "failed":
        return { state: "error", accountId: account.id, error: outcome.reason };
    }
  } catch (err) {
    return { state: "error", accountId: account.id, error: (err as Error).message };
  }
}

/**
 * Connect an account with nobody waiting on a code: chat tool calls, alerts,
 * the memory builder. Machine mode — it never makes MyChart send a code,
 * because nothing on those paths could take one. (Chat is human-triggered,
 * but the app has nowhere outside sign-in to type a code yet.)
 */
async function connectAccountSilently(account: StoredMyChartAccount): Promise<ConnectResult> {
  try {
    const outcome = await machineLogin(storedLoginParams(account));
    switch (outcome.state) {
      case "logged_in":
        return adoptLoggedIn(account, outcome.mychartRequest);
      case "needs_human":
        return { state: "needs_human", accountId: account.id, error: outcome.reason };
      // Unreachable (see above), and the fix is the same: a person signs in.
      case "terms_not_accepted":
        return { state: "needs_human", accountId: account.id, error: outcome.reason };
      case "failed":
        return { state: "error", accountId: account.id, error: outcome.reason };
    }
  } catch (err) {
    return { state: "error", accountId: account.id, error: (err as Error).message };
  }
}

/**
 * Complete 2FA for an account that's in need_2fa state.
 */
export async function complete2fa(
  accountId: string,
  code: string,
): Promise<{ state: "logged_in" | "invalid_2fa" | "error" }> {
  const entry = sessions.get(accountId);
  if (entry?.status !== "need_2fa") {
    return { state: "error" };
  }

  const result = await complete2faFlow({
    mychartRequest: entry.request,
    code,
  });

  if (result.state === "logged_in") {
    entry.status = "logged_in";
    entry.request = result.mychartRequest;
    manageSession(entry);
    maybeKickoffInitialMemory(accountId);
    return { state: "logged_in" };
  }

  // terms_not_accepted can't happen here (the app never refuses them) and the
  // screen has nothing to show for it, so it reads as a plain error.
  return { state: result.state === "invalid_2fa" ? "invalid_2fa" : "error" };
}

/**
 * Register a passkey on an already-logged-in MyChart session and persist it.
 * Returns true on success. A MyChart-side failure throws a coded error that
 * the screen shows — false means only that there is no session to register on.
 */
export async function registerPasskey(accountId: string): Promise<boolean> {
  const entry = sessions.get(accountId);
  if (entry?.status !== "logged_in") return false;
  const credential = await setupPasskey(entry.request, DEFAULT_PASSKEY_NAME);
  const serialized = serializeCredential(credential);
  await updateMyChartAccount(accountId, { passkeyCredential: serialized });
  entry.account = { ...entry.account, passkeyCredential: serialized };
  return true;
}

/**
 * Disconnect an account and clear its session.
 */
export function disconnectAccount(accountId: string) {
  const entry = sessions.get(accountId);
  if (entry) sessionStore.unregister(entry.request);
  sessions.delete(accountId);
  // The store is not per account, so a disconnect clears every copied
  // document rather than leaving a removed account's PDFs in the cache.
  deleteAllFiles();
}

/**
 * Connect every configured account that isn't already, in machine mode.
 */
export async function connectAll(): Promise<ConnectResult[]> {
  const accounts = await getMyChartAccounts();
  const results: ConnectResult[] = [];
  for (const account of accounts) {
    if (!sessions.has(account.id) || sessions.get(account.id)?.status !== "logged_in") {
      results.push(await connectAccountSilently(account));
    } else {
      results.push({ state: "logged_in", accountId: account.id });
    }
  }
  return results;
}

/**
 * Get a logged-in session for a hostname (or the first available one).
 */
export function getSession(hostname?: string): SessionEntry | null {
  if (hostname) {
    for (const entry of sessions.values()) {
      if (entry.account.hostname === hostname && entry.status === "logged_in") {
        return entry;
      }
    }
    return null;
  }

  // Return first logged-in session
  for (const entry of sessions.values()) {
    if (entry.status === "logged_in") return entry;
  }
  return null;
}

/**
 * Get all sessions with their status.
 */
export function getAllSessions(): Array<{ accountId: string; hostname: string; status: string }> {
  const result: Array<{ accountId: string; hostname: string; status: string }> = [];
  for (const [id, entry] of sessions) {
    result.push({ accountId: id, hostname: entry.account.hostname, status: entry.status });
  }
  return result;
}

/**
 * Make a logged-in session self-sustaining: wire the silent re-login hook
 * (passkey with counter retry → password → TOTP secret; scrapers/http.ts
 * picks the on-device transport so iOS keeps managing cookies) and enroll it
 * in the shared 30-second keepalive heartbeat. From then on, expiry mid-scrape is renewed
 * transparently by makeAuthenticatedRequest. A heartbeat that finds the
 * session dead only marks it expired; the next request renews it.
 *
 * Credentials are re-read from secure storage at renewal time so a passkey
 * registered (or a password updated) after connect still counts.
 */
function manageSession(entry: SessionEntry) {
  const deviceId = entry.request.trustedDeviceId;
  if (deviceId && deviceId !== entry.account.trustedDeviceId) {
    entry.account = { ...entry.account, trustedDeviceId: deviceId };
    fireAndForget(updateMyChartAccount(entry.account.id, { trustedDeviceId: deviceId }), "session:saveTrustedDeviceId");
  }
  wireSilentReauthentication(entry.request, async () => {
    const accounts = await getMyChartAccounts();
    return storedLoginParams(accounts.find((a) => a.id === entry.account.id) ?? entry.account);
  });
  sessionStore.registerForKeepalive(entry.request);
}

/**
 * Per-account state the account-security capabilities need — the stored
 * password and TOTP secret, plus the callbacks that persist new ones into
 * expo-secure-store. Data capabilities ignore all of it.
 */
function contextFor(entry: SessionEntry): CapabilityContext {
  const accountId = entry.account.id;
  return {
    password: entry.account.password,
    totpSecret: entry.account.totpSecret,
    saveTotpSecret: async (totpSecret: string) => {
      await updateMyChartAccount(accountId, { totpSecret });
      entry.account = { ...entry.account, totpSecret };
    },
    savePasskey: async (passkeyCredential: string) => {
      await updateMyChartAccount(accountId, { passkeyCredential });
      entry.account = { ...entry.account, passkeyCredential };
    },
  };
}

/**
 * Execute a scraper tool by name against a connected session.
 * This is called by the AI tool executor.
 */
export async function executeScraperTool(
  toolName: string,
  input: Record<string, unknown>,
): Promise<unknown> {
  // The `public` capabilities — the NPI Registry, Epic's MyChart directory —
  // belong to no account. Connecting one to run them would be the wrong
  // question to put to a patient who has not connected a chart yet, and the
  // model is not offered an `account` argument for them either.
  const capability = getCapability(toolName);
  if (capability && isPublicCapability(capability)) {
    return runScraper(null, toolName, input);
  }
  // `account` is the registry's name; `instance` is what this app used to call
  // it and what the alerts generator still passes.
  const hostname = readAccountArg(input);
  const session = await requireSession(hostname);
  return runScraper(session.request, toolName, input, contextFor(session));
}

/**
 * Run an `account`-kind capability (passkey registration, listing or deleting
 * passkeys, turning the authenticator app on or off) against one account.
 *
 * These are deliberately not offered to the model — they change how the
 * patient signs in — so they are driven from the settings screen instead.
 */
export async function executeAccountCapability(
  accountId: string,
  capabilityId: string,
  args: Record<string, unknown> = {},
): Promise<unknown> {
  const entry = sessions.get(accountId);
  if (entry?.status !== "logged_in") {
    throw new Error("That MyChart account is not connected. Connect it first, then try again.");
  }
  const capability = getCapability(capabilityId);
  if (!capability) throw new Error(`Unknown capability "${capabilityId}".`);
  if (capability.kind !== "account") {
    throw new Error(`"${capabilityId}" is a data tool — run it through executeScraperTool.`);
  }
  // executeCapability exempts `account`-kind from the patient assertion, so
  // this is equivalent to calling `run` — but it keeps "no client reaches
  // capability.run" absolute, leaving no direct-dispatch line to grow.
  return executeCapability(entry.request, capability.id, args, contextFor(entry));
}

/** Get a logged-in session, connecting on demand, or throw with the reason. */
async function requireSession(hostname?: string): Promise<SessionEntry> {
  const existing = getSession(hostname);
  if (existing) return existing;

  const results = await connectAll();
  const connected = results.find((r) => r.state === "logged_in");
  if (!connected) {
    const needsHuman = results.find((r) => r.state === "needs_human");
    if (needsHuman) {
      throw new Error(
        `MyChart needs a verification code to sign in to ${needsHuman.accountId}, and no passkey or authenticator ` +
          "app is saved for it. Sign in to that account again from the app to continue.",
      );
    }
    const details = results.map((r) => `${r.accountId}=${r.state}${r.error ? ': ' + r.error : ''}`).join(', ');
    throw new Error(`Failed to connect to MyChart. (${details})`);
  }
  const retry = getSession(hostname);
  if (!retry) throw new Error("Failed to connect to MyChart.");
  return retry;
}

/**
 * Run one capability against a MyChartRequest.
 *
 * The dispatch used to be a hand-written switch, and it had drifted eight
 * tools behind the other clients. Everything now routes through the shared
 * registry (`clients/shared/capabilities/`), so the app supports exactly what the
 * CLI and the desktop extension support.
 *
 * The one thing that stays here is imaging: the registry hands back raw CLO
 * bytes and each client decodes them its own way. On-device that means the
 * shared pure-JS exporter plus the attachment store, so the reply can carry
 * an [image:ID] token the chat UI swaps for the picture.
 */
async function runScraper(
  request: MyChartRequest | null,
  toolName: string,
  input: Record<string, unknown>,
  ctx?: CapabilityContext,
): Promise<unknown> {
  const capability = getCapability(toolName);
  if (!capability) return { error: `Unknown tool: ${toolName}` };

  // The flag, not the id: a second media capability must not need this branch
  // edited. `run` hands back raw CLO bytes; this client decodes them on-device.
  // Media is always a chart read, so there is always a session here.
  if (capability.rendersMedia && request) {
    return downloadImagingStudyAsAttachment(capability, request, input);
  }
  if (capability.returnsFile && request) {
    return downloadFileForChat(capability, request, input);
  }

  try {
    return await executeCapability(request, toolName, input, ctx);
  } catch (err) {
    // The agent loop reads tool results as text, so a thrown "no medication
    // matching X / here are the options" is far more useful to it as a
    // structured error than as a crashed turn.
    return { error: detailedMessage(err) };
  }
}

/** Image types the chat bubble can render from a data URI. */
const CHAT_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/gif", "image/webp"]);

/**
 * Run a `returnsFile` capability (a message attachment, say). An image goes
 * into the attachment store like an X-ray does, so the reply can carry an
 * [image:ID] token; anything else (a PDF, say) goes into the file store and
 * comes back as a [file:ID] token the user taps to share or save. Either way
 * the model sees the capability's metadata, never the bytes.
 */
async function downloadFileForChat(
  capability: Capability,
  request: MyChartRequest,
  input: Record<string, unknown>,
): Promise<unknown> {
  let file: FilePayload;
  try {
    file = (await executeCapability(request, capability.id, input)) as FilePayload;
  } catch (err) {
    return { error: `Could not download the file: ${(err as Error).message}` };
  }
  if (!CHAT_IMAGE_TYPES.has(file.mimeType)) {
    const { bytes, fileName, mimeType, ...rest } = file;
    if (!CAN_SHARE_FILES) {
      return { error: `${fileName} is a ${mimeType} file, which the app cannot show on this device yet.` };
    }
    const fileId = putFile(bytes, fileName);
    return { ...rest, file_id: fileId, file_name: fileName, mime_type: mimeType, size_bytes: bytes.byteLength };
  }
  const dataUri = `data:${file.mimeType};base64,${Buffer.from(file.bytes).toString("base64")}`;
  const { width, height } = await imageSize(dataUri);
  const imageId = `att_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  putImageAttachment(imageId, dataUri, file.fileName, width, height);
  return { image_id: imageId, caption: file.fileName, width, height };
}

/** The chat bubble sizes a picture by its aspect ratio; unknown reads as square. */
function imageSize(uri: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve) => {
    Image.getSize(
      uri,
      (width, height) => resolve({ width, height }),
      () => resolve({ width: 0, height: 0 }),
    );
  });
}

/**
 * Download one imaging study, decode the first image on-device and stash it in
 * the attachment store. Returns the token the model puts in its reply.
 *
 * Decoding goes through the pure-JS exporter (no sharp, no native deps) — the
 * same code path the Claude Desktop extension uses, so an image renders
 * identically everywhere.
 */
async function downloadImagingStudyAsAttachment(
  capability: Capability,
  request: MyChartRequest,
  input: Record<string, unknown>,
): Promise<unknown> {
  let payload: StudyImagePayload;
  try {
    payload = (await executeCapability(request, capability.id, input)) as StudyImagePayload;
  } catch (err) {
    return { error: `Could not download the image: ${(err as Error).message}` };
  }

  const img = payload.images.find(hasStudyImage);
  if (!img) {
    const why = payload.errors.length ? payload.errors.join("; ") : "No pixel data returned.";
    return { error: `Could not download the image: ${why}` };
  }

  let base64: string, width: number, height: number;
  try {
    let buffer: Uint8Array;
    ({ buffer, width, height } = convertBitmapToJpgPureJs(studyImageToBitmap(img)));
    base64 = Buffer.from(buffer).toString("base64");
  } catch (err) {
    return { error: `Failed to decode the image: ${(err as Error).message}` };
  }

  const imageId = `img_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const caption = img.seriesDescription || payload.studyName || "Imaging study";
  putImageAttachment(imageId, `data:image/jpeg;base64,${base64}`, caption, width, height);
  return { image_id: imageId, caption, width, height };
}
