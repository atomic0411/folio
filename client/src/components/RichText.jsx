import { sanitizeRichText } from "./richTextUtils";

const RichTextDisplay = ({ value, className = "" }) => (
    <div
        className={`rich-text ${className}`.trim()}
        dangerouslySetInnerHTML={{ __html: sanitizeRichText(value) }}
    />
);

export { RichTextDisplay };
