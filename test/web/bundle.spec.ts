import { describe, expect, it } from "vitest";
// Vite inlines the built bundle as a string, so the shipped web artefact can
// be inspected from the browser test run.
import bundleSource from "../../dist/web/index.js?raw";

describe("web bundle", function () {
    it("does not reference process.cwd()", function () {
        expect(bundleSource).not.toContain("process.cwd");
    });

    it("runs without a process global", function () {
        expect(typeof process).to.equal("undefined");
    });
});
