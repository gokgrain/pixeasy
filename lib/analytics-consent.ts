export const measurementId = "G-ZWYP43FQK2";
export const consentKey = "pixeasy:analytics-consent:v1";
export const deniedConsent = {
  analytics_storage: "denied",
  ad_storage: "denied",
  ad_user_data: "denied",
  ad_personalization: "denied",
} as const;

export function analyticsUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.origin + url.pathname : "";
  } catch {
    return "";
  }
}
