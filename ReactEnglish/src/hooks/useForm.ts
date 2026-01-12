import { useState, useCallback, useRef } from "react";

type ValidationRule<T> = {
  validator: (value: any, formData: T) => boolean;
  message: string;
};

type FieldValidation<T> = {
  [K in keyof T]?: ValidationRule<T>[];
};

interface UseFormOptions<T> {
  initialValues: T;
  validateOnChange?: boolean;
  validateOnBlur?: boolean;
  validation?: FieldValidation<T>;
  onSubmit?: (values: T) => void | Promise<void>;
}

interface UseFormReturn<T> {
  values: T;
  errors: Partial<Record<keyof T, string>>;
  touched: Partial<Record<keyof T, boolean>>;
  isValid: boolean;
  isSubmitting: boolean;
  setFieldValue: <K extends keyof T>(field: K, value: T[K]) => void;
  setFieldError: <K extends keyof T>(
    field: K,
    error: string | undefined
  ) => void;
  setFieldTouched: <K extends keyof T>(field: K, touched: boolean) => void;
  handleChange: <K extends keyof T>(field: K) => (value: T[K]) => void;
  handleBlur: <K extends keyof T>(field: K) => () => void;
  handleSubmit: (e?: React.FormEvent) => Promise<void>;
  resetForm: () => void;
  resetField: <K extends keyof T>(field: K) => void;
  setValues: (values: Partial<T> | ((prev: T) => T)) => void;
  validateField: <K extends keyof T>(field: K) => string | undefined;
  validateForm: () => boolean;
}

/**
 * Hook để quản lý form state, validation và submission
 * @param options Configuration options
 * @returns Form utilities và state
 */
export const useForm = <T extends Record<string, any>>({
  initialValues,
  validateOnChange = false,
  validateOnBlur = true,
  validation,
  onSubmit,
}: UseFormOptions<T>): UseFormReturn<T> => {
  const [values, setValues] = useState<T>(initialValues);
  const [errors, setErrors] = useState<Partial<Record<keyof T, string>>>({});
  const [touched, setTouched] = useState<Partial<Record<keyof T, boolean>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const initialValuesRef = useRef<T>(initialValues);

  // Validate một field
  const validateField = useCallback(
    <K extends keyof T>(field: K): string | undefined => {
      if (!validation || !validation[field]) {
        return undefined;
      }

      const rules = validation[field]!;
      const value = values[field];

      for (const rule of rules) {
        if (!rule.validator(value, values)) {
          return rule.message;
        }
      }

      return undefined;
    },
    [values, validation]
  );

  // Validate toàn bộ form
  const validateForm = useCallback((): boolean => {
    if (!validation) {
      return true;
    }

    const newErrors: Partial<Record<keyof T, string>> = {};

    (Object.keys(validation) as Array<keyof T>).forEach((field) => {
      const error = validateField(field);
      if (error) {
        newErrors[field] = error;
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [validation, validateField]);

  // Set giá trị của một field
  const setFieldValue = useCallback(
    <K extends keyof T>(field: K, value: T[K]) => {
      setValues((prev) => ({ ...prev, [field]: value }));

      // Clear error khi user nhập
      if (errors[field]) {
        setErrors((prev) => {
          const newErrors = { ...prev };
          delete newErrors[field];
          return newErrors;
        });
      }

      // Validate on change nếu được bật
      if (validateOnChange) {
        const error = validateField(field);
        if (error) {
          setErrors((prev) => ({ ...prev, [field]: error }));
        }
      }
    },
    [errors, validateOnChange, validateField]
  );

  // Set error của một field
  const setFieldError = useCallback(
    <K extends keyof T>(field: K, error: string | undefined) => {
      setErrors((prev) => {
        if (error === undefined) {
          const newErrors = { ...prev };
          delete newErrors[field];
          return newErrors;
        }
        return { ...prev, [field]: error };
      });
    },
    []
  );

  // Set touched state của một field
  const setFieldTouched = useCallback(
    <K extends keyof T>(field: K, touched: boolean) => {
      setTouched((prev) => ({ ...prev, [field]: touched }));
    },
    []
  );

  // Handle change event
  const handleChange = useCallback(
    <K extends keyof T>(field: K) =>
      (value: T[K]) => {
        setFieldValue(field, value);
      },
    [setFieldValue]
  );

  // Handle blur event
  const handleBlur = useCallback(
    <K extends keyof T>(field: K) =>
      () => {
        setFieldTouched(field, true);
        if (validateOnBlur) {
          const error = validateField(field);
          if (error) {
            setFieldError(field, error);
          }
        }
      },
    [setFieldTouched, validateOnBlur, validateField, setFieldError]
  );

  // Handle form submission
  const handleSubmit = useCallback(
    async (e?: React.FormEvent) => {
      e?.preventDefault();

      // Mark all fields as touched
      const allFields = Object.keys(values) as Array<keyof T>;
      const newTouched = allFields.reduce(
        (acc, field) => {
          acc[field] = true;
          return acc;
        },
        {} as Partial<Record<keyof T, boolean>>
      );
      setTouched(newTouched);

      // Validate form
      if (!validateForm()) {
        return;
      }

      if (!onSubmit) {
        return;
      }

      setIsSubmitting(true);
      try {
        await onSubmit(values);
      } catch (error) {
        console.error("Form submission error:", error);
      } finally {
        setIsSubmitting(false);
      }
    },
    [values, validateForm, onSubmit]
  );

  // Reset form về initial values
  const resetForm = useCallback(() => {
    setValues(initialValuesRef.current);
    setErrors({});
    setTouched({});
    setIsSubmitting(false);
  }, []);

  // Reset một field về initial value
  const resetField = useCallback(
    <K extends keyof T>(field: K) => {
      setFieldValue(field, initialValuesRef.current[field]);
      setFieldTouched(field, false);
      setFieldError(field, undefined);
    },
    [setFieldValue, setFieldTouched, setFieldError]
  );

  // Update initial values ref khi initialValues thay đổi
  initialValuesRef.current = initialValues;

  // Set values with support for Partial or function
  const setValuesHandler = useCallback(
    (newValues: Partial<T> | ((prev: T) => T)) => {
      if (typeof newValues === "function") {
        setValues(newValues);
      } else {
        setValues((prev) => ({ ...prev, ...newValues }));
      }
    },
    []
  );

  const isValid = Object.keys(errors).length === 0;

  return {
    values,
    errors,
    touched,
    isValid,
    isSubmitting,
    setFieldValue,
    setFieldError,
    setFieldTouched,
    handleChange,
    handleBlur,
    handleSubmit,
    resetForm,
    resetField,
    setValues: setValuesHandler,
    validateField,
    validateForm,
  };
};
