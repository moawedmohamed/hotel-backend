# 1. Stage: Development & Build
FROM node:20-alpine AS build
WORKDIR /app

# نسخ ملفات التعريف أولاً لضمان استخدام الـ Cache
COPY package*.json ./
RUN npm install

# نسخ الكود وعمل البناء
COPY . .
RUN npm run build

# تنظيف الـ node_modules لتبقى فقط حزم الـ Production
# هذا السطر سيوفر عليك عمل install جديد في المرحلة القادمة
RUN npm prune --production

# 2. Stage: Final Production Image
FROM node:20-alpine
WORKDIR /app

# انسخ الحزم الجاهزة (Production فقط) من مرحلة الـ build
COPY --from=build /app/node_modules ./node_modules
# انسخ الكود المترجم
COPY --from=build /app/dist ./dist
# انسخ package.json للطوارئ (اختياري)
COPY package.json ./

EXPOSE 5000

CMD ["node", "dist/main.js"]