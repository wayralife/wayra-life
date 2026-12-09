/**
 * UK carriers we know how to build a public tracking link for. "Other"
 * lets the admin paste a tracking URL by hand.
 */
export const CARRIERS = [
  "Royal Mail",
  "Parcelforce",
  "Evri",
  "DPD",
  "DHL",
  "UPS",
  "Yodel",
  "Other",
] as const;

export function trackingUrlFor(
  carrier: string | null,
  trackingNumber: string | null,
  customUrl?: string | null
): string | null {
  if (customUrl) return customUrl;
  if (!carrier || !trackingNumber) return null;
  const n = encodeURIComponent(trackingNumber.trim());

  switch (carrier) {
    case "Royal Mail":
      return `https://www.royalmail.com/track-your-item#/tracking-results/${n}`;
    case "Parcelforce":
      return `https://www.parcelforce.com/track-trace?trackNumber=${n}`;
    case "Evri":
      return `https://www.evri.com/track/parcel/${n}`;
    case "DPD":
      return `https://track.dpd.co.uk/parcels/${n}`;
    case "DHL":
      return `https://www.dhl.com/gb-en/home/tracking/tracking-parcel.html?submit=1&tracking-id=${n}`;
    case "UPS":
      return `https://www.ups.com/track?tracknum=${n}`;
    case "Yodel":
      return `https://www.yodel.co.uk/tracking/${n}`;
    default:
      return null;
  }
}
