/** Topics a customer must pick on the Support form (labels live in messages). */
export const SUPPORT_TOPICS = [
  "order",
  "product",
  "shipping",
  "returns",
  "wholesale",
  "other",
] as const;

export type SupportTopic = (typeof SUPPORT_TOPICS)[number];

/** English names, used in the ticket subject and the admin email. */
export const SUPPORT_TOPIC_NAMES: Record<SupportTopic, string> = {
  order: "Question about an order",
  product: "Question about a product",
  shipping: "Shipping & delivery",
  returns: "Cancel or return an order",
  wholesale: "Wholesale / partnership",
  other: "Something else",
};

/** Shortest message accepted, in characters. */
export const MESSAGE_MIN_LENGTH = 20;
