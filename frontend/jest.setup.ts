import "@testing-library/jest-dom";
import { webcrypto } from "node:crypto";

// jsdom has no crypto.randomUUID, which the optimistic update uses.
Object.defineProperty(globalThis, "crypto", { value: webcrypto });
