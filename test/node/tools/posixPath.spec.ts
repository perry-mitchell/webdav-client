import { describe, expect, it } from "vitest";
import { basename, dirname, join, normalise, relative } from "../../../source/tools/posixPath.js";

describe("POSIX path helpers", function () {
    describe("normalise", function () {
        it("normalises relative paths", function () {
            expect(normalise("")).to.equal(".");
            expect(normalise(".")).to.equal(".");
            expect(normalise("a/./b")).to.equal("a/b");
            expect(normalise("a/b/../c")).to.equal("a/c");
            expect(normalise("../a")).to.equal("../a");
        });

        it("normalises absolute paths", function () {
            expect(normalise("/")).to.equal("/");
            expect(normalise("/a/b/../c/")).to.equal("/a/c/");
            expect(normalise("//a//b")).to.equal("/a/b");
        });
    });

    describe("join", function () {
        it("joins and normalises path segments", function () {
            expect(join("/a", "b", "c")).to.equal("/a/b/c");
            expect(join("/a/b", "..", "c")).to.equal("/a/c");
            expect(join("/webdav/server", "/")).to.equal("/webdav/server/");
            expect(join("", "")).to.equal(".");
        });
    });

    describe("dirname", function () {
        it("returns the directory portion of a path", function () {
            expect(dirname("/a/b")).to.equal("/a");
            expect(dirname("/a")).to.equal("/");
            expect(dirname("/")).to.equal("/");
            expect(dirname("a")).to.equal(".");
            expect(dirname("")).to.equal(".");
        });
    });

    describe("basename", function () {
        it("returns the final portion of a path", function () {
            expect(basename("/a/b.txt")).to.equal("b.txt");
            expect(basename("/a/")).to.equal("a");
            expect(basename("/")).to.equal("");
            expect(basename("/a/b.txt", ".txt")).to.equal("b");
        });
    });

    describe("relative", function () {
        it("returns the relative path between absolute paths", function () {
            expect(relative("/webdav/server/", "/webdav/server/alrighty.jpg")).to.equal(
                "alrighty.jpg"
            );
            expect(relative("/a/b", "/a/c")).to.equal("../c");
            expect(relative("/a", "/a")).to.equal("");
            expect(relative("/a/b/", "/a/b/c/d")).to.equal("c/d");
        });

        it("resolves relative inputs against the root, not the working directory", function () {
            expect(relative("sub1", "sub2/file.txt")).to.equal("../sub2/file.txt");
            expect(relative("sub1/", "sub1/other.txt")).to.equal("other.txt");
        });
    });

    describe("without a process global", function () {
        it("resolves relative paths without throwing", function () {
            const descriptor = Object.getOwnPropertyDescriptor(globalThis, "process");
            expect(descriptor).to.be.an("object");

            try {
                Reflect.deleteProperty(globalThis, "process");
                expect(typeof process).to.equal("undefined");

                expect(relative("sub1", "sub2/file.txt")).to.equal("../sub2/file.txt");
                expect(relative("/webdav/server/", "/webdav/server/sub1/file.txt")).to.equal(
                    "sub1/file.txt"
                );
                expect(join("/a", "b")).to.equal("/a/b");
                expect(dirname("/a/b")).to.equal("/a");
                expect(basename("/a/b.txt")).to.equal("b.txt");
            } finally {
                Object.defineProperty(globalThis, "process", descriptor);
            }
        });
    });
});
