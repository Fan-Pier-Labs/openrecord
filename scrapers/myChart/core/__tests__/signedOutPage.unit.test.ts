// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import { describe, it, expect } from 'bun:test';
import { looksLikeSignedOutPage, SIGNED_OUT_URL_RE } from '../signedOutPage';

// `looksLikeSignedOutPage` decides whether a live session gets thrown away, so
// every marker it matches has to be one that never appears on a signed-in page.
// `isPrelogin` is the one that bites: it is a body class on the login page AND a
// field in the React routing JSON that signed-in pages embed, where it reads
// `"isPrelogin":false`. A bare substring match shipped once and read a live
// session as signed out (#613).

/**
 * A signed-in `/Home`, cut down to the part that matters: the routing JSON Epic
 * embeds under `EpicPx.ReactContext`. `mychart.tgh.org` carries `isPrelogin`
 * twice there, which is why both occurrences are here — a match that counted
 * occurrences rather than looking at where they are would still be wrong.
 */
const SIGNED_IN_HOME_WITH_ROUTING_JSON = `<!DOCTYPE html>
<html lang="en"><head><title>MyChart - Home</title></head>
<body class="md_home_index hasHeader">
  <div id="__CSRFContainer"><input name="__RequestVerificationToken" type="hidden" value="fake-csrf" /></div>
  <script>
    window.EpicPx = window.EpicPx || {};
    EpicPx.ReactContext = {"routing":{"isPrelogin":false,"activity":"home","basePath":"/MyChart/"},
      "shell":{"routing":{"isPrelogin":false,"navId":"home"}}};
  </script>
  <footer>MyChart&#174; licensed from Epic Systems Corporation</footer>
</body></html>`;

describe('looksLikeSignedOutPage', () => {
  it('does not read a signed-in page as signed out because its routing JSON names isPrelogin', () => {
    expect(SIGNED_IN_HOME_WITH_ROUTING_JSON).toContain('"isPrelogin":false');
    expect(looksLikeSignedOutPage(SIGNED_IN_HOME_WITH_ROUTING_JSON)).toBe(false);
  });

  it('still matches isPrelogin as a body class, in either quote style and among other classes', () => {
    expect(looksLikeSignedOutPage('<html><body class="isPrelogin">Login</body></html>')).toBe(true);
    expect(looksLikeSignedOutPage("<html><body class='loginPage isPrelogin hasHeader'></body></html>")).toBe(true);
    expect(looksLikeSignedOutPage('<html><body class="md_layout isPreloginBanner"></body></html>')).toBe(false);
  });

  it('matches the login page by its own markers', () => {
    expect(looksLikeSignedOutPage('<button>Login with passkey</button>')).toBe(true);
    expect(looksLikeSignedOutPage('<button>Sign in with Passkey</button>')).toBe(true);
    expect(looksLikeSignedOutPage('<a>Forgot login information?</a>')).toBe(true);
    expect(looksLikeSignedOutPage('<script src="/MyChart/…/loginpagecontroller.min.js"></script>')).toBe(true);
    expect(looksLikeSignedOutPage('<form action="/MyChart/Authentication/Login/DoLogin">')).toBe(true);
  });

  it('matches the URLs an expired session lands on', () => {
    expect(SIGNED_OUT_URL_RE.test('https://mychart.example.com/MyChart/Authentication/Login')).toBe(true);
    expect(SIGNED_OUT_URL_RE.test('https://mychart.example.com/custom/referringpage.asp?errorNamespace=AuthError')).toBe(true);
    expect(SIGNED_OUT_URL_RE.test('https://mychart.example.com/MyChart/Home')).toBe(false);
  });
});
