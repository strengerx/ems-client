export const labels = ["productive", "neutral", "unproductive", "unclassified"] as const;
export type Classification = typeof labels[number];
