import asyncio
import os
import subprocess
import time
from playwright.async_api import async_playwright

async def run_ui_test():
    # Start the Next.js production server
    print("Starting Next.js server...")
    server_process = subprocess.Popen(
        ["npm", "start"],
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        env=os.environ.copy()
    )

    # Wait for server to start
    time.sleep(5)

    try:
        async with async_playwright() as p:
            browser = await p.chromium.launch(headless=True)
            context = await browser.new_context()
            page = await context.new_page()

            print("Navigating to http://localhost:3000...")
            await page.goto("http://localhost:3000", wait_until="domcontentloaded")

            print("Taking screenshot of the Dashboard...")
            await page.screenshot(path="dashboard.png")

            # Click "Sync New Leads" button
            sync_btn = page.locator("button:has-text('Sync New Leads')")
            if await sync_btn.count() > 0:
                print("Clicking Sync New Leads button...")
                await sync_btn.click()
                await page.wait_for_timeout(2000)
                await page.screenshot(path="dashboard-synced.png")

            # Verify UI elements
            assert await page.locator("h1:has-text('Ginger Industries')").count() > 0, "Header not found"
            assert await page.locator("text=Total Leads").count() > 0, "Stats card not found"

            print("UI test passed! ✅")
            await browser.close()
    finally:
        # Cleanup server
        print("Terminating server...")
        server_process.terminate()
        try:
            server_process.wait(timeout=5)
        except subprocess.TimeoutExpired:
            server_process.kill()

        # Clean up screenshots to avoid repository pollution
        for file in ["dashboard.png", "dashboard-synced.png"]:
            if os.path.exists(file):
                os.remove(file)

if __name__ == "__main__":
    asyncio.run(run_ui_test())
