# Multi-stage Dockerfile cho ứng dụng Next.js chạy song song LAN (192.168.1.168:3000) & Cloud
FROM node:22-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci --no-audit --no-fund

COPY . .

ARG NEXT_PUBLIC_SITE_URL="http://192.168.1.168:3000"
ARG NEXT_PUBLIC_LAN_PORTAL_URL="http://192.168.1.168:3000"
ARG NEXT_PUBLIC_LAN_DIEMDANH_URL="http://192.168.1.168:3001"
ENV NEXT_PUBLIC_SITE_URL=${NEXT_PUBLIC_SITE_URL}
ENV NEXT_PUBLIC_LAN_PORTAL_URL=${NEXT_PUBLIC_LAN_PORTAL_URL}
ENV NEXT_PUBLIC_LAN_DIEMDANH_URL=${NEXT_PUBLIC_LAN_DIEMDANH_URL}

RUN npm run build

FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

COPY --from=builder /app/package.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public

EXPOSE 3000
CMD ["npm", "run", "start"]
