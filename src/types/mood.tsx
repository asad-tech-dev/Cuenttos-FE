export type Mood = {
  id: number;
  title: string;
  /** Pale background colour. */
  color: string;
  /** Dot on mood pills. Absent on older API responses. */
  accentColor?: string;
  /** Text on top of `color`. Absent on older API responses. */
  textColor?: string;
};
