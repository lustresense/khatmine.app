/**
 * Puppeteer Test Renderer untuk Khatmine Template
 * 
 * Usage:
 *   npm install puppeteer
 *   node render.js
 */

const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');

const TEMPLATE_PATH = path.join(__dirname, 'templates', 'template-v2.html');
const OUTPUT_DIR = path.join(__dirname, 'outputs');

// Ensure output directory exists
if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

/**
 * Render template dengan Puppeteer
 */
async function renderTemplate(theme = 'blue', quote = 'Ini adalah quote contoh') {
    let browser;
    try {
        browser = await puppeteer.launch({
            headless: 'new',
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });

        const page = await browser.newPage();

        // Set viewport ke ukuran yang diinginkan
        // deviceScaleFactor: 2 untuk high DPI
        await page.setViewport({
            width: 1080,
            height: 1350,
            deviceScaleFactor: 2
        });

        // Load HTML template via file:// URL untuk lebih reliable
        const fileUrl = 'file://' + path.resolve(TEMPLATE_PATH).replace(/\\/g, '/');
        await page.goto(fileUrl, {
            waitUntil: 'networkidle0'
        });

        // Set tema dan quote via direct DOM manipulation (lebih reliable)
        await page.evaluate(({ theme, quote }) => {
            // Get elements
            const canvas = document.getElementById('canvas');
            const quoteText = document.getElementById('quoteText');
            const header = document.querySelector('.header');
            const footer = document.querySelector('.footer');
            const bgLayer = document.querySelector('.bg-layer');

            // Set tema by changing class
            const themeClass = theme === 'white' ? 'white' : 'blue';
            
            // Remove old classes
            ['blue', 'white'].forEach(cls => {
                canvas.classList.remove(cls);
                header.classList.remove(cls);
                footer.classList.remove(cls);
                bgLayer.classList.remove(cls);
            });
            
            // Add new classes
            canvas.classList.add(themeClass);
            header.classList.add(themeClass);
            footer.classList.add(themeClass);
            bgLayer.classList.add(themeClass);

            // Set teks
            quoteText.textContent = quote;
        }, { theme, quote });

        // Wait untuk memastikan semua styling ter-apply
        await page.waitForTimeout(500);

        // Screenshot
        const filename = `output_${theme}_${Date.now()}.png`;
        const filepath = path.join(OUTPUT_DIR, filename);

        await page.screenshot({
            path: filepath,
            type: 'png'
        });

        console.log(`✓ Rendered: ${filepath}`);
        return filepath;

    } catch (error) {
        console.error('Error rendering template:', error);
        throw error;
    } finally {
        if (browser) {
            await browser.close();
        }
    }
}

/**
 * Test dengan berbagai kombinasi
 */
async function runTests() {
    console.log('🚀 Starting Khatmine Template Render Tests...\n');

    const testCases = [
        {
            theme: 'blue',
            quote: 'Sesungguhnya dengan kesulitan itu ada kemudahan'
        },
        {
            theme: 'blue',
            quote: 'Maka nikmat Tuhan manakah yang kamu dustakan?'
        },
        {
            theme: 'white',
            quote: 'Al-Quran dan Sunnah adalah panduan hidup'
        },
        {
            theme: 'white',
            quote: 'Menuntut ilmu adalah kewajiban setiap Muslim'
        }
    ];

    for (const testCase of testCases) {
        console.log(`📝 Rendering [${testCase.theme.toUpperCase()}]: "${testCase.quote}"`);
        try {
            await renderTemplate(testCase.theme, testCase.quote);
        } catch (error) {
            console.error(`  ✗ Failed: ${error.message}`);
        }
        console.log();
    }

    console.log('✅ All tests completed!');
    console.log(`📁 Output files saved to: ${OUTPUT_DIR}`);
}

// Run tests if executed directly
if (require.main === module) {
    runTests().catch(error => {
        console.error('Fatal error:', error);
        process.exit(1);
    });
}

module.exports = { renderTemplate };
