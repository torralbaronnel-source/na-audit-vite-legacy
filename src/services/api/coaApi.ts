/* COA integration layer.
   The COA website (coa.gov.ph) does not expose a CORS-open public API and
   blocks automated fetches, so Na-Audit NEVER attempts to scrape or proxy
   it. COA is reached as: (1) direct outbound links to the official Annual
   Audit Reports repository, and (2) structured data republished through the
   documented BetterGov API, which is derived from COA AFR volumes. */

import { GOV_SOURCES } from './governmentSources';

export const coaLinks = {
  home: GOV_SOURCES.coa.url,
  annualAuditReports: GOV_SOURCES.coa.aar,
};

export const COA_NOTE =
  'COA does not offer a browser-accessible API. Na-Audit links directly to the official COA repository and uses the BetterGov API (built from COA volumes) for structured, sourced data. No scraping, no proxy.';
