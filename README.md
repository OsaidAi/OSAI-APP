# OSAI

نظام تشغيل شخصي بالعربية: يومك ومهامك ومالك وصحتك ومشاريعك في مكان واحد. تطبيق ويب يعمل على الجوال واللابتوب، وبلا إنترنت.

- البنية وقواعد العمل: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
- مراجعة المتطلبات: [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md)
- الحالة وما ينقص: [docs/PROJECT_STATE.md](docs/PROJECT_STATE.md)
- الاختبارات: `node --test`

الخطوط Alexandria وIBM Plex Sans Arabic برخصة SIL OFL، ونصها في مجلد `fonts/`.

## رتّب

منظّم شخصي مستقل في مجلد [`rattib/`](rattib/): اليوم، الجدول، المال، الاشتراكات، المهام. `logic.js` للحسابات و`app.js` للواجهة. بيانات المستخدم على جهازه فقط ولا تُكتب في المستودع.
