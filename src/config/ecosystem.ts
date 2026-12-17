export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://lopdiemdanh.vercel.app";

export const IS_LOCAL_LAN =
  SITE_URL.includes("192.168.") ||
  SITE_URL.includes("localhost") ||
  SITE_URL.includes("127.0.0.1");

const DEFAULT_LAN_PORTAL =
  process.env.NEXT_PUBLIC_LAN_PORTAL_URL || "http://192.168.1.168:3000";

const DEFAULT_CLOUD_PORTAL =
  process.env.NEXT_PUBLIC_PORTAL_URL || "https://thaydieppro.vercel.app/";

export const ECOSYSTEM_LINKS = {
  portal: IS_LOCAL_LAN ? DEFAULT_LAN_PORTAL : DEFAULT_CLOUD_PORTAL,
  diemdanh: SITE_URL,
  tinhoc: "https://montinhoc.vercel.app",
  clb: "https://caulacbotinhoc.vercel.app",
} as const;

/**
 * Tự động nhận diện khi chạy trên LAN phòng máy (http://192.168.1.168:3001)
 * để nút quay về cổng chính trỏ sang http://192.168.1.168:3000 thay vì cần Internet.
 */
export function resolvePortalUrl(): { url: string; label: string; isLan: boolean } {
  if (typeof window !== "undefined") {
    const host = window.location.hostname;
    if (host.startsWith("192.168.") || host.startsWith("10.")) {
      return {
        url: `http://${host}:3000`,
        label: `${host}:3000 (LAN)`,
        isLan: true,
      };
    }
    if (host === "localhost" || host === "127.0.0.1") {
      return {
        url: "http://localhost:3000",
        label: "localhost:3000 (LAN)",
        isLan: true,
      };
    }
  }

  return {
    url: ECOSYSTEM_LINKS.portal,
    label: IS_LOCAL_LAN ? "192.168.1.168:3000 (LAN)" : "thaydieppro.vercel.app",
    isLan: IS_LOCAL_LAN,
  };
}
