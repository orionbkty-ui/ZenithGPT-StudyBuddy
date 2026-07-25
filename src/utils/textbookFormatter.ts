/**
 * Utility functions for transforming educational text, math, and chemical equations
 * into clean, readable textbook format without exposing raw Markdown syntax or LaTeX delimiters.
 */

// Mapping for superscript digits and characters
const SUPERSCRIPT_MAP: Record<string, string> = {
  "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴",
  "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹",
  "+": "⁺", "-": "⁻", "=": "⁼", "(": "⁽", ")": "⁾",
  "n": "ⁿ", "x": "ˣ", "y": "ʸ", "a": "ᵃ", "b": "ᵇ"
};

// Mapping for subscript digits and characters
const SUBSCRIPT_MAP: Record<string, string> = {
  "0": "₀", "1": "₁", "2": "₂", "3": "₃", "4": "₄",
  "5": "₅", "6": "₆", "7": "₇", "8": "₈", "9": "₉",
  "+": "₊", "-": "₋", "=": "₌", "(": "₍", ")": "₎",
  "a": "ₐ", "e": "ₑ", "o": "ₒ", "x": "ₓ", "h": "ₕ", "k": "ₖ", "l": "ₗ", "m": "ₘ", "n": "ₙ", "p": "ₚ", "s": "ₛ", "t": "ₜ"
};

/**
 * Converts a string exponent (e.g. "2", "-3", "n") into Unicode superscripts
 */
export function toSuperscript(str: string): string {
  return str.split("").map(char => SUPERSCRIPT_MAP[char] || char).join("");
}

/**
 * Converts a string index (e.g. "2", "4", "B") into Unicode subscripts
 */
export function toSubscript(str: string): string {
  return str.split("").map(char => SUBSCRIPT_MAP[char] || char).join("");
}

/**
 * Transforms chemical formulas into clean Unicode chemical subscript notation.
 * e.g., H2SO4 -> H₂SO₄, CO2 -> CO₂, O2 -> O₂, 2H2 + O2 -> 2H₂ + O₂
 */
export function formatChemicalFormula(formula: string): string {
  if (!formula) return "";
  
  // Replace reaction arrows
  let formatted = formula
    .replace(/->|-->|\\rightarrow/g, " → ")
    .replace(/<->|\\leftrightarrow/g, " ⇄ ")
    .replace(/\\Delta/g, "Δ");

  // Format chemical charges like Na+, Cl-, Fe3+, SO4^2-
  formatted = formatted.replace(/([A-Z][a-z]?)\^?([0-9]*[\+\-])/g, (_, elem, charge) => {
    return elem + toSuperscript(charge);
  });

  // Format subscripts for element quantities: e.g. H2, O2, SO4, C6H12O6
  // Match an element symbol or closed parenthesis followed by a number that is NOT preceding a caret or charge
  formatted = formatted.replace(/([A-Z][a-z]?|\))([0-9]+)(?!\^)/g, (_, group1, num) => {
    return group1 + toSubscript(num);
  });

  return formatted;
}

/**
 * Converts mathematical powers, subscripts, and formulas into clean textbook notation.
 * e.g., a^2+b^2 -> a² + b², x^3 -> x³, 10^-3 -> 10⁻³, A_B -> A₍B₎
 */
export function formatMathExpression(expr: string): string {
  if (!expr) return "";

  let clean = expr;

  // Strip LaTeX \text{...} wrappers
  clean = clean.replace(/\\text\{([^}]+)\}/g, "$1");

  // Strip LaTeX \frac{a}{b} -> (a / b)
  clean = clean.replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, "($1 / $2)");

  // Strip LaTeX \sqrt{x} -> √(x)
  clean = clean.replace(/\\sqrt\{([^}]+)\}/g, "√($1)");

  // Common math symbols
  clean = clean
    .replace(/\\pm/g, "±")
    .replace(/\\times/g, "×")
    .replace(/\\div/g, "÷")
    .replace(/\\leq/g, "≤")
    .replace(/\\geq/g, "≥")
    .replace(/\\neq/g, "≠")
    .replace(/\\approx/g, "≈")
    .replace(/\\infty/g, "∞")
    .replace(/\\theta/g, "θ")
    .replace(/\\pi/g, "π")
    .replace(/\\alpha/g, "α")
    .replace(/\\beta/g, "β")
    .replace(/\\cdot/g, "·");

  // Exponents with brackets: e.g. x^(2+n) or 10^(-3)
  clean = clean.replace(/\^\{([^}]+)\}/g, (_, exp) => toSuperscript(exp));
  clean = clean.replace(/\^\(([^)]+)\)/g, (_, exp) => toSuperscript(exp));

  // Simple single or multi-char exponents: e.g. a^2, b^3, 10^-3, x^n
  clean = clean.replace(/\^([0-9a-zA-Z\+\-]+)/g, (_, exp) => toSuperscript(exp));

  // Subscripts with brackets: e.g. A_{B} or X_{(1)}
  clean = clean.replace(/_\{([^}]+)\}/g, (_, sub) => toSubscript(sub));
  clean = clean.replace(/_\(([^)]+)\)/g, (_, sub) => toSubscript(sub));

  // Simple single-char subscripts: e.g. A_B -> A₍B₎ or x_1 -> x₁
  clean = clean.replace(/_([0-9a-zA-Z])/g, (_, sub) => toSubscript(sub));

  return clean;
}

/**
 * Cleans raw string content by stripping raw LaTeX delimiters ($$, $) and unneeded AI formatting artifacts.
 */
export function sanitizeEducationalText(rawText: string): string {
  if (!rawText) return "";

  let text = rawText;

  // Remove decorative separator noise like __ or repetitive ---
  text = text.replace(/^__+$/gm, "");
  text = text.replace(/\n{3,}/g, "\n\n");

  // Remove standalone raw LaTeX delimiters ($$ or $) around math lines while preserving content
  text = text.replace(/\$\$([\s\S]*?)\$\$/g, (_, inner) => formatMathExpression(formatChemicalFormula(inner.trim())));
  text = text.replace(/\$([^$\n]+)\$/g, (_, inner) => formatMathExpression(formatChemicalFormula(inner.trim())));

  // Apply math and chemical formatting to standalone formulas or powers
  text = formatMathExpression(formatChemicalFormula(text));

  return text;
}

/**
 * Extracts pure plain text from a markdown string (for copying as plain text or voice reading).
 */
export function extractPlainTextFromMarkdown(markdownText: string): string {
  if (!markdownText) return "";

  let plain = markdownText;

  // Remove code block markers
  plain = plain.replace(/```[\s\S]*?```/g, (match) => {
    return match.replace(/```[a-z]*\n?/gi, "").replace(/```/g, "");
  });

  // Convert math/chem notation
  plain = sanitizeEducationalText(plain);

  // Strip Markdown headings (#, ##, ###)
  plain = plain.replace(/^#{1,6}\s+/gm, "");

  // Strip bold/italics
  plain = plain.replace(/\*\*([^*]+)\*\*/g, "$1");
  plain = plain.replace(/\*([^*]+)\*/g, "$1");
  plain = plain.replace(/__([^_]+)__/g, "$1");
  plain = plain.replace(/_([^_]+)_/g, "$1");

  // Strip inline code `...`
  plain = plain.replace(/`([^`]+)`/g, "$1");

  // Strip blockquote markers
  plain = plain.replace(/^>\s+/gm, "");

  // Strip bullet markers
  plain = plain.replace(/^[\s*-]+\s+/gm, "• ");

  return plain.trim();
}

/**
 * Converts educational Markdown into rich HTML format suitable for pasting into Word/Docs.
 */
export function convertMarkdownToRichHtml(markdownText: string): string {
  const cleanText = sanitizeEducationalText(markdownText);
  const lines = cleanText.split("\n");
  let html = "<div style='font-family: Arial, sans-serif; line-height: 1.6; color: #1e293b;'>";

  let inList = false;
  let inCode = false;
  let codeBuffer = "";

  for (let line of lines) {
    const trimmed = line.trim();

    if (trimmed.startsWith("```")) {
      if (inCode) {
        html += `<pre style='background: #1e293b; color: #f8fafc; padding: 12px; border-radius: 8px; font-family: monospace;'><code>${codeBuffer}</code></pre>`;
        codeBuffer = "";
        inCode = false;
      } else {
        inCode = true;
      }
      continue;
    }

    if (inCode) {
      codeBuffer += line + "\n";
      continue;
    }

    if (inList && !trimmed.startsWith("*") && !trimmed.startsWith("-") && !trimmed.match(/^[0-9]+\./)) {
      html += "</ul>";
      inList = false;
    }

    if (trimmed.startsWith("# ")) {
      html += `<h1 style='color: #0f172a; font-size: 22px; font-weight: bold; margin-top: 16px; margin-bottom: 8px;'>${trimmed.replace(/^#\s+/, "")}</h1>`;
    } else if (trimmed.startsWith("## ")) {
      html += `<h2 style='color: #1e1b4b; font-size: 18px; font-weight: bold; margin-top: 14px; margin-bottom: 6px; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px;'>${trimmed.replace(/^##\s+/, "")}</h2>`;
    } else if (trimmed.startsWith("### ")) {
      html += `<h3 style='color: #312e81; font-size: 16px; font-weight: bold; margin-top: 12px; margin-bottom: 4px;'>${trimmed.replace(/^###\s+/, "")}</h3>`;
    } else if (trimmed.startsWith("* ") || trimmed.startsWith("- ")) {
      if (!inList) {
        html += "<ul style='padding-left: 20px; margin: 8px 0;'>";
        inList = true;
      }
      const itemText = trimmed.replace(/^[\s*-]+\s+/, "").replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
      html += `<li style='margin-bottom: 4px;'>${itemText}</li>`;
    } else if (trimmed.startsWith("> ")) {
      const quoteText = trimmed.replace(/^>\s+/, "").replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
      html += `<blockquote style='background: #f0f9ff; border-left: 4px solid #0284c7; margin: 8px 0; padding: 10px 14px; color: #0369a1;'>${quoteText}</blockquote>`;
    } else if (!trimmed) {
      html += "<br/>";
    } else {
      const pText = trimmed.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
      html += `<p style='margin: 6px 0;'>${pText}</p>`;
    }
  }

  if (inList) html += "</ul>";
  html += "</div>";

  return html;
}
