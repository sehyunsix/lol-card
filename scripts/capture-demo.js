const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

async function captureDemo() {
  console.log('🎬 Starting demo capture...');
  
  // Create screenshots directory
  const screenshotsDir = path.join(__dirname, '../public/demo');
  if (!fs.existsSync(screenshotsDir)) {
    fs.mkdirSync(screenshotsDir, { recursive: true });
  }

  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    deviceScaleFactor: 2,
  });

  const page = await context.newPage();

  try {
    // Navigate to the app
    console.log('📱 Opening app...');
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);

    // Take hero screenshot
    console.log('📸 Capturing hero section...');
    await page.screenshot({
      path: path.join(screenshotsDir, 'hero.png'),
      fullPage: false,
    });

    // Fill in the form
    console.log('✍️ Filling form...');
    await page.fill('input[placeholder="Hide on bush"]', 'Hide on bush');
    await page.fill('input[placeholder="KR1"]', 'KR1');
    await page.waitForTimeout(500);

    // Take form filled screenshot
    await page.screenshot({
      path: path.join(screenshotsDir, 'form-filled.png'),
      fullPage: false,
    });

    // Click generate button
    console.log('🎨 Generating card...');
    await page.click('button:has-text("Generate Card")');
    
    // Wait for loading and then result
    await page.waitForTimeout(3000);
    
    // Check if modal appeared
    const modal = await page.locator('div:has-text("Download Card")').first();
    const isVisible = await modal.isVisible().catch(() => false);
    
    if (isVisible) {
      console.log('✅ Card generated! Taking screenshot...');
      await page.waitForTimeout(1000);
      
      await page.screenshot({
        path: path.join(screenshotsDir, 'card-generated.png'),
        fullPage: false,
      });
    }

    // Start video recording for full demo
    console.log('🎥 Recording video demo...');
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);
    
    // Record the full flow
    await page.fill('input[placeholder="Hide on bush"]', 'Hide on bush', { delay: 100 });
    await page.fill('input[placeholder="KR1"]', 'KR1', { delay: 100 });
    await page.waitForTimeout(500);
    await page.click('button:has-text("Generate Card")');
    await page.waitForTimeout(5000);
    
    // Take final screenshot
    await page.screenshot({
      path: path.join(screenshotsDir, 'final.png'),
      fullPage: true,
    });

    console.log('✅ Demo capture complete!');
    console.log('📁 Screenshots saved to:', screenshotsDir);
    console.log('\n📝 Next steps:');
    console.log('1. Install ffmpeg: brew install ffmpeg gifski');
    console.log('2. Create GIF: npm run create-gif');

  } catch (error) {
    console.error('❌ Error during capture:', error);
  } finally {
    await browser.close();
  }
}

captureDemo();

