import base64 from "base-64";
import { decodeHTML } from "entities";
import { isWeb } from "../compat/env.js";

export function decodeHTMLEntities(text: string): string {
    if (isWeb()) {
        const txt = document.createElement("textarea");
        txt.innerHTML = text;
        return txt.value;
    }
    return decodeHTML(text);
}

export function fromBase64(text: string): string {
    const bytes = base64.decode(text);
    try {
        return decodeUTF8(bytes);
    } catch (err) {
        // Not UTF-8: a header set by the caller (setHeaders) can still be Latin-1
        return bytes;
    }
}

export function toBase64(text: string): string {
    return base64.encode(encodeUTF8(text));
}

// base-64, like btoa/atob, works on strings with one character per byte (U+0000 to U+00FF),
// so text is converted to and from its UTF-8 bytes around it
function decodeUTF8(bytes: string): string {
    return decodeURIComponent(
        bytes.replace(/[\s\S]/g, char => `%${char.charCodeAt(0).toString(16).padStart(2, "0")}`)
    );
}

function encodeUTF8(text: string): string {
    return encodeURIComponent(text).replace(/%([0-9A-F]{2})/g, (_, hex) =>
        String.fromCharCode(parseInt(hex, 16))
    );
}
