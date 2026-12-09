/* Official Philippine government sources linked from Na-Audit.
   These are outbound links only — Na-Audit does not proxy, scrape, or
   republish their services. */

export const GOV_SOURCES = {
  coa: {
    name: 'Commission on Audit (COA)',
    url: 'https://www.coa.gov.ph/',
    aar: 'https://www.coa.gov.ph/reports/annual-audit-reports/',
    description:
      'Constitutional audit body. Publisher of Annual Audit Reports and Annual Financial Reports — the authoritative source for every record on Na-Audit.',
  },
  dbm: { name: 'Department of Budget and Management', url: 'https://www.dbm.gov.ph/' },
  foi: { name: 'Freedom of Information Philippines', url: 'https://www.foi.gov.ph/' },
  philgeps: { name: 'PhilGEPS', url: 'https://www.philgeps.gov.ph/' },
  bettergov: {
    name: 'BetterGov.ph — COA LGU Financial Statements API',
    url: 'https://audits.bettergov.ph/',
    docs: 'https://audits.bettergov.ph/docs',
    apiBase: 'https://audits.bettergov.ph/api/v1',
    description:
      'Public, read-only, CORS-open REST API over COA Annual Financial Reports on Philippine LGUs (CY 2002–2025), with itemised COA findings for CY 2017–2025.',
  },
} as const;
