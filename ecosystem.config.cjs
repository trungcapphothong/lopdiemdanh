/**
 * Cấu hình PM2 chạy song song ứng dụng Điểm danh QR trên máy chủ phòng máy (http://192.168.1.168:3001)
 * Sử dụng:
 *   npm install && npm run build
 *   pm2 start ecosystem.config.cjs
 *   pm2 save
 */
module.exports = {
  apps: [
    {
      name: "lopdiemdanh-lan",
      script: "npm",
      args: "run start:lan",
      env: {
        NODE_ENV: "production",
        NEXT_PUBLIC_SITE_URL: "http://192.168.1.168:3001",
        NEXT_PUBLIC_LAN_PORTAL_URL: "http://192.168.1.168:3000",
      },
      autorestart: true,
      max_memory_restart: "400M",
    },
  ],
};
