export interface Sequence {
  id: string;
  name: string;
  data: string;  // ACGT nucleotides
  length: number;
}

export interface AlignmentResult {
  seq1: string;
  seq2: string;
  aligned1: string;  // with gaps '-'
  aligned2: string;
  score: number;
  identity: number;  // percentage
  gaps: number;
  algorithm: string;
}

export interface PhyloNode {
  name: string;
  branchLength: number;
  children: PhyloNode[];
  x?: number;
  y?: number;
}

export interface GCContent {
  window: number;
  position: number;
  gc: number;
}

export interface MutationHotspot {
  id: string;
  start: number;
  end: number;
  length: number;
  mismatchCount: number;
  gapCount: number;
  totalDiffs: number;
  diffRate: number;
  seq1Fragment: string;
  seq2Fragment: string;
  severity: 'high' | 'medium' | 'low';
}

export interface HotspotDetectionOptions {
  windowSize?: number;
  stepSize?: number;
  highThreshold?: number;
  mediumThreshold?: number;
  lowThreshold?: number;
  minMergeDistance?: number;
}

export interface HotspotAnalysisResult {
  hotspots: MutationHotspot[];
  totalPositions: number;
  totalMismatches: number;
  totalGaps: number;
  overallDiffRate: number;
  hotspotCount: number;
  highSeverityCount: number;
  mediumSeverityCount: number;
  lowSeverityCount: number;
}
