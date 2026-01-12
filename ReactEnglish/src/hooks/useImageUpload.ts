import { useState, useCallback } from "react";

interface UseImageUploadReturn {
  imagePreview: string | null;
  imageFile: File | null;
  handleImageChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleRemoveImage: () => void;
  setImagePreview: (preview: string | null) => void;
  setImageFile: (file: File | null) => void;
  reset: () => void;
}

interface UseImageUploadOptions {
  onImageChange?: (file: File | null, preview: string | null) => void;
  maxSizeInMB?: number;
  acceptedFormats?: string[];
}

/**
 * Hook để xử lý upload và preview ảnh
 * @param options Object chứa callbacks và validation options
 * @returns Object chứa state và functions để xử lý ảnh
 */
export const useImageUpload = (
  options: UseImageUploadOptions = {}
): UseImageUploadReturn => {
  const {
    onImageChange,
    maxSizeInMB = 5,
    acceptedFormats = ["image/*"],
  } = options;

  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);

  const handleImageChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];

      if (!file) {
        return;
      }

      // Validate file type
      const isValidFormat = acceptedFormats.some((format) => {
        if (format === "image/*") {
          return file.type.startsWith("image/");
        }
        return file.type === format;
      });

      if (!isValidFormat) {
        alert(`Chỉ chấp nhận file ảnh: ${acceptedFormats.join(", ")}`);
        return;
      }

      // Validate file size
      const fileSizeInMB = file.size / (1024 * 1024);
      if (fileSizeInMB > maxSizeInMB) {
        alert(`File quá lớn. Kích thước tối đa: ${maxSizeInMB}MB`);
        return;
      }

      setImageFile(file);

      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        const preview = reader.result as string;
        setImagePreview(preview);
        onImageChange?.(file, preview);
      };
      reader.onerror = () => {
        alert("Lỗi khi đọc file ảnh");
      };
      reader.readAsDataURL(file);
    },
    [acceptedFormats, maxSizeInMB, onImageChange]
  );

  const handleRemoveImage = useCallback(() => {
    setImagePreview(null);
    setImageFile(null);
    onImageChange?.(null, null);
  }, [onImageChange]);

  const reset = useCallback(() => {
    setImagePreview(null);
    setImageFile(null);
  }, []);

  return {
    imagePreview,
    imageFile,
    handleImageChange,
    handleRemoveImage,
    setImagePreview,
    setImageFile,
    reset,
  };
};
