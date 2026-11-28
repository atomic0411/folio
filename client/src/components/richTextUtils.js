import DOMPurify from "dompurify";

const sanitizeMarkup = (markup) => DOMPurify.sanitize(markup, {
    ALLOWED_TAGS: ["a", "b", "strong", "i", "em", "br", "div", "p", "font"],
    ALLOWED_ATTR: ["href", "face", "color"],
});

export const sanitizeRichText = (value) => {
    const text = String(value ?? "");
    const containsMarkup = /<\/?[a-z][^>]*>/i.test(text);

    if (containsMarkup) return sanitizeMarkup(text);

    return text
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll("\n", "<br>");
};

export const richTextToPlainText = (value) => {
    const container = document.createElement("div");
    container.innerHTML = sanitizeRichText(value);
    return container.textContent || "";
};
