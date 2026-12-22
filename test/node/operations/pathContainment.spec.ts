import { once } from "node:events";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createClient, getPatcher } from "../../../source/index.js";
import { WebDAVClient } from "../../../source/types.js";
import { FetchSpy, restoreRequests } from "../../helpers.node.js";

const ESCAPE_ERROR = "WebDAV operation path escapes the configured base path";

describe("operation path containment", () => {
    let client: WebDAVClient;
    let fetchMock: FetchSpy;

    beforeEach(() => {
        client = createClient("https://example.test/davroot");
        fetchMock = vi.fn(async () => ({
            ok: true,
            status: 200,
            statusText: "OK",
            headers: new Headers(),
            text: async () => '<multistatus xmlns="DAV:"/>',
            arrayBuffer: async () => new ArrayBuffer(0)
        })) as unknown as FetchSpy;
        getPatcher().patch("fetch", fetchMock);
    });

    afterEach(() => restoreRequests());

    async function expectEscapeWithoutRequest(action: () => unknown): Promise<void> {
        await expect(Promise.resolve().then(action)).rejects.toThrow(ESCAPE_ERROR);
        expect(fetchMock).not.toHaveBeenCalled();
    }

    it.each([
        ["getFileContents", (client: WebDAVClient) => client.getFileContents("/../../secret.txt")],
        ["getDirectoryContents", (client: WebDAVClient) => client.getDirectoryContents("/../../")],
        ["exists", (client: WebDAVClient) => client.exists("/../../secret.txt")],
        [
            "putFileContents",
            (client: WebDAVClient) => client.putFileContents("/../written.txt", "x")
        ],
        ["deleteFile", (client: WebDAVClient) => client.deleteFile("/../../deleted.txt")],
        [
            "moveFile source",
            (client: WebDAVClient) => client.moveFile("/../../source.txt", "/safe.txt")
        ],
        ["customRequest", (client: WebDAVClient) => client.customRequest("/../../resource", {})],
        ["getQuota path", (client: WebDAVClient) => client.getQuota({ path: "/%2e%2e/secret.txt" })]
    ])("rejects traversal through %s before sending a request", async (_, operation) => {
        await expectEscapeWithoutRequest(() => operation(client));
    });

    it("rejects COPY and MOVE destinations before sending a request", async () => {
        await expectEscapeWithoutRequest(() =>
            client.moveFile("/source.txt", "/../../destination.txt")
        );
        await expectEscapeWithoutRequest(() =>
            client.copyFile("/source.txt", "/../destination.txt")
        );
    });

    it("rejects recursive directory creation before preliminary requests", async () => {
        await expectEscapeWithoutRequest(() =>
            client.createDirectory("/../../new-directory", { recursive: true })
        );
    });

    it("emits a read stream error without initiating a request", async () => {
        const stream = client.createReadStream("/../../secret.txt");
        const errorEvent = once(stream, "error");
        const [error] = await errorEvent;
        expect(error).toBeInstanceOf(Error);
        expect(error.message).toBe(ESCAPE_ERROR);
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it("rejects write stream creation without initiating a request", async () => {
        await expectEscapeWithoutRequest(() => client.createWriteStream("/../../written.txt"));
    });

    it("rejects unsafe download and upload links", async () => {
        await expectEscapeWithoutRequest(() => client.getFileDownloadLink("../../secret.txt"));
        await expectEscapeWithoutRequest(() => client.getFileUploadLink("/../../secret.txt"));
    });

    it("allows harmless internal dot segments without rewriting the URL", async () => {
        await client.getFileContents("/sub/../file.txt");
        await client.getFileContents("/.well-known/file..txt");

        expect(fetchMock).toHaveBeenCalledTimes(2);
        expect(fetchMock.mock.calls[0][0]).toBe("https://example.test/davroot/sub/../file.txt");
        expect(fetchMock.mock.calls[1][0]).toBe(
            "https://example.test/davroot/.well-known/file..txt"
        );
    });

    it("preserves single-encoded traversal controls", async () => {
        await client.getFileContents("/%2e%2e/secret.txt");
        await client.getFileContents("/..%2f..%2fsecret.txt");

        expect(fetchMock.mock.calls[0][0]).toBe(
            "https://example.test/davroot/%252e%252e/secret.txt"
        );
        expect(fetchMock.mock.calls[1][0]).toBe(
            "https://example.test/davroot/..%252f..%252fsecret.txt"
        );
    });

    it("applies containment while preserving valid MOVE destinations", async () => {
        await client.moveFile("/source.txt", "/folder/../destination.txt");

        const [, options] = fetchMock.mock.calls[0];
        expect(options.headers.Destination).toBe(
            "https://example.test/davroot/folder/../destination.txt"
        );
    });
});
