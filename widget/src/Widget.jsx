import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchForm } from './api';
import SectionForm from './SectionForm';
import { Check, ChevronLeft, ChevronRight, Close, External } from './icons/ui';
import MessageIcon from './icons/MessageIcon';
import BugIcon from './icons/BugIcon';
import AddCircleIcon from './icons/AddCircleIcon';
import InfoIcon from './icons/InfoIcon';
import { getReadableTextColor, toSafeLink } from './utils';

// What the FeedSpark editor starts with.
const DEFAULT_THEME = {
    primaryColor: '#0000FF',
    secondaryColor: '#FFFFFF',
    borderRadius: '8px',
};

const SECTION_ICONS = {
    'Report a Bug': BugIcon,
    'Request a Feature': AddCircleIcon,
    'Contact Us': InfoIcon,
};

/** A "Contact Us" section holding a single link opens that link directly. */
const getDirectLink = ({ title, formFields }) =>
    title === 'Contact Us' &&
    formFields.length === 1 &&
    formFields[0].type.toUpperCase() === 'URL'
        ? toSafeLink(formFields[0].url)
        : undefined;

function SectionRow({ section, onOpen }) {
    const Icon = SECTION_ICONS[section.title] ?? MessageIcon;
    const link = getDirectLink(section);
    const content = (
        <>
            <span className="row-icon" aria-hidden="true">
                <Icon width={24} height={24} />
            </span>
            <span className="row-text">
                <span className="row-title">{section.title}</span>
                <span className="muted">{section.description}</span>
            </span>
            {link ? <External /> : <ChevronRight />}
        </>
    );

    return link ? (
        <a className="row" href={link} target="_blank" rel="noopener noreferrer">
            {content}
            <span className="sr-only">(opens in a new tab)</span>
        </a>
    ) : (
        <button
            type="button"
            className="row"
            data-focus={section.id}
            onClick={onOpen}
        >
            {content}
        </button>
    );
}

export default function Widget({ projectId }) {
    const [form, setForm] = useState(null);
    // 'loading', 'ready', 'failed' or 'missing'
    const [status, setStatus] = useState('loading');
    const [open, setOpen] = useState(false);
    // 'menu', 'sent' or the id of a section
    const [view, setView] = useState('menu');
    const panelRef = useRef(null);
    const launcherRef = useRef(null);
    const nextFocus = useRef(null);

    const load = useCallback(async () => {
        setStatus('loading');
        try {
            setForm(await fetchForm(projectId));
            setStatus('ready');
        } catch (error) {
            const missing = error.status === 400 || error.status === 404;
            if (missing) {
                console.warn(`FeedSpark: no form with the id "${projectId}".`);
            }
            setStatus(missing ? 'missing' : 'failed');
        }
    }, [projectId]);

    useEffect(() => {
        load();
    }, [load]);

    // Moves focus along with the view, because the clicked control is gone.
    useEffect(() => {
        if (!open) return;
        const target =
            nextFocus.current &&
            panelRef.current?.querySelector(
                `[data-focus="${nextFocus.current}"]`
            );
        (target || panelRef.current)?.focus({ preventScroll: true });
        nextFocus.current = null;
        if (panelRef.current) panelRef.current.scrollTop = 0;
    }, [open, view]);

    const close = () => {
        setOpen(false);
        if (view === 'sent') setView('menu');
        launcherRef.current?.focus({ preventScroll: true });
    };

    const go = (next, focus) => {
        nextFocus.current = focus;
        setView(next);
    };

    // Visitors should not see a button that can never work.
    if (status === 'missing') return null;

    const theme = { ...DEFAULT_THEME, ...form?.theme };
    const sections = (form?.sections ?? []).filter(
        ({ enabled }) => enabled !== false
    );
    const section = sections.find(({ id }) => id === view);

    return (
        <div
            className="widget"
            style={{
                '--button': theme.primaryColor,
                '--button-text': getReadableTextColor(theme.primaryColor),
                '--icon': theme.secondaryColor,
                '--radius': theme.borderRadius,
            }}
            onKeyDown={(event) => {
                if (event.key !== 'Escape' || !open) return;
                event.stopPropagation();
                close();
            }}
        >
            {open && (
                <div
                    ref={panelRef}
                    id="panel"
                    className="panel"
                    role="dialog"
                    aria-label="Feedback"
                    tabIndex={-1}
                >
                    <button
                        type="button"
                        className="icon-button close"
                        aria-label="Close"
                        onClick={close}
                    >
                        <Close />
                    </button>

                    {status === 'loading' && (
                        <div role="status" aria-label="Loading">
                            {[0, 1, 2].map((item) => (
                                <div key={item} className="skeleton" />
                            ))}
                        </div>
                    )}

                    {status === 'failed' && (
                        <div className="message">
                            <p className="title">Couldn’t load the form</p>
                            <p className="muted">
                                Check your connection and try again.
                            </p>
                            <button
                                type="button"
                                className="secondary"
                                onClick={load}
                            >
                                Try again
                            </button>
                        </div>
                    )}

                    {status === 'ready' && view === 'sent' && (
                        <div className="message view" role="status">
                            <span className="success">
                                <Check />
                            </span>
                            <p className="title">Thanks for your feedback</p>
                            <p className="muted">Your response was sent.</p>
                            <button
                                type="button"
                                className="secondary"
                                onClick={() => go('menu')}
                            >
                                Send more feedback
                            </button>
                        </div>
                    )}

                    {status === 'ready' && section && (
                        <div key={section.id} className="view form-view">
                            <button
                                type="button"
                                className="back"
                                data-focus="back"
                                onClick={() => go('menu', section.id)}
                            >
                                <ChevronLeft />
                                Back
                            </button>
                            <h2>{section.title}</h2>
                            <p className="muted">{section.description}</p>
                            <SectionForm
                                section={section}
                                projectId={projectId}
                                onSent={() => go('sent')}
                            />
                        </div>
                    )}

                    {status === 'ready' && view !== 'sent' && !section && (
                        <div className="view">
                            <p className="title menu-title">
                                Give us your feedback
                            </p>
                            <ul>
                                {sections.map((item) => (
                                    <li key={item.id}>
                                        <SectionRow
                                            section={item}
                                            onOpen={() => go(item.id, 'back')}
                                        />
                                    </li>
                                ))}
                            </ul>
                            {sections.length === 0 && (
                                <p className="muted menu-title">
                                    There is nothing to fill in right now.
                                </p>
                            )}
                            <p className="credit">
                                Powered by{' '}
                                <a
                                    href="https://feed-spark.milankatira.com/"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    FeedSpark
                                </a>
                            </p>
                        </div>
                    )}
                </div>
            )}

            <button
                ref={launcherRef}
                type="button"
                className="launcher"
                aria-expanded={open}
                aria-controls={open ? 'panel' : undefined}
                onClick={() => (open ? close() : setOpen(true))}
            >
                Feedback
            </button>
        </div>
    );
}
