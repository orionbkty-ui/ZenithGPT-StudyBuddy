import { SavedItem } from "../types";

/**
 * Saves a revision item (flashcard, mnemonic, formula, etc.) to the user's persistent profile notebook.
 */
export function saveToProfileNotebook(item: Omit<SavedItem, "id" | "savedAt">): boolean {
  try {
    const existingStr = localStorage.getItem("zenith_saved_items");
    const existing: SavedItem[] = existingStr ? JSON.parse(existingStr) : [];
    
    // Guard against duplicates
    const isDuplicate = existing.some(
      x => x.type === item.type && x.title === item.title && x.content === item.content
    );
    
    if (isDuplicate) {
      alert(`"${item.title}" is already saved in your revision notebook!`);
      return false;
    }
    
    const newItem: SavedItem = {
      ...item,
      id: `saved-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      savedAt: new Date().toLocaleDateString()
    };
    
    existing.unshift(newItem);
    localStorage.setItem("zenith_saved_items", JSON.stringify(existing));
    
    // Increment study XP in stats
    const statsStr = localStorage.getItem("zenith_learning_stats");
    if (statsStr) {
      const stats = JSON.parse(statsStr);
      stats.xp = Math.min(500, stats.xp + 15);
      if (stats.xp >= 500) {
        stats.level += 1;
        stats.xp = 0;
      }
      localStorage.setItem("zenith_learning_stats", JSON.stringify(stats));
    }

    alert(`✓ Successfully saved "${item.title}" to your profile notebook! (+15 XP)`);
    return true;
  } catch (err) {
    console.error("Failed to save to notebook", err);
    return false;
  }
}
