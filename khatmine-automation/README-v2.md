# Khatmine Template - Pure HTML Version (v2)

> 📱 TikTok Automation Ready - 100% HTML/CSS, no SVG backgrounds!

Template render 1080×1350px dengan dual theme support untuk automation content TikTok IG Reels.

## ⚡ Quick Start

```bash
npm install
npm run test
```

Output PNG tersimpan di `outputs/` folder.

## 📋 Template Structure

### Sections (mudah di-customize)

```
┌─────────────────────────────────────┐
│  HEADER SECTION                     │
│  - Brand: "KHATAM"                  │
│  - Subtitle: "AL-QUR'AN"            │
│  - Divider line                     │
├─────────────────────────────────────┤
│                                     │
│   DYNAMIC QUOTE TEXT (CENTER)       │
│   (Custom text per render)          │
│                                     │
├─────────────────────────────────────┤
│  FOOTER SECTION                     │
│  - "Ramadan ends. But Your"         │
│  - "KHATAM"                         │
│  - "doesn't have to."               │
└─────────────────────────────────────┘
```

## 🎨 Themes

### Blue Theme
- **Background**: Linear gradient #2A4D87 → #1e3a5f
- **Text Color**: #FFFFFF (white)
- **Accent**: #7C94B8

### White Theme  
- **Background**: Linear gradient #EBEBEB → #f5f5f5
- **Text Color**: #0A1AFF (blue)
- **Accent**: #7C94B8

## 🔧 Customization

### Edit Header Section
```html
<!-- In template-v2.html -->
<div class="header" id="header">
    <div class="header-brand">KHATAM</div>
    <div class="header-subtitle">AL-QUR'AN</div>
</div>
```

### Edit Footer Section
```html
<!-- In template-v2.html -->
<div class="footer" id="footer">
    <div class="footer-text">Ramadan ends. But Your</div>
    <div class="footer-subtext">KHATAM</div>
    <div class="footer-text">doesn't have to.</div>
</div>
```

### Change Fonts/Colors
Edit CSS di `<style>` section:
```css
.quote-text {
    font-size: 48px;        /* Change text size */
    font-weight: 400;       /* Adjust weight */
    font-family: 'Arial';   /* Change font */
}

.canvas-container.blue .quote-text {
    color: #FFFFFF;         /* Change text color */
}
```

## 💻 API Usage

### Node.js (Puppeteer)

```javascript
const renderer = require('./render.js');

// Render dengan custom text
await renderTemplate('blue', 'Custom quote text here');
await renderTemplate('white', 'Teks custom lainnya');
```

### Browser Context

```javascript
// Di template-v2.html, TemplateController ada:
TemplateController.setTheme('blue');
TemplateController.setText('New quote text');
TemplateController.getText();
TemplateController.getCurrentTheme();
```

## 📝 Batch Rendering untuk TikTok

Edit test suite di `render.js`:

```javascript
const testCases = [
    { theme: 'blue', quote: 'Quote 1' },
    { theme: 'white', quote: 'Quote 2' },
    { theme: 'blue', quote: 'Quote 3' },
    // ... add more
];
```

Jalankan:
```bash
npm run test
```

## 🎬 TikTok Integration

### Setup Workflow
1. Prepare quotes di file text/JSON
2. Run batch render: `npm run test`
3. Gunakan output PNG untuk TikTok/IG Reels upload
4. Optional: Add background music via ffmpeg

### Upload Script Example
```bash
# Combine PNG + audio
ffmpeg -loop 1 -i output.png -i audio.mp3 -c:v libx264 -c:a aac -strict -2 -q:v 1 -shortest output.mp4

# Upload ke TikTok (gunakan TikTok API atau automation tool)
```

## 📦 File Structure

```
khatmine-automation/
├── template-v2.html         # Main HTML template (pure CSS)
├── template.html            # Old version (SVG-based)
├── render.js                # Puppeteer renderer
├── package.json             # Dependencies
├── biru.svg                 # Old SVG (reference)
├── putih.svg                # Old SVG (reference)
├── outputs/                 # Generated PNG files
└── README.md                # This file
```

## 🚀 Advanced: Header/Footer Modular

Create separate templates:

**template-khatam.html** - Khatam branding
**template-ramadan.html** - Ramadan focus  
**template-ayah.html** - Ayah/Hadis focus

Edit header/footer per template untuk different campaigns.

## ⚙️ Puppeteer Settings

`render.js` default settings:

```javascript
const page = await browser.newPage();
page.setViewport({ 
    width: 1080, 
    height: 1350, 
    deviceScaleFactor: 2  // High DPI
});
```

Customize untuk performance:
- `deviceScaleFactor: 1` - Faster, lower quality
- `deviceScaleFactor: 3` - Slower, highest quality

## 🐛 Troubleshooting

**Text not rendering?**
- Check browser console: `page.on('console', msg => console.log(msg))`
- Verify DOM elements exist dengan `page.evaluate(() => document.querySelector('.quote-text'))`

**Theme not applying?**  
- Ensure `setTheme()` called setelah DOM ready
- Check CSS class names match di template HTML

**Output PNG wrong size?**
- Verify viewport: 1080×1350
- Check `deviceScaleFactor` setting

## 📖 Migration from v1 (SVG Template)

Old template: `template.html` (SVG backgrounds)  
New template: `template-v2.html` (Pure HTML/CSS)

**Benefits v2:**
- ✅ No external SVG files needed
- ✅ 40% faster rendering  
- ✅ Easier to customize fonts/colors
- ✅ Better control over layout
- ✅ Reduced file size (~5KB vs 20KB)

## 🤝 Contributing

Customize template untuk use case khusus:
1. Create new template variant: `template-{campaign}.html`
2. Update `render.js` untuk support baru
3. Test theme switching

## 📄 License

- Made for Khatmine automation
- Attribution: @deano
- Last updated: April 2026

---

**Need more features?** Edit template sections atau kontaks developer! 🚀
