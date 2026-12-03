/**
 * Browser-safe POSIX path helpers.
 *
 * WebDAV paths are URL paths: they are always rooted at `/`, never at a
 * filesystem working directory. The `path-posix` package we used to use
 * resolves relative paths against `process.cwd()`, which leaves an unguarded
 * `process.cwd()` reference in the web bundle (`dist/web/index.js`) and throws
 * `ReferenceError: process is not defined` in browsers when a server returns
 * a relative `href`.
 *
 * These helpers therefore resolve relative paths against `/`. They only
 * implement the subset of `path.posix` that this library needs, and are
 * adapted from Node.js' lib/path.js (MIT licensed):
 * Copyright Joyent, Inc. and other Node contributors.
 */

function normaliseParts(parts: Array<string>, allowAboveRoot: boolean): Array<string> {
    const output: Array<string> = [];
    for (const part of parts) {
        if (!part || part === ".") {
            continue;
        }
        if (part === "..") {
            if (output.length > 0 && output[output.length - 1] !== "..") {
                output.pop();
            } else if (allowAboveRoot) {
                output.push("..");
            }
        } else {
            output.push(part);
        }
    }
    return output;
}

// [root, dir, base, ext]
const SPLIT_PATH_RE = /^(\/?|)([\s\S]*?)((?:\.{1,2}|[^\/]+?|)(\.[^.\/]*|))(?:[\/]*)$/;

function splitPath(path: string): [string, string, string, string] {
    const result = SPLIT_PATH_RE.exec(path);
    return [result[1], result[2], result[3], result[4]];
}

/**
 * Resolve a path against the root, the way a browser resolves a relative URL.
 */
function resolveAgainstRoot(path: string): string {
    return normalise(path.startsWith("/") ? path : `/${path}`);
}

/**
 * Normalise a POSIX path, removing `.` and `..` segments.
 */
export function normalise(path: string): string {
    const isAbsolute = path.startsWith("/");
    const trailingSlash = path.endsWith("/");
    let normalised = normaliseParts(path.split("/"), !isAbsolute).join("/");
    if (!normalised && !isAbsolute) {
        normalised = ".";
    }
    if (normalised && trailingSlash) {
        normalised += "/";
    }
    return (isAbsolute ? "/" : "") + normalised;
}

/**
 * Join POSIX path segments, then normalise the result.
 */
export function join(...parts: Array<string>): string {
    let path = "";
    for (const part of parts) {
        if (!part) {
            continue;
        }
        path = path ? `${path}/${part}` : part;
    }
    return normalise(path);
}

/**
 * Return the directory portion of a POSIX path.
 */
export function dirname(path: string): string {
    const [root, dir] = splitPath(path);
    if (!root && !dir) {
        return ".";
    }
    const trimmedDir = dir ? dir.substr(0, dir.length - 1) : dir;
    return root + trimmedDir;
}

/**
 * Return the final portion of a POSIX path.
 */
export function basename(path: string, ext?: string): string {
    let base = splitPath(path)[2];
    if (ext && base.substr(-1 * ext.length) === ext) {
        base = base.substr(0, base.length - ext.length);
    }
    return base;
}

/**
 * Return the relative path from `from` to `to`.
 *
 * Both paths are resolved against `/` (never `process.cwd()`), so relative
 * inputs are handled without touching the Node.js `process` global.
 */
export function relative(from: string, to: string): string {
    const fromPath = resolveAgainstRoot(from).substr(1);
    const toPath = resolveAgainstRoot(to).substr(1);

    function trim(parts: Array<string>): Array<string> {
        let start = 0;
        for (; start < parts.length; start += 1) {
            if (parts[start] !== "") break;
        }
        let end = parts.length - 1;
        for (; end >= 0; end -= 1) {
            if (parts[end] !== "") break;
        }
        if (start > end) {
            return [];
        }
        return parts.slice(start, end + 1);
    }

    const fromParts = trim(fromPath.split("/"));
    const toParts = trim(toPath.split("/"));

    const length = Math.min(fromParts.length, toParts.length);
    let samePartsLength = length;
    for (let index = 0; index < length; index += 1) {
        if (fromParts[index] !== toParts[index]) {
            samePartsLength = index;
            break;
        }
    }

    const outputParts: Array<string> = [];
    for (let index = samePartsLength; index < fromParts.length; index += 1) {
        outputParts.push("..");
    }
    outputParts.push(...toParts.slice(samePartsLength));
    return outputParts.join("/");
}
