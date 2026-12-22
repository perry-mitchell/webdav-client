import { describe, expect, it } from "vitest";
import { joinURL } from "../../../source/tools/url.js";
import { encodePath } from "../../../source/tools/path.js";

const BASE = "https://example.test/davroot";
const ESCAPE_ERROR = "WebDAV operation path escapes the configured base path";

describe("operation URL containment", () => {
    it.each([
        "/../secret.txt",
        "/../../secret.txt",
        "/sub/../../../secret.txt",
        String.raw`/..\\..\\secret.txt`
    ])("rejects an escaping encoded path: %s", path => {
        expect(() => joinURL(BASE, encodePath(path))).toThrow(ESCAPE_ERROR);
    });

    it("preserves single-backslash paths that encodePath neutralizes", () => {
        expect(joinURL(BASE, encodePath(String.raw`..\..\secret.txt`))).toBe(
            "https://example.test/davroot/..%5C..%5Csecret.txt"
        );
    });

    it.each(["/%2e%2e/secret.txt", "/%2E%2E/secret.txt", "/%2e./secret.txt", "/.%2e/secret.txt"])(
        "rejects an escaping raw URL path: %s",
        path => {
            expect(() => joinURL(BASE, path)).toThrow(ESCAPE_ERROR);
        }
    );

    it("preserves an encoded slash that is not interpreted as a separator", () => {
        expect(joinURL(BASE, "/..%2f..%2fsecret.txt")).toBe(
            "https://example.test/davroot/..%2f..%2fsecret.txt"
        );
    });

    it("rejects a parent-directory sibling sharing the base prefix", () => {
        expect(() => joinURL(BASE, "/../davroot-private/secret.txt")).toThrow(ESCAPE_ERROR);
    });

    it.each([
        ["/file.txt", "https://example.test/davroot/file.txt"],
        ["file.txt", "https://example.test/davroot/file.txt"],
        ["/sub/../file.txt", "https://example.test/davroot/sub/../file.txt"],
        ["/file..txt", "https://example.test/davroot/file..txt"],
        ["/.well-known/file.txt", "https://example.test/davroot/.well-known/file.txt"],
        ["/%2e%2e/secret.txt", "https://example.test/davroot/%252e%252e/secret.txt"]
    ])("preserves an encoded path contained by the base: %s", (path, expected) => {
        expect(joinURL(BASE, encodePath(path))).toBe(expected);
    });

    it("supports a root base URL without permitting above-origin traversal", () => {
        expect(joinURL("https://example.test/", "/file.txt")).toBe("https://example.test/file.txt");
        expect(() => joinURL("https://example.test/", "/../file.txt")).toThrow(ESCAPE_ERROR);
    });
});
