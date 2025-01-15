import { SectionData } from '@/types/feedback';

export const defaultSections: SectionData[] = [
    {
        title: 'General Feedback',
        description: 'Give general feedback on this page',
        type: 'GENERAL_FEEDBACK',
        enabled: true,
        fields: [
            {
                label: 'Your Name',
                type: 'TEXT',
                placeholder: 'Enter your name',
                required: true,
            },
            {
                label: 'Email Address',
                type: 'EMAIL',
                placeholder: 'name@example.com',
                required: true,
            },
            {
                label: 'Your Feedback',
                type: 'TEXTAREA',
                placeholder: 'Tell us what you think...',
                required: true,
            },
        ],
    },
    {
        title: 'Report a Bug',
        description: "Let us know what's broken",
        type: 'REPORT_BUG',
        enabled: true,
        fields: [
            {
                label: 'Issue Title',
                type: 'TEXT',
                placeholder: 'Brief description of the issue',
                required: true,
            },
            {
                label: 'Issue Details',
                type: 'TEXTAREA',
                placeholder: 'Explain the issue in detail...',
                required: true,
            },
            {
                label: 'Screenshot',
                type: 'IMAGE',
                placeholder: 'Upload a screenshot (optional)',
                required: false,
            },
        ],
    },
    {
        title: 'Request a Feature',
        description: 'Tell us how we can improve',
        type: 'FEATURE_REQUEST',
        enabled: true,
        fields: [
            {
                label: 'Feature Title',
                type: 'TEXT',
                placeholder: 'Briefly describe the feature',
                required: true,
            },
            {
                label: 'Feature Details',
                type: 'TEXTAREA',
                placeholder: 'Explain how this feature would help...',
                required: true,
            },
        ],
    },
    {
        title: 'Contact Us',
        description: 'Tell us how we can help',
        type: 'CONTACT_US',
        enabled: true,
        fields: [
            {
                label: 'Contact Us Link',
                type: 'URL',
                url: 'https://calendly.com/shubham-quest/chat',
                required: false,
            },
        ],
    },
];
