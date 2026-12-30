export type AuthHeader = string;

export enum AuthType {
    Auto = "auto",
    Digest = "digest",
    None = "none",
    Password = "password",
    Token = "token"
}

export type BufferLike = Uint8Array | ArrayBuffer;

/**
 * Minimal structural fetch header type, satisfied by both browser (WHATWG)
 * and Node.js implementations.
 */
export interface HeadersLike {
    get(name: string): string | null;
    forEach(callback: (value: string, key: string) => void): void;
}

/**
 * Minimal structural fetch request type, satisfied by both browser (WHATWG)
 * and Node.js implementations.
 */
export interface Request {
    readonly headers: HeadersLike;
    readonly method: string;
    readonly url: string;
}

/**
 * Minimal structural fetch response type, satisfied by both browser (WHATWG)
 * and Node.js implementations.
 */
export interface Response {
    readonly headers: HeadersLike;
    readonly ok: boolean;
    readonly status: number;
    readonly statusText: string;
    readonly url: string;
    arrayBuffer(): Promise<ArrayBuffer>;
    json(): Promise<any>;
    text(): Promise<string>;
}

/**
 * Minimal structural readable stream type, satisfied by node streams.
 * Node-specific members are intentionally omitted to keep the shipped
 * types platform-neutral.
 */
export interface ReadableLike {
    on(event: string | symbol, listener: (...args: any[]) => void): this;
    once(event: string | symbol, listener: (...args: any[]) => void): this;
    emit(event: string | symbol, ...args: any[]): boolean;
    pipe(destination: any, options?: { end?: boolean }): any;
    destroy(error?: Error): void;
}

/**
 * Minimal structural writable stream type, satisfied by node streams.
 * Node-specific members are intentionally omitted to keep the shipped
 * types platform-neutral.
 */
export interface WritableLike {
    on(event: string | symbol, listener: (...args: any[]) => void): this;
    once(event: string | symbol, listener: (...args: any[]) => void): this;
    emit(event: string | symbol, ...args: any[]): boolean;
    write(chunk: any, callback?: (error: Error | null | undefined) => void): boolean;
    end(callback?: () => void): this;
    destroy(error?: Error): this;
}

export interface CreateDirectoryOptions extends WebDAVMethodOptions {
    recursive?: boolean;
}

export interface CreateReadStreamOptions extends WebDAVMethodOptions {
    callback?: (response: Response) => void;
    range?: {
        start: number;
        end?: number;
    };
}

export type CreateWriteStreamCallback = (response: Response) => void;

export interface CreateWriteStreamOptions extends WebDAVMethodOptions {
    overwrite?: boolean;
}

// The bare local names of the structural fields below (`multistatus`,
// `response`, `propstat`, `prop`, `status`, `href`, `responsedescription`)
// are mirrored in the `STRUCTURAL_KEYS` set in `tools/dav.ts`, which strips
// any namespace prefixes from those keys when `clarkNotationProps` is
// enabled. Keep both in sync.

/** <propstat> as per http://www.webdav.org/specs/rfc2518.html#rfc.section.12.9.1.1 */
interface DAVPropStat {
    prop: DAVResultResponseProps;
    status: string;
    responsedescription?: string;
}

/**
 * DAV response can either be (href, propstat, responsedescription?) or (href, status, responsedescription?)
 * @see http://www.webdav.org/specs/rfc2518.html#rfc.section.12.9.1
 */
interface DAVResultBaseResponse {
    href: string;
    responsedescription?: string;
}

export interface DAVResultPropstatResponse extends DAVResultBaseResponse {
    propstat: DAVPropStat;
}

export interface DAVResultStatusResponse extends DAVResultBaseResponse {
    status: string;
}

export type DAVResultResponse = DAVResultBaseResponse &
    Partial<DAVResultPropstatResponse> &
    Partial<DAVResultStatusResponse>;

export interface DAVResultResponseProps {
    displayname: string;
    resourcetype: {
        collection?: unknown;
    };
    getlastmodified?: string;
    getetag?: string;
    getcontentlength?: string;
    getcontenttype?: string;
    "quota-available-bytes"?: string | number;
    "quota-used-bytes"?: string | number;

    [additionalProp: string]: unknown;
}

export interface DAVResult {
    multistatus: {
        response: Array<DAVResultResponse>;
    };
}

export interface DAVResultRawMultistatus {
    response: DAVResultResponse | [DAVResultResponse];
}

export interface DAVResultRaw {
    multistatus: "" | DAVResultRawMultistatus | [DAVResultRawMultistatus];
}

export interface DigestContext {
    username: string;
    password: string;
    nc: number;
    algorithm: string;
    hasDigestAuth: boolean;
    cnonce?: string;
    nonce?: string;
    realm?: string;
    qop?: string;
    opaque?: string;
    ha1?: string;
}

export interface DiskQuota {
    used: number;
    available: DiskQuotaAvailable;
}

export type DiskQuotaAvailable = "unknown" | "unlimited" | number;

export enum ErrorCode {
    DataTypeNoLength = "data-type-no-length",
    InvalidAuthType = "invalid-auth-type",
    InvalidOutputFormat = "invalid-output-format",
    LinkUnsupportedAuthType = "link-unsupported-auth",
    InvalidUpdateRange = "invalid-update-range",
    NotSupported = "not-supported"
}

export interface FileStat {
    filename: string;
    basename: string;
    lastmod: string;
    size: number;
    type: "file" | "directory";
    etag: string | null;
    mime?: string;
    props?: DAVResultResponseProps;
}

export interface SearchResult {
    truncated: boolean;
    results: FileStat[];
}

export interface DAVCompliance {
    compliance: string[];
    server: string;
}

interface GetDirectoryContentsOptions extends WebDAVMethodOptions {
    deep?: boolean;
    glob?: string;
    includeSelf?: boolean;
    url?: string;
}

export interface GetDirectoryContentsOptionsWithDetails extends GetDirectoryContentsOptions {
    details: true;
}

export interface GetDirectoryContentsOptionsWithoutDetails extends GetDirectoryContentsOptions {
    details?: false;
}

export interface GetFileContentsOptions extends WebDAVMethodOptions {
    details?: boolean;
    format?: "binary" | "text";
    /**
     * @deprecated Not supported since v5: the client never calls it.
     */
    onDownloadProgress?: ProgressEventCallback;
}

export interface GetQuotaOptions extends WebDAVMethodOptions {
    details?: boolean;
    path?: string;
}

export interface MoveFileOptions extends WebDAVMethodOptions {
    /**
     * Set to false to disable overwriting an existing resource during MOVE or COPY.
     * @default true
     */
    overwrite?: boolean;
}

export interface CopyFileOptions extends MoveFileOptions {
    /**
     * Set to true to create a shallow copy only by only copying the resource with its properties but without its children.
     * By default the collection itself with all children is copied (WebDAV Depth header of 'infinity')
     * @default false
     */
    shallow?: boolean;
}

export interface Headers {
    [key: string]: string;
}

export interface LockOptions extends WebDAVMethodOptions {
    refreshToken?: string;
    timeout?: string;
}

export interface LockResponse {
    serverTimeout: string;
    token: string;
}

export interface OAuthToken {
    access_token: string;
    token_type: string;
    refresh_token?: string;
}

export interface ProgressEvent {
    loaded: number;
    total: number;
}

export type ProgressEventCallback = (e: ProgressEvent) => void;

export interface PutFileContentsOptions extends WebDAVMethodOptions {
    contentLength?: boolean | number;
    overwrite?: boolean;
    /**
     * @deprecated Not supported since v5: the client never calls it.
     */
    onUploadProgress?: UploadProgressCallback;
}

export type RequestDataPayload = string | Uint8Array | ArrayBuffer | Record<string, any>;

interface RequestOptionsBase {
    data?: RequestDataPayload;
    headers?: Headers;
    httpAgent?: any;
    httpsAgent?: any;
    maxRedirects?: number;
    method: string;
    /**
     * @deprecated Not supported since v5: the client never calls it.
     */
    onDownloadProgress?: ProgressEventCallback;
    /**
     * @deprecated Not supported since v5: the client never calls it.
     */
    onUploadProgress?: ProgressEventCallback;
    signal?: AbortSignal;
    transformResponse?: Array<(value: any) => any>;
    url?: string;
    withCredentials?: boolean;
}

export interface RequestOptionsCustom extends RequestOptionsBase {}

export interface RequestOptions extends RequestOptionsBase {
    url: string;
}

export interface RequestOptionsWithState extends RequestOptions {
    _digest?: DigestContext;
}

export type ResponseData = string | Uint8Array | ArrayBuffer | Object | Array<any>;

export interface ResponseDataDetailed<T> {
    data: T;
    headers: Headers;
    status: number;
    statusText: string;
}

export interface ResponseStatusValidator {
    (status: number): boolean;
}

export interface StatOptions extends WebDAVMethodOptions {
    details?: boolean;
}

export interface SearchOptions extends WebDAVMethodOptions {
    details?: boolean;
}

export type UploadProgress = ProgressEvent;

export type UploadProgressCallback = ProgressEventCallback;

export interface WebDAVClient {
    copyFile: (filename: string, destination: string, options?: CopyFileOptions) => Promise<void>;
    createDirectory: (path: string, options?: CreateDirectoryOptions) => Promise<void>;
    createReadStream: (filename: string, options?: CreateReadStreamOptions) => ReadableLike;
    createWriteStream: (
        filename: string,
        options?: CreateWriteStreamOptions,
        callback?: CreateWriteStreamCallback
    ) => WritableLike;
    customRequest: (path: string, requestOptions: RequestOptionsCustom) => Promise<Response>;
    deleteFile: (filename: string, options?: WebDAVMethodOptions) => Promise<void>;
    exists: (path: string, options?: WebDAVMethodOptions) => Promise<boolean>;
    getDAVCompliance: (path: string) => Promise<DAVCompliance>;
    getDirectoryContents(path: string): Promise<Array<FileStat>>;
    getDirectoryContents(
        path: string,
        options: GetDirectoryContentsOptionsWithDetails
    ): Promise<ResponseDataDetailed<Array<FileStat>>>;
    getDirectoryContents(
        path: string,
        options: GetDirectoryContentsOptionsWithoutDetails
    ): Promise<Array<FileStat>>;
    getFileContents: (
        filename: string,
        options?: GetFileContentsOptions
    ) => Promise<BufferLike | string | ResponseDataDetailed<BufferLike | string>>;
    getFileDownloadLink: (filename: string) => string;
    getFileUploadLink: (filename: string) => string;
    getHeaders: () => Headers;
    getQuota: (
        options?: GetQuotaOptions
    ) => Promise<DiskQuota | null | ResponseDataDetailed<DiskQuota | null>>;
    lock: (path: string, options?: LockOptions) => Promise<LockResponse>;
    moveFile: (
        filename: string,
        destinationFilename: string,
        options?: MoveFileOptions
    ) => Promise<void>;
    putFileContents: (
        filename: string,
        data: string | BufferLike | ReadableLike,
        options?: PutFileContentsOptions
    ) => Promise<boolean>;
    partialUpdateFileContents: (
        filePath: string,
        start: number,
        end: number,
        data: string | BufferLike | ReadableLike,
        options?: WebDAVMethodOptions
    ) => Promise<void>;
    search: (
        path: string,
        options?: SearchOptions
    ) => Promise<SearchResult | ResponseDataDetailed<SearchResult>>;
    setHeaders: (headers: Headers) => void;
    stat: (
        path: string,
        options?: StatOptions
    ) => Promise<FileStat | ResponseDataDetailed<FileStat>>;
    unlock: (path: string, token: string, options?: WebDAVMethodOptions) => Promise<void>;
    registerAttributeParser: (parser: WebDAVAttributeParser) => void;
    registerTagParser: (parser: WebDAVTagParser) => void;
}

export interface WebDAVClientContext {
    authType: AuthType;
    remoteBasePath?: string;
    contactHref: string;
    digest?: DigestContext;
    ha1?: string;
    headers: Headers;
    httpAgent?: any;
    httpsAgent?: any;
    parsing: WebDAVParsingContext;
    password?: string;
    remotePath: string;
    remoteURL: string;
    token?: OAuthToken;
    username?: string;
    withCredentials?: boolean;
}

export interface WebDAVClientError extends Error {
    status?: number;
    response?: Response;
}

export interface WebDAVClientOptions {
    attributeNamePrefix?: string;
    authType?: AuthType;
    remoteBasePath?: string;
    contactHref?: string;
    entityDecoder?: WebDAVEntityDecoderOptions;
    ha1?: string;
    headers?: Headers;
    httpAgent?: any;
    httpsAgent?: any;
    maxBodyLength?: number;
    maxContentLength?: number;
    password?: string;
    token?: OAuthToken;
    username?: string;
    withCredentials?: boolean;
}

export interface WebDAVMethodOptions {
    data?: RequestDataPayload;
    headers?: Headers;
    signal?: AbortSignal;
}

/**
 * Callback to parse a prop attribute value.
 * If `undefined` is returned the original text value will be used.
 * If the unchanged value is returned the default parsing will be applied.
 * Otherwise the returned value will be used.
 */
export type WebDAVAttributeParser = (
    jPath: string,
    attributeValue: string
) => string | unknown | undefined;

/**
 * Callback to parse a prop tag value.
 * If `undefined` is returned the original text value will be used.
 * If the unchanged value is returned the default parsing will be applied.
 * Otherwise the returned value will be used.
 */
export type WebDAVTagParser = (jPath: string, tagValue: string) => string | unknown | undefined;

export interface WebDAVEntityDecoderOptions {
    limit?: {
        maxTotalExpansions?: number;
        maxExpandedLength?: number;
    };
}

export interface WebDAVParsingContext {
    attributeNamePrefix?: string;
    attributeParsers: WebDAVAttributeParser[];
    /**
     * Rewrite every key inside `propstat.prop` to Clark notation
     * (`{namespaceURI}localName`) instead of the bare local name.
     *
     * This is a low-level escape hatch for consumers calling the exported
     * `parseXML` directly. It is deliberately not exposed through
     * `WebDAVClientOptions`: every client method that parses a multistatus
     * (`stat`, `getDirectoryContents`, `search`, `getQuota`) reads bare prop
     * keys such as `getlastmodified` or `resourcetype` and would break if it
     * were wired in there.
     *
     * Note that `tagParsers` and `attributeParsers` keep receiving jPaths
     * without namespace prefixes (`propstat.prop.displayname`) regardless of
     * this option.
     *
     * @default false
     */
    clarkNotationProps?: boolean;
    entityDecoder?: WebDAVEntityDecoderOptions;
    tagParsers: WebDAVTagParser[];
}
