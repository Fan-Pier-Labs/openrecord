// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * Provider details processor. Field decisions: this folder's README.
 *
 * The bio is the payload, so the scraper does not tolerate its failure: an
 * unknown id is MyChart's 500 and reaches the caller as an error, never as a
 * provider with every field empty.
 */

import { bodyOf, type RawResponse } from '../../core/rawResponse';
import type { Processor } from '../../processors/processor';
import { boolOrNull, list, rec, strings, textOrNull } from '../../processors/read';
import type { GetProviderBioPrivate } from '../careTeam/mychart.types';
import type { ProviderDetailsStandard } from './standardized.types';

export type { ProviderDetailsStandard, ProviderLicenseStandard, ProviderLocationStandard } from './standardized.types';

type Location = NonNullable<GetProviderBioPrivate['locations']>[number];
type License = NonNullable<GetProviderBioPrivate['licenses']>[number];

export const providerDetailsProcessor: Processor<ProviderDetailsStandard> = {
  standard(raw: RawResponse): ProviderDetailsStandard {
    const bio = rec<GetProviderBioPrivate>(bodyOf(raw, 'Providers/GetProviderBioPrivate'));
    return {
      name: textOrNull(bio.name),
      nameLastFirst: textOrNull(bio.nameLastFirst),
      credentials: textOrNull(bio.credentials),
      gender: textOrNull(bio.gender),
      specialties: strings(bio.specialties),
      npi: textOrNull(bio.npi),
      isInternal: boolOrNull(bio.isInternal),
      locations: list(bio.locations).map((value) => {
        const l = rec<Location>(value);
        return {
          name: textOrNull(l.name),
          address: strings(l.address),
          phoneNumber: textOrNull(l.phoneNumber),
          isInNetwork: boolOrNull(l.isInNetwork),
        };
      }),
      licenses: list(bio.licenses).map((value) => {
        const l = rec<License>(value);
        return { state: textOrNull(l.state), licenseNumber: textOrNull(l.licenseNumber) };
      }),
      photoUrl: textOrNull(bio.photoUrl),
      aboutMe: textOrNull(bio.aboutMe),
    };
  },

  concise(standard) {
    return {
      name: standard.name,
      credentials: standard.credentials,
      specialties: standard.specialties,
      npi: standard.npi,
      locations: standard.locations.map((l) => ({ name: l.name, address: l.address, phoneNumber: l.phoneNumber })),
    };
  },
};
