import { parse } from "csv-parse/sync";
import { readSheet } from "read-excel-file/node";
import cleanText from "./cleanText.js";
import { normalizeCategory } from "./category.js";
const WEBSITE_COLUMNS = ["website", "web_site", "url", "Website"];
const INVALID_PHONE_VALUES = ["nan", "none", "null", "-"];
const createWhatsAppLink = (phone) => {
    if (!phone)
        return null;
    let digits = phone.replace(/\D/g, "");
    if (digits.startsWith("0")) {
        digits = `62${digits.slice(1)}`;
    }
    else if (digits.startsWith("8")) {
        digits = `62${digits}`;
    }
    return digits.startsWith("628") ? `https://wa.me/${digits}` : null;
};
const parseCsvRows = (fileBuffer) => parse(fileBuffer, {
    columns: true,
    bom: true,
    skip_empty_lines: true,
    relax_column_count: true,
    trim: true,
});
const parseXlsxRows = async (fileBuffer) => {
    const sheetRows = await readSheet(fileBuffer);
    const [headerRow, ...dataRows] = sheetRows;
    if (!headerRow)
        return [];
    const headers = headerRow.map((cell) => cleanText(cell) ?? "");
    return dataRows.map((row) => {
        const record = {};
        for (const [index, header] of headers.entries()) {
            if (header)
                record[header] = row[index] ?? null;
        }
        return record;
    });
};
export const parseImportRows = async (fileBuffer, extension) => {
    if (extension === "csv")
        return parseCsvRows(fileBuffer);
    if (extension === "xlsx")
        return parseXlsxRows(fileBuffer);
    return [];
};
export const prepareScrapedMaps = (rows) => {
    const columns = Object.keys(rows[0] ?? {});
    const websiteColumn = WEBSITE_COLUMNS.find((column) => columns.includes(column));
    let filteredRows = websiteColumn
        ? rows.filter((row) => !cleanText(row[websiteColumn]))
        : rows;
    if (columns.includes("phone")) {
        filteredRows = filteredRows.filter((row) => {
            const phone = cleanText(row.phone);
            if (!phone)
                return false;
            if (INVALID_PHONE_VALUES.includes(phone.toLowerCase()))
                return false;
            return /\d/.test(phone);
        });
    }
    const seenLinks = new Set();
    const data = [];
    for (const row of filteredRows) {
        const link = cleanText(row.link);
        if (!link || seenLinks.has(link))
            continue;
        seenLinks.add(link);
        const phone = cleanText(row.phone);
        data.push({
            link,
            title: cleanText(row.title),
            category: normalizeCategory(cleanText(row.category)),
            address: cleanText(row.address),
            phone,
            link_wa: createWhatsAppLink(phone),
        });
    }
    return data;
};
