import { richTextToPlainText } from "./richTextUtils";

const SOCIAL_LABELS = {
    linkedin: "LinkedIn",
    github: "GitHub",
};

const SocialIcon = ({ platform, className = "" }) => (
    <svg
        className={`social-icon social-icon-${platform} ${className}`.trim()}
        viewBox="0 0 16 16"
        aria-hidden="true"
        focusable="false"
    >
        {platform === "linkedin" ? (
            <>
                <rect x="1" y="1" width="14" height="14" rx="3" fill="currentColor" />
                <circle cx="4.25" cy="5" r="1" fill="white" />
                <path
                    d="M3.3 7h1.9v5.6H3.3zm3.1 0h1.8v.8c.3-.5.9-.9 1.8-.9 1.8 0 2.7 1.1 2.7 3v2.7h-2v-2.4c0-.9-.2-1.6-1.1-1.6s-1.2.6-1.2 1.6v2.4h-2z"
                    fill="white"
                />
            </>
        ) : (
            <>
                <path d="M5 4v6.5A3.5 3.5 0 0 0 8.5 14H11" fill="none" stroke="currentColor" strokeWidth="1.5" />
                <path d="M5 7h4a2 2 0 0 0 2-2V4" fill="none" stroke="currentColor" strokeWidth="1.5" />
                <circle cx="5" cy="3" r="1.5" fill="currentColor" />
                <circle cx="11" cy="3" r="1.5" fill="currentColor" />
                <circle cx="11" cy="14" r="1.5" fill="currentColor" />
            </>
        )}
    </svg>
);

const SocialLink = ({ platform, value, className = "" }) => {
    const label = SOCIAL_LABELS[platform];
    const text = richTextToPlainText(value).trim();
    if (!label || !text) return null;

    const href = /^https?:\/\//i.test(text) ? text : `https://${text}`;
    return (
        <a
            className={`social-link ${className}`.trim()}
            href={href}
            target="_blank"
            rel="noreferrer"
            aria-label={`Open ${label} profile in a new tab`}
        >
            <SocialIcon platform={platform} />
            <span>{label}</span>
        </a>
    );
};

export { SocialIcon, SocialLink };
