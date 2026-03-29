const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const DOWNLOAD_TIMEOUT_MS = 10000;

(async () => {
    let browser;
    try {
        console.log('Launching browser...');
        browser = await chromium.launch({ headless: true });

        const context = await browser.newContext();
        const page = await context.newPage();

        // Get the absolute path to index.html
        const filePath = `file://${path.resolve(__dirname, 'index.html')}`;

        console.log(`Navigating to ${filePath}...`);
        await page.goto(filePath);

        console.log('Waiting for jsPDF library to load...');
        await page.waitForFunction(() => window.jspdf !== undefined);

        console.log('Filling text area...');
        const textarea = await page.locator('#pdf-content');
        await textarea.fill('Hello, this is a test PDF generated from Playwright!');

        // Setup download listener before clicking
        const downloadPromise = page.waitForEvent('download', { timeout: DOWNLOAD_TIMEOUT_MS });

        console.log('Clicking generate button...');
        await page.locator('#generate-btn').click();

        console.log('Waiting for download...');
        const download = await downloadPromise;

        // Wait for the download process to complete
        const downloadPath = path.join(__dirname, 'document.pdf');
        await download.saveAs(downloadPath);

        console.log(`Downloaded to ${downloadPath}`);

        if (fs.existsSync(downloadPath)) {
            const stats = fs.statSync(downloadPath);
            if (stats.size > 0) {
                console.log(`SUCCESS: PDF file generated and saved correctly! Size: ${stats.size} bytes`);
            } else {
                console.error('ERROR: Downloaded file is empty.');
                process.exit(1);
            }
        } else {
            console.error('ERROR: File was not saved to disk.');
            process.exit(1);
        }

    } catch (error) {
        console.error('Test failed with error:', error);
        process.exit(1);
    } finally {
        if (browser) {
            console.log('Closing browser...');
            await browser.close();
        }
    }
})();
