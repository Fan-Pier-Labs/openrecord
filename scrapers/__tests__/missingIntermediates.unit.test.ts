// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import { describe, it, expect } from 'bun:test'
import { X509Certificate } from 'crypto'
import * as tls from 'tls'
import { MISSING_INTERMEDIATES } from '../missingIntermediates'

/**
 * A certificate pasted here is trusted for every request the product makes, so
 * each one has to be what it claims: an intermediate CA that a root the
 * platform already trusts signed. A leaf or a self-signed root slipped into
 * this list would widen trust instead of completing a chain.
 */
describe('MISSING_INTERMEDIATES', () => {
  const roots = tls.rootCertificates.map((pem) => new X509Certificate(pem))

  it.each(MISSING_INTERMEDIATES.map((pem) => [new X509Certificate(pem).subject.split('\n').find((l) => l.startsWith('CN='))!, pem]))(
    '%s is a CA certificate signed by a bundled root',
    (_name, pem) => {
      const cert = new X509Certificate(pem)
      expect(cert.ca).toBe(true)
      expect(cert.subject).not.toBe(cert.issuer)
      const signers = roots.filter((root) => root.subject === cert.issuer && cert.verify(root.publicKey))
      expect(signers.length).toBeGreaterThan(0)
    },
  )
})
