const API_URL =
    import.meta.env.VITE_API_URL ?? 'https://feed-spark.vercel.app/api';
const UPLOAD_KEY = import.meta.env.VITE_UPLOADCARE_PUBLIC_KEY;

export const canUpload = Boolean(UPLOAD_KEY);

async function request(url, options) {
    const response = await fetch(url, options);
    if (!response.ok) {
        const error = new Error(`Request failed with ${response.status}`);
        error.status = response.status;
        throw error;
    }
    return response.json();
}

export async function fetchForm(projectId) {
    const { data } = await request(
        `${API_URL}/feedback/${encodeURIComponent(projectId)}`
    );
    return data;
}

const GUEST_KEY = 'guestUserId';

// Storage can be blocked, for example in a private window.
const guest = {
    get() {
        try {
            return localStorage.getItem(GUEST_KEY);
        } catch {
            return null;
        }
    },
    set(id) {
        try {
            if (id) localStorage.setItem(GUEST_KEY, id);
            else localStorage.removeItem(GUEST_KEY);
        } catch {
            // The visitor counts as new next time.
        }
    },
};

/** Sends the answers. The server works out the visitor's country itself. */
export async function submitForm(feedbackId, responses) {
    const send = () =>
        request(`${API_URL}/submit`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                feedbackId,
                guestUserId: guest.get(),
                responses,
            }),
        });

    let result;
    try {
        result = await send();
    } catch (error) {
        // The server no longer knows this visitor, so send it as a new one.
        if (error.status !== 404 || !guest.get()) throw error;
        guest.set(null);
        result = await send();
    }
    if (result.guestUser) guest.set(result.guestUser);
}

/** Stores an image and resolves to its public address. */
export async function uploadImage(file) {
    const body = new FormData();
    body.append('UPLOADCARE_PUB_KEY', UPLOAD_KEY);
    body.append('UPLOADCARE_STORE', 'auto');
    body.append('file', file);
    const result = await request('https://upload.uploadcare.com/base/', {
        method: 'POST',
        body,
    });
    return `https://ucarecdn.com/${result.file}/`;
}
