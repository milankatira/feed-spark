/** Black or white, whichever is easier to read on the given hex color. */
export function getReadableTextColor(hex) {
    const value = hex.replace('#', '');
    const full =
        value.length === 3 ? value.replace(/./g, (char) => char + char) : value;
    if (!/^[0-9a-f]{6}$/i.test(full)) return '#ffffff';

    const [r, g, b] = [0, 2, 4].map((start) => {
        const channel = parseInt(full.slice(start, start + 2), 16) / 255;
        return channel <= 0.04045
            ? channel / 12.92
            : ((channel + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? '#000000' : '#ffffff';
}

/** Adds a missing "https://" and drops anything that is not a web, mail or phone link. */
export function toSafeLink(url) {
    const link = url?.trim();
    if (!link) return undefined;
    if (/^(https?:\/\/|mailto:|tel:)/i.test(link)) return link;
    return /^[\w-]+(\.[\w-]+)+([/?#:].*)?$/.test(link)
        ? `https://${link}`
        : undefined;
}
