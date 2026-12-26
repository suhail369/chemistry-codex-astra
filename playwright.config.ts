import { defineConfig } from "@playwright/test";
const port = Number(process.env.ELEMENT_TOWN_TEST_PORT ?? 5183);
const baseURL = `http://127.0.0.1:${port}`;
export default defineConfig({
  testDir: "./e2e",
  workers: 1,
  timeout: 90_000,
  use: {
    baseURL,
    timezoneId: "Asia/Kolkata",
    actionTimeout: 8000,
  },
  webServer: {
    command: `npm run dev -- --host 127.0.0.1 --port ${port} --strictPort --bypass-lock`,
    url: baseURL,
    reuseExistingServer: false,
  },
});
