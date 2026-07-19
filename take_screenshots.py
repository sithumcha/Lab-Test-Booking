import os
import time
from playwright.sync_api import sync_playwright

def take_screenshots():
    # Create screenshots directory
    os.makedirs('screenshots', exist_ok=True)
    print("Created screenshots directory.")
    
    with sync_playwright() as p:
        print("Launching browser...")
        browser = p.chromium.launch(headless=True)
        # Use a premium high-resolution viewport
        context = browser.new_context(viewport={"width": 1440, "height": 900})
        page = context.new_page()
        
        # 1. Capture Home Page (Light Mode)
        print("Navigating to Home Page...")
        page.goto("http://localhost:5173/")
        page.wait_for_timeout(3000)  # Wait for any animations/renders
        print("Capturing Home Page (Light)...")
        page.screenshot(path="screenshots/home_light.png")
        
        # 2. Toggle Theme to Dark Mode and Capture Home Page (Dark Mode)
        print("Toggling to Dark Mode...")
        theme_btn = page.query_selector('button[title="Toggle Theme"]')
        if theme_btn:
            theme_btn.click()
            page.wait_for_timeout(1500)
            print("Capturing Home Page (Dark)...")
            page.screenshot(path="screenshots/home_dark.png")
        else:
            print("Could not find theme toggle button.")
            
        # 3. Capture Tests Catalog
        print("Navigating to Tests Catalog...")
        page.goto("http://localhost:5173/tests")
        page.wait_for_timeout(3000)
        print("Capturing Tests Catalog...")
        page.screenshot(path="screenshots/tests_catalog.png")
        
        # 4. Capture AI Symptom Checker
        print("Navigating to AI Symptom Checker...")
        page.goto("http://localhost:5173/ai-symptoms")
        page.wait_for_timeout(3000)
        print("Capturing AI Symptom Checker...")
        page.screenshot(path="screenshots/ai_symptom_checker.png")
        
        # 5. Capture Patient Dashboard (via Google login bypass)
        print("Navigating to Login Page for Patient...")
        page.goto("http://localhost:5173/login")
        page.wait_for_timeout(2000)
        
        google_btn = page.query_selector('text=Continue with Google Account')
        if google_btn:
            print("Clicking Google Login button...")
            google_btn.click()
            page.wait_for_timeout(3000)
            print("Capturing Patient Dashboard...")
            page.screenshot(path="screenshots/patient_dashboard.png")
        else:
            print("Could not find Google login button.")
            
        # Clear storage to log out
        print("Logging out patient...")
        page.evaluate("window.localStorage.clear()")
        page.wait_for_timeout(1000)
        
        # 6. Capture Lab Partner Dashboard
        print("Navigating to Login Page for Lab Partner...")
        page.goto("http://localhost:5173/login")
        page.wait_for_timeout(2000)
        
        staff_tab = page.query_selector('text=Staff Login')
        if staff_tab:
            print("Switching to Staff Login tab...")
            staff_tab.click()
            page.wait_for_timeout(1000)
            
            print("Entering Lab Partner credentials...")
            page.fill('input[type="email"]', 'contact@lankahospitals.lk')
            page.fill('input[type="password"]', 'lanka123')
            page.click('button[type="submit"]')
            page.wait_for_timeout(4000)
            
            print("Capturing Lab Partner Dashboard...")
            page.screenshot(path="screenshots/lab_dashboard.png")
        else:
            print("Could not find Staff Login tab.")
            
        # Clear storage to log out
        print("Logging out Lab Partner...")
        page.evaluate("window.localStorage.clear()")
        page.wait_for_timeout(1000)
        
        # 7. Capture Admin Dashboard
        print("Navigating to Login Page for Admin...")
        page.goto("http://localhost:5173/login")
        page.wait_for_timeout(2000)
        
        staff_tab = page.query_selector('text=Staff Login')
        if staff_tab:
            print("Switching to Staff Login tab...")
            staff_tab.click()
            page.wait_for_timeout(1000)
            
            print("Entering Admin credentials...")
            page.fill('input[type="email"]', 'admin@labflow.lk')
            page.fill('input[type="password"]', 'admin123')
            page.click('button[type="submit"]')
            page.wait_for_timeout(4000)
            
            print("Capturing Admin Dashboard...")
            page.screenshot(path="screenshots/admin_dashboard.png")
        else:
            print("Could not find Staff Login tab.")
            
        browser.close()
        print("Successfully captured all screenshots!")

if __name__ == "__main__":
    take_screenshots()
