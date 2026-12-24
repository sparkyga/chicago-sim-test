/** Whoever wants to know that somebody has rung the bell of the bridge tender at Cortland Street. */
export const rung: (() => void)[] = [];
/** The bridge is moving already, or something else goes on there: nothing to ring for. */
export const RINGS = { busy: false };
