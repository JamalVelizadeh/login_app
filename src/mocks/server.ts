// src/mocks/server.js
import { setupServer } from "msw/node";
import { handlers } from "./handler";

// Setup server for Node.js environment (SSR/SSG)
export const server = setupServer(...handlers);
