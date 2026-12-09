// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * What `get_provider_details` returns: the standard object the processor
 * builds from `GetProviderBioPrivate`. MyChart's own shape is
 * `GetProviderBioPrivate` in `../careTeam/mychart.types.ts`.
 */

interface ProviderLocationStandard {
  name: string | null;
  /** One line per entry: street, then city/state/zip. */
  address: string[];
  phoneNumber: string | null;
  isInNetwork: boolean | null;
}

interface ProviderLicenseStandard {
  state: string | null;
  licenseNumber: string | null;
}

export interface ProviderDetailsStandard {
  name: string | null;
  nameLastFirst: string | null;
  /** "MD", "MD, PhD". */
  credentials: string | null;
  gender: string | null;
  specialties: string[];
  /** Plain digits; `""` is MyChart's "none" (nurses, medical assistants, a payer). */
  npi: string | null;
  isInternal: boolean | null;
  locations: ProviderLocationStandard[];
  licenses: ProviderLicenseStandard[];
  /** A portal path or an absolute URL on the instance; fetch it with get_provider_photo. */
  photoUrl: string | null;
  aboutMe: string | null;
}
