# المرحلة الأولى: البناء (Build Stage)
FROM node:20-alpine AS build

# تحديد مجلد العمل داخل الحاوية
WORKDIR /app

# نسخ ملفات تعريف المكتبات أولاً (للاستفادة من الـ Cache)
COPY package*.json ./

# تثبيت المكتبات
RUN npm install

# نسخ باقي كود المشروع
COPY . .

# تحويل كود TypeScript إلى JavaScript
RUN npm run build

# المرحلة الثانية: التشغيل (Production Stage)
FROM node:20-alpine

WORKDIR /app

# نسخ ملفات التعريف فقط
COPY package*.json ./

# تثبيت المكتبات الخاصة بالتشغيل فقط (بدون الـ DevDependencies) لتوفير المساحة
RUN npm install --only=production

# نسخ الكود المترجم (dist) من مرحلة البناء
COPY --from=build /app/dist ./dist

# فتح المنفذ الذي يعمل عليه التطبيق
EXPOSE 5000

# أمر تشغيل التطبيق في وضع الـ Production
CMD ["node", "dist/main"]