/**
 * Links and images that come from upstream APIs (iNaturalist, Wikipedia, NASA) are only used when
 * they are https URLs on a host we expect. Anything else (other schemes like javascript: or data:,
 * look-alike hosts, credentials in the URL) is dropped, so an edited upstream record cannot turn
 * a "learn more" link into a phishing link or load images from anywhere.
 * Shared by the panels (before setting href/src) and by the functions in api/ (before responding).
 */

/** Hosts for pictures: iNaturalist photos, Wikimedia images, NASA's APOD images. */
export const IMAGE_HOSTS = Object.freeze([
    'static.inaturalist.org',
    'inaturalist-open-data.s3.amazonaws.com',
    'upload.wikimedia.org',
    '.nasa.gov',
]);

/** Hosts for "learn more" style links. */
export const LINK_HOSTS = Object.freeze([
    '.wikipedia.org',
    'www.inaturalist.org',
    'avibase.bsc-eoc.org',
    'www.allaboutbirds.org',
    '.nasa.gov',
    'www.youtube.com',
    'vimeo.com',
]);

function hostAllowed(hostname, hosts) {
    return hosts.some((host) => (host.startsWith('.')
        ? hostname.endsWith(host) && hostname.length > host.length
        : hostname === host));
}

/**
 * The normalised https URL when `value` is a web URL on one of `hosts`, otherwise null.
 * Plain http on an allowed host is upgraded (iNaturalist still lists many Wikipedia links as http).
 * A host starting with "." allows its subdomains (".nasa.gov" → "apod.nasa.gov"), not the bare domain.
 */
export function safeHttpsUrl(value, hosts) {
    if (typeof value !== 'string' || value.length > 2048) return null;
    let url;
    try {
        url = new URL(value.trim());
    } catch (_) {
        return null;
    }
    if ((url.protocol !== 'https:' && url.protocol !== 'http:') || url.username || url.password || url.port) {
        return null;
    }
    if (!hostAllowed(url.hostname.toLowerCase(), hosts)) return null;
    url.protocol = 'https:';
    return url.href;
}

export const safeImageUrl = (value) => safeHttpsUrl(value, IMAGE_HOSTS);
export const safeLinkUrl = (value) => safeHttpsUrl(value, LINK_HOSTS);
