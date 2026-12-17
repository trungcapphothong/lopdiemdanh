export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://thaydiepro.vercel.app";

export const IS_LOCAL_LAN =
  SITE_URL.includes("192.168.") ||
  SITE_URL.includes("localhost") ||
  SITE_URL.includes("127.0.0.1");

export const ECOSYSTEM_LINKS = {
  home: SITE_URL,
  portal: IS_LOCAL_LAN
    ? process.env.NEXT_PUBLIC_LAN_PORTAL_URL || "http://192.168.1.168:3000"
    : "https://thaydiepro.vercel.app",
  diemdanh: IS_LOCAL_LAN
    ? process.env.NEXT_PUBLIC_LAN_DIEMDANH_URL || "http://192.168.1.168:3001"
    : "https://lopdiemdanh.vercel.app",
  tinhoc: "https://montinhoc.vercel.app",
  clb: "https://caulacbotinhoc.vercel.app",
} as const;

/**
 * Tự động nhận diện môi trường LAN (192.168.* / localhost) ngay trên trình duyệt
 * khi chạy song song trên máy chủ phòng máy.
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
    label: IS_LOCAL_LAN ? "192.168.1.168:3000 (LAN)" : "thaydiepro.vercel.app",
    isLan: IS_LOCAL_LAN,
  };
}
