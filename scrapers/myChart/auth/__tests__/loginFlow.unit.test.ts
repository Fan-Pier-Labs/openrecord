// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import { describe, it, expect, beforeAll, afterAll, afterEach } from 'bun:test'
import { myChartUserPassLogin } from '../login'
import { setTestTransport } from '../../../http'
import { resetLogSink, setLogSink, silenceLogger } from '../../../../shared/logger'

// Drives myChartUserPassLogin end to end against a scripted fake MyChart,
// installed with setTestTransport. Covers the parts of the flow that only
// show up in the request the scraper actually sends: which credential field it
// picks, how it encodes the credentials, and how it classifies the response.

const HOST = 'mychart.example.com'
/** Distinctive enough that a substring search for it can't false-negative. */
const SECRET_PASSWORD = 'hunter2-do-not-log'
const TOKEN_INPUT = '<input name="__RequestVerificationToken" value="tok123" />'
const HOME_PAGE = '<html><body>MD_HOME_INDEX</body></html>'

type FakeServer = {
  /** HTML served at /MyChart/Authentication/Login. */
  loginPage?: string
  /** Body served for any URL containing "loginpagecontroller". */
  controllerJs?: string
  /** Response to the DoLogin POST. */
  doLogin?: { body: string; url?: string }
  /** Whether the 2FA SendCode endpoint reports success. Defaults to true. */
  sendCodeSucceeds?: boolean
  /**
   * When set, SendCode reports success only for a body containing this string
   * — how a real instance answers a parameter shape it doesn't take.
   */
  sendCodeOnlyAccepts?: string
  /** HTML served for a GET of the 2FA page (the device-check hop lands here). */
  secondaryValidationPage?: string
}

type Call = { url: string; method: string; body?: string | undefined }

function fakeMyChart(server: FakeServer) {
  const calls: Call[] = []
  const fetchFn = async (url: string, init: RequestInit): Promise<Response> => {
    calls.push({
      url,
      method: (init.method ?? 'GET'),
      body: typeof init.body === 'string' && init.body ? init.body : undefined,
    })

    // Root request: redirect to /MyChart/ so firstPathPart resolves.
    if (url === `https://${HOST}` || url === `https://${HOST}/`) {
      return new Response('', { status: 302, headers: { Location: '/MyChart/' } })
    }
    if (url.includes('loginpagecontroller')) {
      return new Response(server.controllerJs ?? '', { status: 200 })
    }
    if (url.endsWith('/Authentication/Login')) {
      return new Response(server.loginPage ?? TOKEN_INPUT, { status: 200 })
    }
    if (url.includes('/SecondaryValidation/SendCode')) {
      const body = typeof init.body === 'string' ? init.body : ''
      const shapeTaken = !server.sendCodeOnlyAccepts || body.includes(server.sendCodeOnlyAccepts)
      const ok = (server.sendCodeSucceeds ?? true) && shapeTaken
      return new Response(JSON.stringify({ Success: ok }), { status: 200 })
    }
    if (url.includes('/SecondaryValidation/GetSMSConsentStrings')) {
      return new Response('{}', { status: 200 })
    }
    if (url.includes('/Authentication/SecondaryValidation')) {
      return new Response(server.secondaryValidationPage ?? '', { status: 200 })
    }
    if (url.includes('/Authentication/Login/DoLogin')) {
      const res = server.doLogin ?? { body: HOME_PAGE }
      const resp = new Response(res.body, { status: 200 })
      if (res.url) Object.defineProperty(resp, 'url', { value: res.url })
      return resp
    }
    return new Response('', { status: 404 })
  }
  setTestTransport(fetchFn)
  return { calls }
}

/** Pull the decoded Credentials object back out of the posted DoLogin body. */
function postedCredentials(calls: Call[]): Record<string, string> {
  const doLogin = calls.find((c) => c.url.includes('DoLogin'))
  if (!doLogin?.body) throw new Error('no DoLogin request was made')
  const loginInfo = new URLSearchParams(doLogin.body).get('LoginInfo')!
  return JSON.parse(loginInfo).Credentials
}

let previousTelemetrySetting: string | undefined

beforeAll(() => {
  previousTelemetrySetting = process.env.MYCHART_CLI_TELEMETRY_DISABLED
  process.env.MYCHART_CLI_TELEMETRY_DISABLED = '1'
})

afterEach(() => {
  // Process-wide, so it has to come back off between tests.
  setTestTransport(null)
})

afterAll(() => {
  if (previousTelemetrySetting === undefined) delete process.env.MYCHART_CLI_TELEMETRY_DISABLED
  else process.env.MYCHART_CLI_TELEMETRY_DISABLED = previousTelemetrySetting
})

describe('myChartUserPassLogin argument validation', () => {
  it('throws when hostname is missing', async () => {
    await expect(myChartUserPassLogin({ hostname: '', user: 'u', pass: 'p' }))
      .rejects.toThrow('Missing hostname, user, or pass')
  })

  it('throws when user is missing', async () => {
    await expect(myChartUserPassLogin({ hostname: HOST, user: '', pass: 'p' }))
      .rejects.toThrow('Missing hostname, user, or pass')
  })

  it('throws when pass is missing', async () => {
    await expect(myChartUserPassLogin({ hostname: HOST, user: 'u', pass: '' }))
      .rejects.toThrow('Missing hostname, user, or pass')
  })

  // The guard used to log {hostname, user, pass}. It fires when ANY of the
  // three is falsy, so a present password went to the sink whenever the
  // username was the missing one — and the sink is whatever the host wired up:
  // a log file, a terminal, a crash reporter.
  it('never puts the password in the log when another argument is missing', async () => {
    const captured: unknown[] = []
    setLogSink((_level, args) => { captured.push(...args) })
    try {
      await expect(myChartUserPassLogin({ hostname: HOST, user: '', pass: SECRET_PASSWORD }))
        .rejects.toThrow('Missing hostname, user, or pass')
    } finally {
      resetLogSink()
    }

    expect(captured.length).toBeGreaterThan(0)
    expect(JSON.stringify(captured)).not.toContain(SECRET_PASSWORD)
  })

  it('does not put the password in the thrown message either', async () => {
    silenceLogger()
    try {
      await expect(myChartUserPassLogin({ hostname: '', user: 'u', pass: SECRET_PASSWORD }))
        .rejects.toThrow(/^((?!hunter2-do-not-log).)*$/s)
    } finally {
      resetLogSink()
    }
  })
})

describe('credential field detection', () => {
  it('defaults to LoginIdentifier when the page has no loginpagecontroller script', async () => {
    const { calls } = fakeMyChart({})
    await myChartUserPassLogin({ hostname: HOST, user: 'u', pass: 'p' })

    expect(Object.keys(postedCredentials(calls))).toEqual(['LoginIdentifier', 'Password'])
    expect(calls.some((c) => c.url.includes('loginpagecontroller'))).toBe(false)
  })

  it('switches to Username when the controller JS uses Username only', async () => {
    const { calls } = fakeMyChart({
      loginPage: `${TOKEN_INPUT}<script src="/MyChart/scripts/loginpagecontroller.min.js?v=123"></script>`,
      controllerJs: 'Credentials: { Username: WP.Utils.b64EncodeUnicode(user), Password: WP.Utils.b64EncodeUnicode(pass) }',
    })
    await myChartUserPassLogin({ hostname: HOST, user: 'u', pass: 'p' })

    expect(Object.keys(postedCredentials(calls))).toEqual(['Username', 'Password'])
  })

  it('keeps LoginIdentifier when the controller JS uses LoginIdentifier', async () => {
    const { calls } = fakeMyChart({
      loginPage: `${TOKEN_INPUT}<script src="/MyChart/scripts/loginpagecontroller.min.js"></script>`,
      controllerJs: 'Credentials: { LoginIdentifier: encode(user), Password: encode(pass) }',
    })
    await myChartUserPassLogin({ hostname: HOST, user: 'u', pass: 'p' })

    expect(Object.keys(postedCredentials(calls))).toEqual(['LoginIdentifier', 'Password'])
  })

  it('keeps LoginIdentifier when the controller JS mentions both fields', async () => {
    const { calls } = fakeMyChart({
      loginPage: `${TOKEN_INPUT}<script src="/MyChart/scripts/loginpagecontroller.min.js"></script>`,
      controllerJs: 'Credentials: { LoginIdentifier: encode(user), Username: "deprecated", Password: encode(pass) }',
    })
    await myChartUserPassLogin({ hostname: HOST, user: 'u', pass: 'p' })

    expect(Object.keys(postedCredentials(calls))).toEqual(['LoginIdentifier', 'Password'])
  })

  it('keeps LoginIdentifier when the controller JS has no Credentials block', async () => {
    const { calls } = fakeMyChart({
      loginPage: `${TOKEN_INPUT}<script src="/MyChart/scripts/loginpagecontroller.min.js"></script>`,
      controllerJs: 'function doLogin() { /* minified, no credentials block */ }',
    })
    await myChartUserPassLogin({ hostname: HOST, user: 'u', pass: 'p' })

    expect(Object.keys(postedCredentials(calls))).toEqual(['LoginIdentifier', 'Password'])
  })

  it('resolves a relative controller script against the instance hostname', async () => {
    const { calls } = fakeMyChart({
      loginPage: `${TOKEN_INPUT}<script src="/MyChart/scripts/loginpagecontroller.min.js?v=abc"></script>`,
    })
    await myChartUserPassLogin({ hostname: HOST, user: 'u', pass: 'p' })

    expect(calls.map((c) => c.url)).toContain(`https://${HOST}/MyChart/scripts/loginpagecontroller.min.js?v=abc`)
  })

  it('uses an absolute controller script URL as-is', async () => {
    const { calls } = fakeMyChart({
      loginPage: `${TOKEN_INPUT}<script src="https://cdn.example.com/loginpagecontroller.min.js"></script>`,
    })
    await myChartUserPassLogin({ hostname: HOST, user: 'u', pass: 'p' })

    expect(calls.map((c) => c.url)).toContain('https://cdn.example.com/loginpagecontroller.min.js')
  })
})

describe('credential encoding', () => {
  it('base64-encodes the username and password', async () => {
    const { calls } = fakeMyChart({})
    await myChartUserPassLogin({ hostname: HOST, user: 'testuser', pass: 'testpass123!' })

    const creds = postedCredentials(calls)
    expect(atob(creds.LoginIdentifier!)).toBe('testuser')
    expect(atob(creds.Password!)).toBe('testpass123!')
  })

  it('posts a StandardLogin payload with the CSRF token', async () => {
    const { calls } = fakeMyChart({})
    await myChartUserPassLogin({ hostname: HOST, user: 'u', pass: 'p' })

    const doLogin = calls.find((c) => c.url.includes('DoLogin'))!
    const params = new URLSearchParams(doLogin.body)
    expect(doLogin.method).toBe('POST')
    expect(params.get('__RequestVerificationToken')).toBe('tok123')
    expect(JSON.parse(params.get('LoginInfo')!).Type).toBe('StandardLogin')
  })

  it('round-trips passwords with special characters', async () => {
    const pass = 'p@$$w0rd!#%^&*()'
    const { calls } = fakeMyChart({})
    await myChartUserPassLogin({ hostname: HOST, user: 'u', pass })

    expect(atob(postedCredentials(calls).Password!)).toBe(pass)
  })

  it('encodes unicode credentials that plain btoa cannot handle', async () => {
    // b64EncodeUnicode percent-encodes first, so the decoded bytes are UTF-8.
    const user = 'user@例え.jp'
    const { calls } = fakeMyChart({})
    await myChartUserPassLogin({ hostname: HOST, user, pass: 'p' })

    const encoded = postedCredentials(calls).LoginIdentifier!
    expect(() => btoa(user)).toThrow()
    // UTF-8-aware base64 decode. Replaces the deprecated
    // decodeURIComponent(escape(atob(...))) trick — identical for valid UTF-8;
    // on malformed bytes the old form threw where this yields replacement
    // characters, and either way this assertion fails.
    expect(Buffer.from(encoded, 'base64').toString('utf8')).toBe(user)
  })
})

describe('the device-check interstitial', () => {
  // mychart.tgh.org answers /Authentication/SecondaryValidation with a shell
  // that only runs devicecheckcontroller.min.js, which redirects to the same
  // path with ?ranDeviceCheck=1 — in JS, so following HTTP redirects isn't
  // enough. Reading the shell as the challenge page is #670: no controller, no
  // delivery method, no masked contact, because none of them are on it.
  const SHELL = `<html><body>
    <script src="/MyChart/scripts/common/devicecheckcontroller.min.js"></script>
    </body></html>`
  const CHALLENGE = `<html><body>secondaryvalidationcontroller
    ${TOKEN_INPUT}
    <p>Enter the code we sent to ***-***-1234</p>
    </body></html>`

  it('asks for the challenge page itself, and reads delivery off that', async () => {
    const { calls } = fakeMyChart({
      doLogin: { body: SHELL, url: `https://${HOST}/MyChart/Authentication/SecondaryValidation` },
      secondaryValidationPage: CHALLENGE,
    })

    const result = await myChartUserPassLogin({ hostname: HOST, user: 'u', pass: SECRET_PASSWORD })

    expect(result.state).toBe('need_2fa')
    expect(result.twoFaDelivery?.method).toBe('sms')
    expect(result.twoFaDelivery?.contact).toBe('***-***-1234')
    expect(calls.some((c) => c.url.includes('ranDeviceCheck=1'))).toBe(true)
  })

  it('does not take the hop when the page carries the challenge as well', async () => {
    // Some instances load both scripts on the real page; the device check
    // having run is not a reason to go round again.
    const { calls } = fakeMyChart({
      doLogin: {
        body: CHALLENGE.replace('<html><body>', '<html><body><script src="devicecheckcontroller.min.js"></script>'),
        url: `https://${HOST}/MyChart/Authentication/SecondaryValidation`,
      },
    })

    const result = await myChartUserPassLogin({ hostname: HOST, user: 'u', pass: SECRET_PASSWORD })

    expect(result.state).toBe('need_2fa')
    expect(calls.some((c) => c.url.includes('ranDeviceCheck'))).toBe(false)
  })

  it('does not take the hop when the challenge page came back directly', async () => {
    const { calls } = fakeMyChart({
      doLogin: { body: CHALLENGE, url: `https://${HOST}/MyChart/Authentication/SecondaryValidation` },
    })

    const result = await myChartUserPassLogin({ hostname: HOST, user: 'u', pass: SECRET_PASSWORD })

    expect(result.state).toBe('need_2fa')
    expect(calls.some((c) => c.url.includes('ranDeviceCheck'))).toBe(false)
  })
})

describe('login response classification', () => {
  it('reports logged_in when the response is the MyChart home page', async () => {
    fakeMyChart({ doLogin: { body: HOME_PAGE } })
    const result = await myChartUserPassLogin({ hostname: HOST, user: 'u', pass: 'p' })
    expect(result.state).toBe('logged_in')
  })

  it('reports invalid_login on a "Login Failed" page', async () => {
    fakeMyChart({
      doLogin: { body: '<html><body>Login Failed: Invalid username or password</body></html>' },
    })
    const result = await myChartUserPassLogin({ hostname: HOST, user: 'u', pass: 'p' })
    expect(result.state).toBe('invalid_login')
    expect(result.error).toBe('Username or password is incorrect')
  })

  it('reports invalid_login on a "login unsuccessful" page', async () => {
    fakeMyChart({
      doLogin: { body: '<html><body>Your login unsuccessful. Please try again.</body></html>' },
    })
    const result = await myChartUserPassLogin({ hostname: HOST, user: 'u', pass: 'p' })
    expect(result.state).toBe('invalid_login')
  })

  it('reports invalid_login when only the response URL signals failure', async () => {
    fakeMyChart({
      doLogin: { body: '<html><body>Try again</body></html>', url: `https://${HOST}/MyChart/Authentication/LoginFailed` },
    })
    const result = await myChartUserPassLogin({ hostname: HOST, user: 'u', pass: 'p' })
    expect(result.state).toBe('invalid_login')
  })

  it('does not false-positive on an ordinary logged-in page', async () => {
    fakeMyChart({
      doLogin: { body: '<html><body>MD_HOME_INDEX<p>Secondary information about your account</p></body></html>' },
    })
    const result = await myChartUserPassLogin({ hostname: HOST, user: 'u', pass: 'p' })
    expect(result.state).toBe('logged_in')
  })

  it('reports an error when the login lands on an unrecognized page', async () => {
    fakeMyChart({ doLogin: { body: '<html><body>Something else entirely</body></html>' } })
    const result = await myChartUserPassLogin({ hostname: HOST, user: 'u', pass: 'p' })
    expect(result.state).toBe('error')
    expect(result.error).toBe('Login failed: ended up on an unexpected page')
  })

  it('requests 2FA when the response is the secondary validation page', async () => {
    const { calls } = fakeMyChart({
      doLogin: {
        body: `<html><body><div data-controller="secondaryvalidationcontroller">
          <input name="__RequestVerificationToken" value="2fa_token_123" />
          <button>Email to me</button>
        </div></body></html>`,
      },
    })
    const result = await myChartUserPassLogin({ hostname: HOST, user: 'u', pass: 'p' })
    expect(result.state).toBe('need_2fa')
    expect(result.twoFaDelivery?.method).toBe('email')

    // The page offers email only, so the scraper must ask for the email delivery method.
    const sendCode = calls.find((c) => c.url.includes('SendCode'))!
    expect(sendCode.body).toContain('deliveryMethodEmail=true')
  })

  it('falls back to SMS delivery when the 2FA page only offers a text message', async () => {
    fakeMyChart({
      doLogin: {
        body: `<html><body><div data-controller="secondaryvalidationcontroller">
          <input name="__RequestVerificationToken" value="2fa_token_123" />
          <button>Text to my phone</button>
          <p>We've sent a security code to ***-***-1234.</p>
        </div></body></html>`,
      },
    })
    const result = await myChartUserPassLogin({ hostname: HOST, user: 'u', pass: 'p' })
    expect(result.state).toBe('need_2fa')
    expect(result.twoFaDelivery?.method).toBe('sms')
    expect(result.twoFaDelivery?.contact).toBe('***-***-1234')
  })

  it('errors when the 2FA page has no CSRF token to continue with', async () => {
    fakeMyChart({
      doLogin: { body: '<html><body>secondaryvalidationcontroller</body></html>' },
    })
    const result = await myChartUserPassLogin({ hostname: HOST, user: 'u', pass: 'p' })
    expect(result.state).toBe('error')
    expect(result.error).toBe('could not find request verification token')
  })

  // The controller is lowercased in the script URL and capitalised in the script
  // itself, and an instance carries one or the other. The check used to run
  // against the raw body, so a page that only names the class went unrecognised
  // unless the landing URL happened to say SecondaryValidation too.
  it('recognises the 2FA page when only the capitalised controller name is on it', async () => {
    fakeMyChart({
      doLogin: {
        body: `<html><body>
          <input name="__RequestVerificationToken" value="2fa_token_123" />
          <script>new SecondaryValidationController({ workflow: 1 });</script>
          <button>Email to me</button>
        </body></html>`,
        url: `https://${HOST}/MyChart/Authentication/Challenge`,
      },
    })
    const result = await myChartUserPassLogin({ hostname: HOST, user: 'u', pass: 'p' })
    expect(result.state).toBe('need_2fa')
    expect(result.twoFaDelivery?.method).toBe('email')
  })

  // A React-rendered 2FA page has no buttons and no paragraphs — the choice and
  // the masked contact are in the model JSON. This markup is modelled on that
  // shape, not captured from an instance; what it pins down is that the only
  // hint being inside a script still produces a delivery method, and one
  // SendCode rather than a walk through every shape.
  it('reads the delivery method out of an embedded model when the page has no buttons', async () => {
    const { calls } = fakeMyChart({
      doLogin: {
        body: `<html><body><div id="react-root"></div>
          <input name="__RequestVerificationToken" value="2fa_token_123" />
          <script>window.model = {"twoFactor":{"maskedPhone":"***-***-1234","workflow":1}};</script>
        </body></html>`,
        url: `https://${HOST}/MyChart/Authentication/SecondaryValidation`,
      },
    })
    const result = await myChartUserPassLogin({ hostname: HOST, user: 'u', pass: 'p' })
    expect(result.state).toBe('need_2fa')
    expect(result.twoFaDelivery?.method).toBe('sms')
    expect(result.twoFaDelivery?.contact).toBe('***-***-1234')

    const sendCodes = calls.filter((c) => c.url.includes('SendCode'))
    expect(sendCodes).toHaveLength(1)
    expect(sendCodes[0]!.body).toContain('deliveryMethodSMS=true')
  })

  it('tries the newer SMS shape before the legacy one', async () => {
    const { calls } = fakeMyChart({
      doLogin: {
        body: `<html><body>secondaryvalidationcontroller
          <input name="__RequestVerificationToken" value="2fa_token_123" />
          <button>Text to my phone</button>
        </body></html>`,
      },
      sendCodeOnlyAccepts: 'deliveryMethodEmail=false',
    })
    const result = await myChartUserPassLogin({ hostname: HOST, user: 'u', pass: 'p' })
    expect(result.twoFaDelivery?.method).toBe('sms')

    const bodies = calls.filter((c) => c.url.includes('SendCode')).map((c) => c.body)
    expect(bodies).toEqual([
      'deliveryMethodSMS=true&resendCode=false&workflow=1',
      'deliveryMethodEmail=false&resendCode=false&workflow=1',
    ])
  })

  // Every SendCode POST is a chance that the instance texts or emails the
  // person, so the walk must never send the same shape twice and must never
  // exceed the three shapes that exist. The previous code re-tried the detected
  // channel's shape inside the fallback: an SMS page refusing the legacy shape
  // got it posted twice, and an email page got the email shape posted twice.
  const detectionCases: Array<[string, string]> = [
    ['both channels', '<button>Email to me</button><button>Text to my phone</button>'],
    ['email only', '<button>Email to me</button>'],
    ['SMS only', '<button>Text to my phone</button>'],
    ['no channel named', '<p>Enter your code</p>'],
  ]

  for (const [label, choice] of detectionCases) {
    it(`never posts the same SendCode shape twice (${label})`, async () => {
      const { calls } = fakeMyChart({
        doLogin: {
          body: `<html><body>secondaryvalidationcontroller
            <input name="__RequestVerificationToken" value="2fa_token_123" />
            ${choice}
          </body></html>`,
        },
        // The worst case: nothing is accepted, so the walk runs to the end.
        sendCodeSucceeds: false,
      })
      await myChartUserPassLogin({ hostname: HOST, user: 'u', pass: 'p' })

      const bodies = calls.filter((c) => c.url.includes('SendCode')).map((c) => c.body)
      expect(new Set(bodies).size).toBe(bodies.length)
      expect(bodies.length).toBeLessThanOrEqual(3)
    })
  }

  // Every shape refused means no code was sent anywhere. Reporting SMS here —
  // which the old `else` branch did — sends a person to watch a phone that will
  // never buzz, so the result has to say nothing instead.
  it('reports no delivery method when every SendCode shape is refused', async () => {
    const { calls } = fakeMyChart({
      doLogin: {
        body: `<html><body>secondaryvalidationcontroller
          <input name="__RequestVerificationToken" value="2fa_token_123" />
          <button>Text to my phone</button>
        </body></html>`,
      },
      sendCodeSucceeds: false,
    })
    const result = await myChartUserPassLogin({ hostname: HOST, user: 'u', pass: 'p' })
    expect(result.state).toBe('need_2fa')
    expect(result.twoFaDelivery).toBeUndefined()

    // The detected channel's shapes, then the rest — each shape tried once.
    expect(calls.filter((c) => c.url.includes('SendCode'))).toHaveLength(3)
  })
})
