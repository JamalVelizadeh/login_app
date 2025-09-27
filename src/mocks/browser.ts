// src/mocks/browser.js
import { setupWorker } from "msw/browser";
import { handlers } from "./handler";

// Setup worker for browser environment
export const worker = setupWorker(...handlers);
