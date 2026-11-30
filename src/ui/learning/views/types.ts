import type { TraceEntry } from "../../../algorithms/types";
import type { LearnSettings, Session } from "../session";

export interface ViewCtx {
  session: Session;
  settings: LearnSettings;
  index: number;
  /** Index shown before this render; used to animate single forward steps only. */
  prevIndex: number;
  entry: TraceEntry | undefined;
}
