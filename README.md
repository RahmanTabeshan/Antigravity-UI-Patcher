<div align="center">

# 🎨 Antigravity UI Patcher

### مدیریت هوشمند فونت‌های فارسی، اندازه، فاصله خطوط و راست‌چین در **Antigravity**

<p>
  <img src="https://img.shields.io/badge/%D9%81%D8%A7%D8%B1%D8%B3%DB%8C-%D9%81%D8%B9%D8%A7%D9%84-0ea5e9?style=for-the-badge" alt="فارسی فعال" />
  &nbsp;
  <a href="README.en.md">
    <img src="https://img.shields.io/badge/Language-English-1e293b?style=for-the-badge" alt="English Version" />
  </a>
  &nbsp;
  <a href="https://github.com/RahmanTabeshan/Antigravity-UI-Patcher/releases/latest">
    <img src="https://img.shields.io/badge/Download-Portable_ZIP-22c55e?style=for-the-badge" alt="دانلود نسخه Portable" />
  </a>
</p>

<p>
  <img src="https://img.shields.io/badge/Version-v1.9.2-38bdf8?style=flat-square" alt="Version v1.9.2" />
  <img src="https://img.shields.io/badge/Node.js-18+-22c55e?style=flat-square&logo=node.js&logoColor=white" alt="Node.js 18+" />
  <img src="https://img.shields.io/badge/Platform-Windows%20%7C%20macOS%20%7C%20Linux-64748b?style=flat-square" alt="Platforms" />
  <img src="https://img.shields.io/badge/License-MIT-f59e0b?style=flat-square" alt="License MIT" />
</p>

<br />

<img src="docs/gui-preview.png" alt="نمای رابط کاربری مدیریت فونت Antigravity" width="880" />

</div>

---

<div dir="rtl" align="right">

## ✨ امکانات کلیدی

- 🎯 **فونت سراسری + تنظیم اختصاصی گفتگو:** فونت انتخابی روی کل **Antigravity** اعمال می‌شود (بجز کد، ترمینال، ویرایشگر و آیکون‌ها)، اما اندازه (`8px` تا `72px`) و فاصله خط (`1.2` تا `2.4`) فقط روی پنجره گفتگو اعمال می‌شوند.
- ⚖️ **پیش‌نمایش و انتخاب زنده وزن:** نمایش و انتخاب وزن‌های واقعی (`Regular`، `Medium`، `SemiBold`، `Bold`) به‌صورت زنده داخل پیش‌نمایش گفتگو.
- ↔️ **جهت‌دهی جداگانه گفتگو و کادر چت:** انتخاب مستقل `پیش‌فرض`، `خودکار` یا `RTL` برای پنجره گفتگو و کادر تایپ چت، در حالی که کدها همیشه چپ‌چین می‌مانند.
- 🔄 **بررسی آپدیت و وضعیت اجرا:** تشخیص خودکار نیاز به پچ مجدد، بررسی نسخه جدید از GitHub Releases و جلوگیری از پچ هنگام باز بودن **Antigravity**.
- 🛡️ **پشتیبان‌گیری و بازگردانی (Restore):** ذخیره نسخه پشتیبان پیش از اعمال پچ و بازگردانی یک‌کلیکی به حالت اولیه.

<br />

> [!IMPORTANT]
> **توجه:** پس از هر بار به‌روزرسانی **Antigravity**، باید دوباره پچ را اجرا کنید.

</div>

---

<div dir="rtl" align="right">

## 🚀 پیش‌نیاز و اجرای سریع

> [!NOTE]
> **پیش‌نیاز اجباری:** برای اجرای این ابزار باید **[Node.js](https://nodejs.org/) (نسخه 18 یا بالاتر)** روی سیستم شما نصب باشد.

### 📦 روش ۱: استفاده از نسخه آماده (Portable ZIP)

*بدون نیاز به `npm install` یا اینترنت — همه پکیج‌های مورد نیاز از قبل آماده است.*

1. از نصب بودن **Node.js 18+** مطمئن شوید.
2. فایل `Antigravity-UI-Patcher-v...-portable.zip` را از [بخش Releases](https://github.com/RahmanTabeshan/Antigravity-UI-Patcher/releases/latest) دانلود و استخراج کنید.
3. **Antigravity** را ببندید.
4. روی `Antigravity-UI-Patcher.vbs` دابل‌کلیک کنید (یا `npm run gui` را بزنید).

### 💻 روش ۲: اجرا از سورس گیت‌هاب

*در صورت نصب نبودن پکیج مورد نیاز، برنامه قبل از پچ از شما اجازه نصب می‌گیرد.*

</div>

```bash
git clone https://github.com/RahmanTabeshan/Antigravity-UI-Patcher.git
cd Antigravity-UI-Patcher
npm install   # اختیاری
npm run gui
```

<div dir="rtl" align="right">

> در ویندوز می‌توانید مستقیم روی `Antigravity-UI-Patcher.vbs` دابل‌کلیک کنید.

</div>

---

<div dir="rtl" align="right">

## 🔤 فونت‌های همراه و افزودن فونت دلخواه

همه ۸ خانواده فونت موجود تحت لایسنس آزاد **SIL Open Font License 1.1** هستند:

<table dir="rtl" width="100%">
  <thead>
    <tr>
      <th align="right">فونت</th>
      <th align="right">وزن‌های موجود</th>
      <th align="right">سبک و کاربرد</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td align="right">⭐ <b>Vazirmatn</b></td>
      <td align="right"><code dir="ltr">400, 500, 600, 700</code></td>
      <td align="right">خوانا، استاندارد و متعادل برای رابط کاربری</td>
    </tr>
    <tr>
      <td align="right"><b>Estedad</b></td>
      <td align="right"><code dir="ltr">400, 500, 600, 700</code></td>
      <td align="right">مدرن و منظم برای متن و گفتگو</td>
    </tr>
    <tr>
      <td align="right"><b>IBMPlexSansArabic</b></td>
      <td align="right"><code dir="ltr">400, 500, 600, 700</code></td>
      <td align="right">ساختارمند، دقیق و هماهنگ با متون انگلیسی</td>
    </tr>
    <tr>
      <td align="right"><b>Mikhak</b></td>
      <td align="right"><code dir="ltr">400, 500, 600, 700</code></td>
      <td align="right">هندسی و معاصر برای متون فارسی</td>
    </tr>
    <tr>
      <td align="right"><b>NotoSansArabic</b></td>
      <td align="right"><code dir="ltr">400, 500, 600, 700</code></td>
      <td align="right">استاندارد بین‌المللی گوگل</td>
    </tr>
    <tr>
      <td align="right"><b>Sahel</b></td>
      <td align="right"><code dir="ltr">400, 600, 700</code></td>
      <td align="right">نرم و دوستانه برای مطالعه طولانی</td>
    </tr>
    <tr>
      <td align="right"><b>Samim</b></td>
      <td align="right"><code dir="ltr">400, 500, 700</code></td>
      <td align="right">ساده و روان با خوانایی بالا</td>
    </tr>
    <tr>
      <td align="right"><b>Shabnam</b></td>
      <td align="right"><code dir="ltr">400, 500, 700</code></td>
      <td align="right">جمع‌وجور و شفاف در اندازه‌های کوچک</td>
    </tr>
  </tbody>
</table>

<br />

> 💡 برای افزودن فونت دلخواه (مثلاً فونت دارای لایسنس شخصی)، فایل‌های `.ttf` یا `.otf` را داخل `fonts/<FontName>/` بگذارید و در رابط کاربری دکمه **«به‌روزرسانی»** را بزنید.

</div>

---

<details dir="rtl">
<summary><b>⌨️ راهنمای خط فرمان (CLI) و ساخت بسته Portable</b></summary>

<br />

```bash
# نمایش فونت‌ها و وزن‌های موجود
node font-patcher.js --list

# بررسی وضعیت پچ و باز بودن Antigravity
node font-patcher.js --status

# اعمال فونت، وزن، اندازه، فاصله خط و جهت خودکار
node font-patcher.js --font=Vazirmatn --weight=500 --size=15 --line-height=1.65 --rtl=auto --input-rtl=auto

# بازگردانی به حالت اولیه
node font-patcher.js --restore

# نمایش نسخه ابزار
node font-patcher.js --version

# نمایش راهنمای کامل گزینه‌ها
node font-patcher.js --help
```

### ساخت بسته آماده و اجرای تست‌ها

```bash
npm test
npm run build:portable
```

</details>

---

<div align="center">

کد منبع تحت لایسنس [MIT](LICENSE) منتشر شده است · فونت‌های همراه دارای لایسنس **SIL OFL 1.1** هستند

</div>
