import { useEffect, useId, useRef, useState } from 'react';
import { canUpload, submitForm, uploadImage } from './api';
import { Image, Spinner, Star } from './icons/ui';
import { toSafeLink } from './utils';

const MAX_IMAGE_SIZE = 10 * 1024 * 1024;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const typeOf = (field) => field.type.toUpperCase();
const isText = (field) => ['TEXT', 'EMAIL', 'TEXTAREA'].includes(typeOf(field));

function getError(field, value = '') {
    if (!isText(field)) return undefined;
    if (!value.trim()) {
        return field.required ? 'Fill in this field.' : undefined;
    }
    return typeOf(field) === 'EMAIL' && !EMAIL.test(value.trim())
        ? 'Enter an email address such as name@example.com.'
        : undefined;
}

function RatingField({ field, value, onChange }) {
    const name = useId();
    const [hovered, setHovered] = useState(0);
    const shown = hovered || Number(value) || 0;

    return (
        <fieldset className="field">
            <legend>{field.label}</legend>
            <div className="stars" onPointerLeave={() => setHovered(0)}>
                {[1, 2, 3, 4, 5].map((star) => (
                    <label
                        key={star}
                        className={star <= shown ? 'star on' : 'star'}
                        onPointerEnter={(event) =>
                            event.pointerType === 'mouse' && setHovered(star)
                        }
                    >
                        <input
                            type="radio"
                            className="sr-only"
                            name={name}
                            value={star}
                            checked={Number(value) === star}
                            onChange={() => onChange(String(star))}
                        />
                        <Star />
                        <span className="sr-only">
                            {star} {star === 1 ? 'star' : 'stars'}
                        </span>
                    </label>
                ))}
            </div>
            {field.placeholder && <p className="hint">{field.placeholder}</p>}
        </fieldset>
    );
}

function ImageField({ field, value, onChange, onBusy }) {
    const id = useId();
    const [state, setState] = useState('idle');
    const [error, setError] = useState('');
    const inputRef = useRef(null);
    // Ignores an upload that finishes after the form has closed.
    const alive = useRef(true);
    useEffect(() => {
        alive.current = true;
        return () => {
            alive.current = false;
        };
    }, []);

    const pick = async (file) => {
        if (!file || state === 'uploading') return;
        if (!file.type.startsWith('image/')) {
            setError('Choose an image file.');
            return;
        }
        if (file.size > MAX_IMAGE_SIZE) {
            setError('Choose an image smaller than 10 MB.');
            return;
        }
        setError('');
        setState('uploading');
        onBusy(true);
        try {
            const url = await uploadImage(file);
            if (alive.current) onChange(url);
        } catch {
            if (alive.current) setError('Couldn’t upload the image. Try again.');
        } finally {
            if (alive.current) {
                setState('idle');
                onBusy(false);
            }
        }
    };

    return (
        <div className="field">
            <label htmlFor={id}>{field.label}</label>
            {value ? (
                <div className="image">
                    <img src={value} alt="Your upload" />
                    <button
                        type="button"
                        className="secondary"
                        onClick={() => onChange('')}
                    >
                        Remove
                    </button>
                </div>
            ) : (
                <div
                    className="drop"
                    onDragOver={(event) => event.preventDefault()}
                    onDrop={(event) => {
                        event.preventDefault();
                        pick(event.dataTransfer.files[0]);
                    }}
                >
                    <input
                        ref={inputRef}
                        id={id}
                        type="file"
                        accept="image/*"
                        disabled={state === 'uploading'}
                        aria-describedby={`${id}-note`}
                        onChange={(event) => {
                            pick(event.target.files[0]);
                            // Lets the same file be chosen again.
                            event.target.value = '';
                        }}
                    />
                    <span aria-hidden="true">
                        {state === 'uploading' ? <Spinner /> : <Image />}
                        {state === 'uploading'
                            ? 'Uploading...'
                            : 'Choose or drop an image'}
                    </span>
                </div>
            )}
            <p
                id={`${id}-note`}
                className={error ? 'error' : 'hint'}
                role={error ? 'alert' : undefined}
            >
                {error || field.placeholder}
            </p>
        </div>
    );
}

function TextField({ field, value, error, onChange }) {
    const id = useId();
    const type = typeOf(field);
    const Control = type === 'TEXTAREA' ? 'textarea' : 'input';

    return (
        <div className="field">
            <label htmlFor={id}>
                {field.label}
                {!field.required && <span className="optional"> (optional)</span>}
            </label>
            <Control
                id={id}
                data-field={field.id}
                type={type === 'TEXTAREA' ? undefined : type.toLowerCase()}
                rows={type === 'TEXTAREA' ? 3 : undefined}
                autoComplete={type === 'EMAIL' ? 'email' : undefined}
                placeholder={field.placeholder}
                value={value}
                aria-required={field.required || undefined}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? `${id}-error` : undefined}
                onChange={(event) => onChange(event.target.value)}
            />
            {error && (
                <p id={`${id}-error`} className="error">
                    {error}
                </p>
            )}
        </div>
    );
}

export default function SectionForm({ section, projectId, onSent }) {
    const [answers, setAnswers] = useState({});
    const [showErrors, setShowErrors] = useState(false);
    const [busy, setBusy] = useState(false);
    const [sending, setSending] = useState(false);
    const [problem, setProblem] = useState('');
    const formRef = useRef(null);

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (busy || sending) return;
        setProblem('');

        const invalid = section.formFields.find((field) =>
            getError(field, answers[field.id])
        );
        if (invalid) {
            setShowErrors(true);
            formRef.current
                .querySelector(`[data-field="${invalid.id}"]`)
                ?.focus();
            return;
        }

        const responses = section.formFields
            .filter(({ id }) => answers[id]?.trim())
            .map(({ id }) => ({
                sectionId: section.id,
                formFieldId: id,
                answer: answers[id].trim(),
            }));
        if (responses.length === 0) {
            setProblem('Answer at least one question first.');
            return;
        }

        setSending(true);
        try {
            await submitForm(projectId, responses);
            onSent();
        } catch (error) {
            console.error('FeedSpark:', error);
            setProblem('Couldn’t send your feedback. Try again.');
            setSending(false);
        }
    };

    return (
        <form ref={formRef} noValidate onSubmit={handleSubmit}>
            {section.formFields.map((field) => {
                const props = {
                    field,
                    value: answers[field.id] ?? '',
                    onChange: (value) =>
                        setAnswers((prev) => ({ ...prev, [field.id]: value })),
                };
                const type = typeOf(field);

                if (isText(field)) {
                    return (
                        <TextField
                            key={field.id}
                            {...props}
                            error={
                                showErrors
                                    ? getError(field, answers[field.id])
                                    : undefined
                            }
                        />
                    );
                }
                if (type === 'RATING') {
                    return <RatingField key={field.id} {...props} />;
                }
                if (type === 'IMAGE' && canUpload) {
                    return (
                        <ImageField key={field.id} {...props} onBusy={setBusy} />
                    );
                }
                const link = type === 'URL' && toSafeLink(field.url);
                return link ? (
                    <a
                        key={field.id}
                        className="link"
                        href={link}
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        {field.label}
                        <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                ) : null;
            })}
            <button type="submit" className="submit" disabled={busy || sending}>
                {sending && <Spinner />}
                {sending ? 'Sending...' : 'Submit'}
            </button>
            <p className="error problem" role="alert">
                {problem}
            </p>
        </form>
    );
}
