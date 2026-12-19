export type EventKind = 'start' | 'compare' | 'check' | 'fallback' | 'advance' | 'write' | 'move' | 'match' | 'done';
export interface Step {
  kind: EventKind;
  i: number;
  j: number;
  line: number;
  next: (number | null)[];
  comparisons: number;
  matches: number[];
  alignment: number;
  visited: number[];
  repeated: number;
  note: string;
  equal?: boolean;
  from?: number;
  lookup?: number;
  matchedEnd?: number;
}
export interface Trace {
  steps: Step[];
  next: number[];
  matches: number[];
  comparisons: number;
  preprocessing: number;
}
