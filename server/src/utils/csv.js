const escapeCsvCell = (value) => {
  if (value === null || value === undefined) return '""';
  let str = String(value);
  // Protect against spreadsheet formula injection
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  const escaped = str.replace(/"/g, '""');
  return `"${escaped}"`;
};

const toCsv = (headers, rows) => {
  const headerLine = headers.map((h) => escapeCsvCell(h.label)).join(',');
  const dataLines = rows.map((row) => headers.map((h) => escapeCsvCell(row[h.key])).join(','));
  return [headerLine, ...dataLines].join('\r\n');
};

module.exports = { toCsv, escapeCsvCell };
