import { BaseOption, CommonMimeType } from "@/constants/field-types";
import { parseISO, isValid, startOfDay, isBefore, isAfter } from "date-fns";

// --- Shared helpers ---
function requiredCheck(value: unknown, label: string, required?: boolean): string[] {
    if (!required) return [];
  
    if (value === null || value === undefined) return [`${label} is required.`];
  
    if (typeof value === "string" && value.trim() === "") return [`${label} is required.`];
  
    if (Array.isArray(value) && value.length === 0) return [`${label} is required.`];
  
    if (typeof value === "boolean" && value === false) return [`${label} must be checked.`];

    return [];
  }
  
  function lengthCheck(value: string, label: string, min?: number, max?: number): string[] {
    const errors: string[] = [];
    if (min !== undefined && value.trim().length < min) {
      errors.push(`${label} must be at least ${min} characters.`);
    }
    if (max !== undefined && value.trim().length > max) {
      errors.push(`${label} must not exceed ${max} characters.`);
    }
    return errors;
  }
  
  function numberRangeCheck(value: number, label: string, min?: number, max?: number): string[] {
    const errors: string[] = [];
    if (min !== undefined && value < min) {
      errors.push(`${label} must be at least ${min}.`);
    }
    if (max !== undefined && value > max) {
      errors.push(`${label} must be at most ${max}.`);
    }
    return errors;
  }
  
  function optionCheck(value: string | string[], options: BaseOption[], label: string): string[] {
    const errors: string[] = [];
    
    const validValues = new Set(options.map(option => option.value));

    if (Array.isArray(value)) {
        if (value.some(v => !validValues.has(v))) {
            errors.push(`${label} contains invalid selections.`);
        }
    } else {
        if (value && !validValues.has(value)) {
            errors.push(`${label} must be one of the allowed options.`);
       }
    }
    
    return errors;
}
  
  function dateCheck(
    value: string | Date,
    label: string,
    allowPast?: boolean,
    allowFuture?: boolean
  ): string[] {
    const errors: string[] = [];
  
    let date: Date;
  
    if (value instanceof Date) {
      date = value;
    } else {
      date = parseISO(value);
    }
  
    // 1. Valid date format
    if (!isValid(date)) {
      errors.push(`${label} must be a valid date.`);
      return errors;
    }
  
    // 2. Compare using startOfDay to ignore time components if it's a plain date
    const now = startOfDay(new Date());
    const target = startOfDay(date);
  
    // 3. Disallow past dates
    if (allowPast === false && isBefore(target, now)) {
      errors.push(`${label} cannot be in the past.`);
    }
  
    // 4. Disallow future dates
    if (allowFuture === false && isAfter(target, now)) {
      errors.push(`${label} cannot be in the future.`);
    }
  
    return errors;
  }
  

  function validateFileSize(
    size: number | undefined,
    maxSizeMB: number | undefined,
    label: string
  ): string[] {
    if (size === undefined || maxSizeMB === undefined) return [];
    const sizeMB = size / (1024 * 1024);
    if (sizeMB > maxSizeMB) {
      return [`${label} must not exceed ${maxSizeMB} MB.`];
    }
    return [];
  }
  
  function validateMimeType(
    mimeType: CommonMimeType | undefined,
    accept: CommonMimeType[] | undefined,
    label: string
  ): string[] {
    if (mimeType && accept && !accept.includes(mimeType)) {
      return [`${label} must be one of: ${accept.join(", ")}`];
    }
    return [];
  }
  
  
  export { dateCheck, lengthCheck, numberRangeCheck, optionCheck, requiredCheck, validateFileSize, validateMimeType }