import URL from "url-parse";
import { Layerr } from "layerr";
import _joinURL from "url-join";
import { normalisePath } from "./path.js";

const HTTP_URL_PATTERN = /^https?:\/\//i;

interface CanonicalPath {
    segments: Array<string>;
    escapedRoot: boolean;
}

function canonicalPath(path: string): CanonicalPath {
    const segments: Array<string> = [];
    let escapedRoot = false;
    for (const segment of path.replace(/\\/g, "/").split("/")) {
        const lower = segment.toLowerCase();
        if (!segment || lower === "." || lower === "%2e") {
            continue;
        }
        if (["..", ".%2e", "%2e.", "%2e%2e"].includes(lower)) {
            if (segments.length === 0) {
                escapedRoot = true;
            } else {
                segments.pop();
            }
            continue;
        }
        segments.push(segment);
    }
    return { segments, escapedRoot };
}

function canonicalAuthority(url: URL<string>): string {
    const defaultPort =
        (url.protocol === "http:" && url.port === "80") ||
        (url.protocol === "https:" && url.port === "443");
    const port = url.port && !defaultPort ? `:${url.port}` : "";
    return `${url.protocol.toLowerCase()}//${url.hostname.toLowerCase()}${port}`;
}

function isContainedByBase(baseURL: URL<string>, candidateURL: URL<string>): boolean {
    if (canonicalAuthority(baseURL) !== canonicalAuthority(candidateURL)) {
        return false;
    }

    const base = canonicalPath(baseURL.pathname);
    const candidate = canonicalPath(candidateURL.pathname);
    if (candidate.escapedRoot) {
        return false;
    }

    const baseSegments = base.segments;
    if (baseSegments.length === 0) {
        return true;
    }
    return (
        candidate.segments.length >= baseSegments.length &&
        baseSegments.every((segment, index) => candidate.segments[index] === segment)
    );
}

function assertContainedOperationURL(remoteURL: string, url: string): void {
    if (!isContainedByBase(new URL(remoteURL), new URL(url))) {
        throw new Error("WebDAV operation path escapes the configured base path");
    }
}

export function extractURLPath(fullURL: string): string {
    const url = new URL(fullURL);
    let urlPath = url.pathname;
    if (urlPath.length <= 0) {
        urlPath = "/";
    }
    return normalisePath(urlPath);
}

export function joinURL(...parts: Array<string>): string {
    const url = _joinURL(
        parts.reduce((output, nextPart, partIndex) => {
            if (
                partIndex === 0 ||
                nextPart !== "/" ||
                (nextPart === "/" && output[output.length - 1] !== "/")
            ) {
                output.push(nextPart);
            }
            return output;
        }, [])
    );

    // Every request-building operation passes its configured base URL first.
    if (parts.length > 1 && HTTP_URL_PATTERN.test(parts[0])) {
        assertContainedOperationURL(parts[0], url);
    }
    return url;
}

export function normaliseHREF(href: string): string {
    try {
        const normalisedHref = href.replace(/^https?:\/\/[^\/]+/, "");
        return normalisedHref;
    } catch (err) {
        throw new Layerr(err, "Failed normalising HREF");
    }
}
