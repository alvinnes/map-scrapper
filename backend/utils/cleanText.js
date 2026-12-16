const INVALID_TEXT_VALUES = [
    "nan",
    "none",
    "null",
    "na",
    "n/a",
    "#n/a",
    "#na",
    "<na>",
];
const cleanText = (value) => {
    if (value === null || value === undefined)
        return null;
    const text = String(value).trim();
    if (!text)
        return null;
    if (INVALID_TEXT_VALUES.includes(text.toLowerCase()))
        return null;
    return text;
};
export default cleanText;
