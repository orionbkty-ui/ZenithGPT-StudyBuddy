/**
 * Utility to trigger KaTeX math and chemistry auto-rendering on dynamic content.
 */
export function triggerMathRenderer() {
  if (typeof window !== "undefined" && (window as any).renderMathInElement) {
    // Run after DOM has updated
    setTimeout(() => {
      try {
        (window as any).renderMathInElement(document.body, {
          delimiters: [
            { left: "$$", right: "$$", display: true },
            { left: "$", right: "$", display: false },
            { left: "\\(", right: "\\)", display: false },
            { left: "\\[", right: "\\[", display: true }
          ],
          throwOnError: false,
        });
      } catch (error) {
        console.warn("KaTeX rendering failed:", error);
      }
    }, 100);
  }
}
