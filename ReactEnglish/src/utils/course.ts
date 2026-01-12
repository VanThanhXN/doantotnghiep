/**
 * Lấy màu sắc cho level của course
 * @param level - Level của course (beginner, intermediate, advanced)
 * @returns Hex color code
 */
export const getLevelColor = (level: string): string => {
  switch (level) {
    case "beginner":
      return "#10b981";
    case "intermediate":
      return "#f59e0b";
    case "advanced":
      return "#ef4444";
    default:
      return "#6b7280";
  }
};

/**
 * Lấy label tiếng Việt cho level của course
 * @param level - Level của course (beginner, intermediate, advanced)
 * @returns Label tiếng Việt
 */
export const getLevelLabel = (level: string): string => {
  switch (level) {
    case "beginner":
      return "Cơ bản";
    case "intermediate":
      return "Trung bình";
    case "advanced":
      return "Nâng cao";
    default:
      return level;
  }
};

/**
 * Lấy thông tin badge cho level (cho admin pages)
 * @param level - Level của course
 * @param levelStyles - Object chứa CSS classes cho từng level
 * @returns Object chứa label và class
 */
export const getLevelBadge = (
  level: string,
  levelStyles?: {
    beginner: string;
    intermediate: string;
    advanced: string;
  }
): { label: string; class: string; color?: string } => {
  const label = getLevelLabel(level);
  const color = getLevelColor(level);
  
  if (levelStyles) {
    const classMap: Record<string, string> = {
      beginner: levelStyles.beginner,
      intermediate: levelStyles.intermediate,
      advanced: levelStyles.advanced,
    };
    return {
      label,
      class: classMap[level] || "",
      color,
    };
  }
  
  return { label, class: "", color };
};

