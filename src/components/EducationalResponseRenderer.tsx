import React, { useState } from "react";
import { 
  Copy, Check, FileText, Code, Share2, Sparkles, 
  BookOpen, ChevronDown, Table as TableIcon, Lightbulb, 
  Volume2, CheckCircle2, FileSpreadsheet, Layers
} from "lucide-react";
import { 
  sanitizeEducationalText, 
  extractPlainTextFromMarkdown, 
  convertMarkdownToRichHtml,
  formatMathExpression,
  formatChemicalFormula
} from "../utils/textbookFormatter";

interface EducationalResponseRendererProps {
  content: string;
  msgId?: string;
  timestamp?: string;
  onReadAloud?: () => void;
  isSpeaking?: boolean;
}

export const EducationalResponseRenderer: React.FC<EducationalResponseRendererProps> = ({
  content,
  msgId = "response-msg",
  timestamp,
  onReadAloud,
  isSpeaking = false
}) => {
  const [copiedFormat, setCopiedFormat] = useState<string | null>(null);
  const [showCopyMenu, setShowCopyMenu] = useState(false);
  const [copiedCodeIndex, setCopiedCodeIndex] = useState<number | null>(null);

  // Sanitized content
  const cleanContent = sanitizeEducationalText(content);

  // Clipboard copy handler
  const handleCopy = async (type: "formatted" | "plain" | "markdown" | "html") => {
    try {
      if (type === "markdown") {
        await navigator.clipboard.writeText(content);
        setCopiedFormat("Markdown");
      } else if (type === "plain") {
        const plainText = extractPlainTextFromMarkdown(content);
        await navigator.clipboard.writeText(plainText);
        setCopiedFormat("Plain Text");
      } else if (type === "formatted") {
        const formattedText = cleanContent;
        await navigator.clipboard.writeText(formattedText);
        setCopiedFormat("Formatted Text");
      } else if (type === "html") {
        const htmlContent = convertMarkdownToRichHtml(content);
        const plainText = extractPlainTextFromMarkdown(content);

        // Copy as both HTML and plain text using ClipboardItem if available
        if (typeof ClipboardItem !== "undefined") {
          const blobHtml = new Blob([htmlContent], { type: "text/html" });
          const blobText = new Blob([plainText], { type: "text/plain" });
          const item = new ClipboardItem({
            "text/html": blobHtml,
            "text/plain": blobText,
          });
          await navigator.clipboard.write([item]);
        } else {
          await navigator.clipboard.writeText(plainText);
        }
        setCopiedFormat("Rich HTML");
      }

      setShowCopyMenu(false);
      setTimeout(() => setCopiedFormat(null), 2500);
    } catch (err) {
      console.error("Failed to copy response:", err);
      // Fallback to simple clipboard write
      try {
        await navigator.clipboard.writeText(cleanContent);
        setCopiedFormat("Copied");
        setTimeout(() => setCopiedFormat(null), 2500);
      } catch (e) {
        console.error("Fallback clipboard failed", e);
      }
    }
  };

  // Copy code block snippet
  const handleCopyCode = async (codeText: string, index: number) => {
    try {
      await navigator.clipboard.writeText(codeText);
      setCopiedCodeIndex(index);
      setTimeout(() => setCopiedCodeIndex(null), 2000);
    } catch (err) {
      console.error("Failed to copy code snippet", err);
    }
  };

  // Web Share API
  const handleShare = async () => {
    const plainText = extractPlainTextFromMarkdown(content);
    if (navigator.share) {
      try {
        await navigator.share({
          title: "ZenithGPT Educational Lesson",
          text: plainText.substring(0, 500) + "...",
        });
      } catch (err) {
        console.log("Share dismissed or failed", err);
      }
    } else {
      handleCopy("formatted");
    }
  };

  // --- INLINE FORMATTING (BOLD, ITALIC, MATH, CHEMICAL) ---
  const renderInlineFormattedText = (text: string) => {
    if (!text) return null;

    // Apply chemical & math formatting on inline fragments
    const formattedText = formatMathExpression(formatChemicalFormula(text));

    // Bold regex **text**
    const boldRegex = /\*\*(.*?)\*\*/g;
    const parts: (string | React.ReactNode)[] = [];
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = boldRegex.exec(formattedText)) !== null) {
      if (match.index > lastIndex) {
        parts.push(formattedText.substring(lastIndex, match.index));
      }
      parts.push(
        <strong key={`bold-${match.index}`} className="font-bold text-slate-900 dark:text-slate-100 bg-amber-500/10 px-1 py-0.5 rounded-sm">
          {match[1]}
        </strong>
      );
      lastIndex = boldRegex.lastIndex;
    }

    if (lastIndex < formattedText.length) {
      parts.push(formattedText.substring(lastIndex));
    }

    return parts.length > 0 ? parts : formattedText;
  };

  // --- PARSE BLOCK ELEMENTS (Headings, Callouts, Tables, Code, Lists) ---
  const parseBlocks = (raw: string) => {
    const lines = raw.split("\n");
    const blocks: React.ReactNode[] = [];

    let codeBuffer: string[] = [];
    let codeLang = "";
    let inCode = false;

    let tableRows: string[][] = [];
    let inTable = false;

    lines.forEach((line, idx) => {
      const trimmed = line.trim();

      // 1. Code Block Parsing ```
      if (trimmed.startsWith("```")) {
        if (inCode) {
          const codeString = codeBuffer.join("\n");
          const codeIdx = blocks.length;
          blocks.push(
            <div key={`code-block-${idx}`} className="my-4 rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 shadow-md">
              <div className="flex items-center justify-between px-4 py-2 bg-slate-900 border-b border-slate-800 text-xs font-mono text-slate-400">
                <span className="flex items-center gap-1.5 font-bold uppercase text-indigo-400">
                  <Code className="h-3.5 w-3.5" />
                  {codeLang || "code"}
                </span>
                <button
                  onClick={() => handleCopyCode(codeString, codeIdx)}
                  className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white rounded-lg transition-all cursor-pointer font-sans text-[11px]"
                >
                  {copiedCodeIndex === codeIdx ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-400" />
                      <span className="text-emerald-400 font-bold">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      <span>Copy Code</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="p-4 overflow-x-auto text-xs md:text-sm font-mono text-emerald-300 leading-relaxed">
                <code>{codeString}</code>
              </pre>
            </div>
          );
          codeBuffer = [];
          inCode = false;
        } else {
          inCode = true;
          codeLang = trimmed.replace(/^```/, "").trim();
        }
        return;
      }

      if (inCode) {
        codeBuffer.push(line);
        return;
      }

      // 2. Table Parsing | Col 1 | Col 2 |
      if (trimmed.startsWith("|") && trimmed.endsWith("|")) {
        // Skip markdown separator line |---|---|
        if (trimmed.includes("---")) {
          return;
        }
        const cells = trimmed
          .split("|")
          .slice(1, -1)
          .map((c) => c.trim());
        
        if (!inTable) {
          inTable = true;
          tableRows = [];
        }
        tableRows.push(cells);
        return;
      } else if (inTable) {
        // End of table block
        inTable = false;
        if (tableRows.length > 0) {
          const header = tableRows[0];
          const body = tableRows.slice(1);
          blocks.push(
            <div key={`table-block-${idx}`} className="my-4 overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
              <table className="w-full text-left text-xs md:text-sm border-collapse">
                <thead>
                  <tr className="bg-indigo-600/10 dark:bg-indigo-950/40 border-b border-indigo-100 dark:border-slate-800">
                    {header.map((cell, cIdx) => (
                      <th key={cIdx} className="px-4 py-3 font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider text-[11px]">
                        {renderInlineFormattedText(cell)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 bg-white dark:bg-slate-900">
                  {body.map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-indigo-50/30 dark:hover:bg-slate-800/30 transition-colors">
                      {row.map((cell, cIdx) => (
                        <td key={cIdx} className="px-4 py-2.5 text-slate-700 dark:text-slate-300 font-medium">
                          {renderInlineFormattedText(cell)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
          tableRows = [];
        }
      }

      // 3. Callout / Formula Box (> Note: ...)
      if (trimmed.startsWith(">")) {
        const quoteText = trimmed.replace(/^>\s*/, "");
        blocks.push(
          <div key={`callout-${idx}`} className="my-3 p-4 rounded-2xl bg-linear-to-r from-indigo-50/80 via-blue-50/60 to-purple-50/50 dark:from-indigo-950/40 dark:to-slate-900 border-l-4 border-indigo-600 dark:border-indigo-500 shadow-2xs flex items-start gap-3">
            <Lightbulb className="h-5 w-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
            <div className="text-sm text-slate-800 dark:text-slate-200 font-medium leading-relaxed flex-1">
              {renderInlineFormattedText(quoteText)}
            </div>
          </div>
        );
        return;
      }

      // 4. Headings (#, ##, ###)
      if (trimmed.startsWith("###")) {
        blocks.push(
          <h4 key={`h3-${idx}`} className="text-base md:text-lg font-bold text-indigo-900 dark:text-indigo-300 mt-5 mb-2 flex items-center gap-2 font-display">
            <span className="h-2 w-2 rounded-full bg-indigo-600 dark:bg-indigo-400"></span>
            <span>{trimmed.replace(/^###\s*/, "")}</span>
          </h4>
        );
        return;
      }

      if (trimmed.startsWith("##")) {
        blocks.push(
          <div key={`h2-${idx}`} className="mt-6 mb-3 border-b border-indigo-100 dark:border-slate-800 pb-2">
            <h3 className="text-lg md:text-xl font-extrabold text-slate-900 dark:text-slate-100 font-display flex items-center gap-2.5">
              <BookOpen className="h-5 w-5 text-indigo-600 dark:text-indigo-400 shrink-0" />
              <span>{trimmed.replace(/^##\s*/, "")}</span>
            </h3>
          </div>
        );
        return;
      }

      if (trimmed.startsWith("#")) {
        blocks.push(
          <div key={`h1-${idx}`} className="my-4 p-4 rounded-2xl bg-indigo-600 text-white shadow-sm">
            <h2 className="text-xl md:text-2xl font-black font-display tracking-tight flex items-center gap-3">
              <Sparkles className="h-6 w-6 text-amber-300 shrink-0 animate-pulse" />
              <span>{trimmed.replace(/^#\s*/, "")}</span>
            </h2>
          </div>
        );
        return;
      }

      // 5. Bullet Lists (* or -)
      if (trimmed.startsWith("*") || trimmed.startsWith("-")) {
        const listText = trimmed.replace(/^[\s*-]+/, "");
        blocks.push(
          <div key={`bullet-${idx}`} className="flex items-start gap-2.5 my-1.5 pl-2">
            <span className="h-2 w-2 rounded-full bg-indigo-500 shrink-0 mt-2"></span>
            <p className="text-sm md:text-base text-slate-700 dark:text-slate-300 leading-relaxed flex-1">
              {renderInlineFormattedText(listText)}
            </p>
          </div>
        );
        return;
      }

      // 6. Numbered Lists (1., 2.)
      const numMatch = trimmed.match(/^([0-9]+)\.\s+(.*)/);
      if (numMatch) {
        blocks.push(
          <div key={`num-${idx}`} className="flex items-start gap-3 my-2 pl-1">
            <span className="h-6 w-6 rounded-lg bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
              {numMatch[1]}
            </span>
            <p className="text-sm md:text-base text-slate-700 dark:text-slate-300 leading-relaxed flex-1">
              {renderInlineFormattedText(numMatch[2])}
            </p>
          </div>
        );
        return;
      }

      // Empty spacing line
      if (!trimmed) {
        blocks.push(<div key={`spacer-${idx}`} className="h-2" />);
        return;
      }

      // Default paragraph line
      blocks.push(
        <p key={`p-${idx}`} className="text-sm md:text-base text-slate-700 dark:text-slate-300 leading-relaxed my-1.5" style={{ fontSize: "14px" }}>
          {renderInlineFormattedText(line)}
        </p>
      );
    });

    return blocks;
  };

  return (
    <div className="space-y-2 select-text" id={`edu-response-${msgId}`}>
      {/* Textbook Structured Response Content */}
      <div className="prose prose-slate dark:prose-invert max-w-none text-slate-800 dark:text-slate-200 leading-relaxed font-sans">
        {parseBlocks(cleanContent)}
      </div>

      {/* Modern Multi-Format One-Click Copy & Action Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 text-xs">
        <div className="flex items-center gap-2 relative">
          {/* Primary Quick Copy Button */}
          <button
            onClick={() => handleCopy("formatted")}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl border text-xs font-bold transition-all shadow-2xs cursor-pointer ${
              copiedFormat
                ? "bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 text-emerald-700 dark:text-emerald-400 scale-[1.02]"
                : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-750 hover:border-slate-300"
            }`}
            style={{ height: "23px", width: "130.516px" }}
            id={`btn-quick-copy-${msgId}`}
            title="Copy entire response in clean textbook format"
          >
            {copiedFormat ? (
              <>
                <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400 animate-bounce" />
                <span style={{ fontSize: "10px" }}>{copiedFormat === "Formatted Text" ? "✓ Copied!" : `✓ Copied ${copiedFormat}!`}</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                <span style={{ fontSize: "10px" }}>Copy Response</span>
              </>
            )}
          </button>

          {/* Copy Options Dropdown Trigger */}
          <div className="relative">
            <button
              onClick={() => setShowCopyMenu(!showCopyMenu)}
              className="p-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-all cursor-pointer"
              title="More Copy Options (Plain text, Markdown, Rich HTML)"
              id={`btn-copy-dropdown-${msgId}`}
            >
              <ChevronDown className={`h-4 w-4 transition-transform ${showCopyMenu ? "rotate-180" : ""}`} />
            </button>

            {/* Dropdown Menu */}
            {showCopyMenu && (
              <div className="absolute left-0 bottom-full mb-2 w-56 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl z-30 p-1.5 space-y-1">
                <button
                  onClick={() => handleCopy("formatted")}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-left text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-indigo-50 dark:hover:bg-slate-800 rounded-xl transition-all cursor-pointer"
                >
                  <Copy className="h-3.5 w-3.5 text-indigo-600" />
                  <div>
                    <p className="font-bold">Copy Textbook Text</p>
                    <p className="text-[10px] text-slate-400">With Unicode math symbols (a², H₂SO₄)</p>
                  </div>
                </button>

                <button
                  onClick={() => handleCopy("plain")}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-left text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-indigo-50 dark:hover:bg-slate-800 rounded-xl transition-all cursor-pointer"
                >
                  <FileText className="h-3.5 w-3.5 text-blue-600" />
                  <div>
                    <p className="font-bold">Copy as Plain Text</p>
                    <p className="text-[10px] text-slate-400">Stripped of all formatting tags</p>
                  </div>
                </button>

                <button
                  onClick={() => handleCopy("markdown")}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-left text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-indigo-50 dark:hover:bg-slate-800 rounded-xl transition-all cursor-pointer"
                >
                  <Code className="h-3.5 w-3.5 text-amber-600" />
                  <div>
                    <p className="font-bold">Copy as Markdown</p>
                    <p className="text-[10px] text-slate-400">Raw markdown syntax</p>
                  </div>
                </button>

                <button
                  onClick={() => handleCopy("html")}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-left text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-indigo-50 dark:hover:bg-slate-800 rounded-xl transition-all cursor-pointer"
                >
                  <Layers className="h-3.5 w-3.5 text-purple-600" />
                  <div>
                    <p className="font-bold">Copy with Formatting (HTML)</p>
                    <p className="text-[10px] text-slate-400">Best for MS Word & Google Docs</p>
                  </div>
                </button>
              </div>
            )}
          </div>

          {/* Share Button */}
          <button
            onClick={handleShare}
            className="p-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-500 hover:text-indigo-600 transition-all cursor-pointer"
            title="Share answer"
            id={`btn-share-${msgId}`}
          >
            <Share2 className="h-4 w-4" />
          </button>
        </div>

        {/* Read Aloud & Timestamp */}
        <div className="flex items-center gap-3">
          {onReadAloud && (
            <button
              onClick={onReadAloud}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border transition-all cursor-pointer ${
                isSpeaking
                  ? "bg-indigo-50 dark:bg-indigo-950/50 border-indigo-200 text-indigo-600 dark:text-indigo-400 font-bold"
                  : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
              style={{ fontSize: "10px" }}
              id={`btn-read-aloud-${msgId}`}
            >
              <Volume2 className={`h-4 w-4 ${isSpeaking ? "animate-pulse text-indigo-600" : ""}`} />
              <span>{isSpeaking ? "Speaking..." : "Read Aloud"}</span>
            </button>
          )}

          {timestamp && (
            <span className="text-[11px] text-slate-400 dark:text-slate-500 select-none font-medium" style={{ fontSize: "8px" }}>
              {timestamp}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
