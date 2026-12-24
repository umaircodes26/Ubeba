import { existsSync } from 'node:fs';
import { defineConfig } from '@playwright/test';

const installedChrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const externalServer = process.env.PLAYWRIGHT_BASE_URL;
const baseURL = externalServer || 'http://127.0.0.1:4173';
const executablePath =
  process.env.CHROME_PATH ||
  (process.platform === 'win32' && existsSync(installedChrome)
    ? installedChrome
    : undefined);

export default defineConfig({
  testDir: './tests',
  workers: 1,
  timeout: 90000,
  expect: { timeout: 8000 },
  use: {
    baseURL,
    browserName: 'chromium',
    actionTimeout: 12000,
    launchOptions: {
      executablePath,
      args: [
        '--use-gl=angle',
        '--use-angle=swiftshader',
        '--enable-unsafe-swiftshader',
      ],
    },
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'laptop', use: { viewport: { width: 1280, height: 800 } } },
    {
      name: 'tablet',
      use: { viewport: { width: 834, height: 1112 }, hasTouch: true },
    },
    {
      name: 'mobile',
      use: {
        viewport: { width: 390, height: 844 },
        deviceScaleFactor: 1,
        isMobile: true,
        hasTouch: true,
      },
    },
  ],
  webServer: externalServer ? undefined : {
    command: 'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort',
    url: baseURL,
    reuseExistingServer: !process.env.CI,
  },
});
