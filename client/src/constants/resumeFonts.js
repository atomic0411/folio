export const DEFAULT_RESUME_FONT = "Inter";

export const RESUME_FONTS = [
    { name: "Inter", stack: "Inter, ui-sans-serif, system-ui, sans-serif" },
    { name: "Arial", stack: "Arimo, Arial, sans-serif", commandFamily: "Arimo" },
    { name: "Helvetica", stack: "Arimo, Helvetica, Arial, sans-serif", commandFamily: "Arimo" },
    { name: "Calibri", stack: "Carlito, Calibri, Arial, sans-serif", commandFamily: "Carlito" },
    { name: "Georgia", stack: "Lora, Georgia, serif", commandFamily: "Lora" },
    { name: "Times New Roman", stack: 'Tinos, "Times New Roman", Times, serif', commandFamily: "Tinos" },
    { name: "Garamond", stack: '"EB Garamond", Garamond, serif', commandFamily: "EB Garamond" },
    { name: "Verdana", stack: '"Open Sans", Verdana, sans-serif', commandFamily: "Open Sans" },
    { name: "Tahoma", stack: "Roboto, Tahoma, sans-serif", commandFamily: "Roboto" },
    { name: "Trebuchet MS", stack: '"Trebuchet MS", Ubuntu, sans-serif', commandFamily: "Ubuntu" },
    { name: "Cambria", stack: 'Cambria, "Libre Baskerville", serif', commandFamily: "Libre Baskerville" },
    { name: "Palatino Linotype", stack: '"Palatino Linotype", "Cormorant Garamond", serif', commandFamily: "Cormorant Garamond" },
    { name: "Courier New", stack: '"Roboto Mono", "Courier New", monospace', commandFamily: "Roboto Mono" },
];

export const getResumeFontStack = (name) => (
    RESUME_FONTS.find((font) => font.name === name)?.stack || RESUME_FONTS[0].stack
);
