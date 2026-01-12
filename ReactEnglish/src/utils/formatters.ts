/**
 * Format price thành VND
 * @param price - Giá tiền
 * @returns String đã format (ví dụ: "100.000 ₫" hoặc "Miễn phí")
 */
export const formatPrice = (price: number): string => {
  if (price === 0) return "Miễn phí";
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(price);
};

/**
 * Format date thành định dạng vi-VN
 * @param dateString - Date string hoặc Date object
 * @param options - Options cho format
 * @returns String đã format (ví dụ: "15/12/2024")
 */
export const formatDate = (
  dateString?: string | Date | null,
  options?: Intl.DateTimeFormatOptions
): string => {
  if (!dateString) return "-";
  
  try {
    const date = typeof dateString === "string" ? new Date(dateString) : dateString;
    if (isNaN(date.getTime())) {
      return String(dateString);
    }
    
    return date.toLocaleDateString("vi-VN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      ...options,
    });
  } catch {
    return String(dateString);
  }
};

/**
 * Format duration từ phút sang định dạng dễ đọc
 * @param minutes - Số phút
 * @returns String đã format (ví dụ: "2h 30p" hoặc "45 phút")
 */
export const formatDuration = (minutes: number): string => {
  if (minutes < 60) {
    return `${minutes} phút`;
  }
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours}h ${mins}p` : `${hours}h`;
};

/**
 * Format duration từ giờ sang định dạng dễ đọc
 * @param hours - Số giờ
 * @returns String đã format (ví dụ: "2.5h" hoặc "1h")
 */
export const formatDurationHours = (hours: number): string => {
  if (hours === Math.floor(hours)) {
    return `${hours}h`;
  }
  return `${hours.toFixed(1)}h`;
};

/**
 * Format số thành định dạng có dấu phẩy ngăn cách hàng nghìn
 * @param num - Số cần format
 * @returns String đã format (ví dụ: "1.000")
 */
export const formatNumber = (num: number): string => {
  return new Intl.NumberFormat("vi-VN").format(num);
};

