/* Na-Audit domain types — shaped from the BetterGov.ph COA LGU Financial
   Statements API (https://audits.bettergov.ph/docs). Fields the API does not
   publish are intentionally absent; they are never synthesised. */

export type LguType = 'province' | 'city' | 'municipality';

export interface LguSummary {
  slug: string;
  type: LguType;
  name: string;
  province: string | null;
  region: string;
  psgc_code?: string;
  income_class: string | null;
  city_class?: string | null;
  island_group?: string;
  population_ref: number | null;
  latest_year: number;
  latest_assets_php: number | null;
  latest_liabilities_php?: number | null;
  latest_equity_php?: number | null;
  latest_revenue_php: number | null;
  latest_expenses_php?: number | null;
  latest_surplus_php?: number | null;
  assets_per_capita_php?: number | null;
  revenue_per_capita_php?: number | null;
  latest_opinion: string | null;
  latest_findings_count: number | null;
  years_reported: number | null;
  assets_cagr_pct?: number | null;
  url?: string;
}

export interface AuditFindingRaw {
  cat: string;
  text: string;
  amt: number | null;
  pg: number | null;
}

export interface AuditOpinionYear {
  fy: number;
  opinion: string;
  rawOpinion?: string;
  sourceFile?: string;
  sourcePage?: number | null;
  findings: AuditFindingRaw[];
}

/** Normalised finding used across Findings / Recommendations / Timeline. */
export interface AuditFinding {
  /** Stable client-side reference: slug + fy + index inside that year's opinion. */
  id: string;
  slug: string;
  agencyName: string;
  fy: number;
  category: string;
  text: string;
  amount: number | null;
  page: number | null;
  sourceFile: string | null;
  opinion: string;
}

/** Recommendation tracking state. The BetterGov API publishes opinions and
 *  itemised findings (CY 2017–2025) but NOT recommendation implementation
 *  status — so Na-Audit never assigns one without documentation. */
export type ImplementationStatus =
  | 'Reported Implemented'
  | 'Partially Implemented'
  | 'Validated Implemented'
  | 'Not Implemented'
  | 'For Verification'
  | 'Not Available in API';
export type EvidenceStatus =
  | 'COA-Validated'
  | 'Agency-Reported'
  | 'Source Document Only'
  | 'Not Available';

export interface LguProfile {
  slug: string;
  type: LguType;
  name: string;
  province?: string;
  region: string;
  psgc?: string;
  incomeClass?: string | null;
  cityClass?: string | null;
  islandGroup?: string;
  pop2024?: number | null;
  assets_cagr_pct?: number;
}

export interface TimelineYear {
  fy: number;
  std?: string;
  submitted?: number;
  assets?: number | null;
  liabilities?: number | null;
  equity?: number | null;
  revenue?: number | null;
  expenses?: number | null;
  surplus?: number | null;
  cashEnd?: number | null;
  sourceFile?: string;
  sourcePage?: number | null;
}

export interface ReconstructedStatement {
  fiscal_year: number;
  accounting_standard?: string;
  reported_unit?: string;
  has_submitted_fs?: boolean;
  statement_of_financial_position?: {
    assets_php?: number | null;
    liabilities_php?: number | null;
    equity_php?: number | null;
    assets_yoy_pct?: number | null;
    equity_yoy_pct?: number | null;
  };
  statement_of_financial_performance?: {
    revenue_php?: number | null;
    expenses_php?: number | null;
    surplus_deficit_php?: number | null;
    revenue_yoy_pct?: number | null;
    surplus_yoy_pct?: number | null;
  };
  statement_of_cash_flows?: {
    cash_beginning_php?: number | null;
    net_cash_flow_php?: number | null;
    cash_ending_php?: number | null;
  };
  audit_opinion?: {
    fy: number;
    opinion: string;
    rawOpinion?: string;
    sourceFile?: string;
    sourcePage?: number | null;
    findings?: AuditFindingRaw[];
  };
  equation_checks?: Record<string, number | null>;
}

export interface LguDossier {
  profile: LguProfile;
  reconstructed_statement?: ReconstructedStatement;
  per_capita_metrics?: {
    reference_population?: number | null;
    assets_per_capita_php?: number | null;
    revenue_per_capita_php?: number | null;
    expenses_per_capita_php?: number | null;
    debt_to_assets_pct?: number | null;
    peer_benchmark_group?: string;
    peer_benchmark?: { count?: number; medianAssetsPc?: number; medianRevPc?: number; medianDebtRatio?: number };
  };
  timeline_financials?: TimelineYear[];
  audit_opinions?: AuditOpinionYear[];
  audit_findings_summary?: {
    total_findings?: number;
    years_with_findings?: number[];
    latest_year_with_findings?: number | null;
  };
  barangay_aggregates?: unknown[];
}

export interface DossierEnvelope {
  meta: {
    slug: string;
    url?: string;
    inspected_year?: number;
    years_available?: number[];
    source_file?: string;
    source_page?: number | null;
    disclaimer?: string;
  };
  data: LguDossier;
}

export interface TierRollup {
  lguCount?: number;
  submittedCount?: number;
  assets?: number;
  liabilities?: number;
  equity?: number;
  revenue?: number;
  expenses?: number;
  surplus?: number;
  cashEnd?: number;
}

export interface YearSummary {
  year: number;
  std?: string;
  all?: TierRollup;
  province?: TierRollup;
  city?: TierRollup;
  municipality?: TierRollup;
  barangay?: TierRollup & { parentCount?: number; totalBrgys?: number; withFs?: number };
}

export interface FindingsSummary {
  totalFindings: number;
  yearsCovered: number[];
  lguCountWithFindings: number;
  byCategory: { category: string; count: number }[];
  byYear: { year: number; count: number }[];
}

export interface OverviewData {
  years?: number[];
  latestYear?: number;
  entityCount?: number;
  nationalByYear?: YearSummary[];
  regionsMeta?: RegionMeta[];
  opinionsByYear?: OpinionYearRow[];
  findingsSummary?: FindingsSummary;
  highlights?: {
    topProvinces?: HighlightLgu[];
    topCities?: HighlightLgu[];
    topMunicipalities?: HighlightLgu[];
    topPerCapita?: (HighlightLgu & { assetsPerCapita?: number; revenuePerCapita?: number })[];
  };
}

export interface HighlightLgu {
  slug: string;
  name: string;
  province?: string;
  region?: string;
  type?: string;
  incomeClass?: string;
  pop?: number;
  assets?: number;
  revenue?: number;
  equity?: number;
  opinion?: string;
}

export interface OpinionYearRow {
  year: number;
  total: number;
  Unmodified?: number;
  Qualified?: number;
  Adverse?: number;
  Disclaimer?: number;
  'Not Audited'?: number;
}

export interface RegionMeta {
  code: string;
  name: string;
  shortName?: string;
  islandGroup?: string;
  latestLguCount?: number;
  latestAssets?: number;
  latestRevenue?: number;
  latestEquity?: number;
  unmodifiedRate2025?: number;
}

export interface CompareData {
  summaries: (LguSummary & {
    snapshot_year?: number;
    assets_php?: number | null;
    revenue_php?: number | null;
    expenses_php?: number | null;
    surplus_php?: number | null;
    assets_per_capita_php?: number | null;
    revenue_per_capita_php?: number | null;
    assets_cagr_pct?: number | null;
    latest_opinion?: string | null;
  })[];
  series_by_year: Record<string, number | string>[];
}

export interface SourcesData {
  years_covered?: number[];
  entity_count?: number;
  r2_origin?: string;
  accounting_eras?: { era: string; standard: string; source: string; unit: string; notes: string }[];
  psgc_enrichment?: Record<string, string>;
  r2_archives?: { sqlite_database?: string; csv_exports?: string[]; manifests?: string[] };
}
