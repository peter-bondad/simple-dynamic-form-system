import { CommonMimeType, DynamicFieldValue, FieldInterfaces } from "@/constants/field-types";
// Assuming shared-helpers functions are now safely implemented to return [] if value is null/undefined,
// OR we apply a check before calling them. We will apply the check in this file for safety,
// as the original prompt did not include the revised shared-helpers.
import { requiredCheck, lengthCheck, numberRangeCheck, optionCheck, dateCheck, validateFileSize, validateMimeType } from "./shared-helpers";

function validateFieldValues(fields: DynamicFieldValue[]) {
  const errors: Record<string, string[]> = {};

  fields.forEach((field) => {
    const type = field.fieldType as keyof FieldInterfaces;
    const validator = validatorFieldTypes[type];

    if (validator) {
      const errs = validator(field as any);
      if (errs.length) {
        errors[field.name] = (errors[field.name] ?? []).concat(errs);
      }
    }
  });

  return Object.keys(errors).length > 0 ? errors : true;
}


type ValidatorsType = {
  [K in keyof FieldInterfaces]: (field: FieldInterfaces[K]) => string[];
};

function runValueCheck<T>(field: { value: T | undefined | null }, check: () => string[]): string[] {
  return field.value !== undefined && field.value !== null ? check() : [];
}

const validatorFieldTypes: ValidatorsType = {

  // --- Text-based ---
  text: (field) => {
    const requiredErrors = requiredCheck(field.value, field.label, field.required);
    if (requiredErrors.length > 0) return requiredErrors;
    
    return runValueCheck(field, () => 
      lengthCheck(field.value as string, field.label, field.minLength, field.maxLength)
    );
  },

  textarea: (field) => {
    const requiredErrors = requiredCheck(field.value, field.label, field.required);
    if (requiredErrors.length > 0) return requiredErrors;
    
    return runValueCheck(field, () => 
      lengthCheck(field.value as string, field.label, field.minLength, field.maxLength)
    );
  },

  email: (field) => {
    const errors = requiredCheck(field.value, field.label, field.required);

    runValueCheck(field, () => {
      if (field.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value)) {
        errors.push(`${field.label} must be a valid email address.`);
      }
      return [];
    });

    return errors;
  },

  password: (field) => {
    const requiredErrors = requiredCheck(field.value, field.label, field.required);
    if (requiredErrors.length > 0) return requiredErrors;

    return runValueCheck(field, () => 
      lengthCheck(field.value as string, field.label, field.minLength, field.maxLength)
    );
  },

  url: (field) => {
    const errors = requiredCheck(field.value, field.label, field.required);
    
    runValueCheck(field, () => {
      try {
        new URL(field.value as string);
      } catch {
        errors.push(`${field.label} must be a valid URL.`);
      }
      return [];
    });
    return errors;
  },

  phone: (field) => {
    const errors = requiredCheck(field.value, field.label, field.required);
    
    runValueCheck(field, () => {
      if (field.value && !/^\+?[0-9\s-]+$/.test(field.value)) {
        errors.push(`${field.label} must be a valid phone number.`);
      }
      return [];
    });
    return errors;
  },

  number: (field) => {
    const requiredErrors = requiredCheck(field.value, field.label, field.required);
    if (requiredErrors.length > 0) return requiredErrors;

    return runValueCheck(field, () => 
      numberRangeCheck(field.value as number, field.label, field.min, field.max)
    );
  },

  // --- Choice-based ---
  select: (field) => {
    const requiredErrors = requiredCheck(field.value, field.label, field.required);
    if (requiredErrors.length > 0) return requiredErrors;

    return runValueCheck(field, () => 
      optionCheck(field.value as string, field.options, field.label)
    );
  },

  multiselect: (field) => {
    const requiredErrors = requiredCheck(field.value, field.label, field.required);
    if (requiredErrors.length > 0) return requiredErrors;
    
    // Note: For multiselect, value is an array, which is handled correctly by requiredCheck, 
    // but runValueCheck is still needed if the field is omitted entirely (value is undefined).
    return runValueCheck(field, () => 
      optionCheck(field.value as string[], field.options, field.label)
    );
  },

  radio: (field) => {
    const requiredErrors = requiredCheck(field.value, field.label, field.required);
    if (requiredErrors.length > 0) return requiredErrors;

    return runValueCheck(field, () => 
      optionCheck(field.value as string, field.options, field.label)
    );
  },

  checkbox: (field) => [
    // This field type is typically boolean (requiredCheck handles false being an error), 
    // no further check needed as it doesn't use the problematic helpers.
    ...requiredCheck(field.value, field.label, field.required),
  ],

  checkboxes: (field) => {
    const requiredErrors = requiredCheck(field.value, field.label, field.required);
    if (requiredErrors.length > 0) return requiredErrors;

    return runValueCheck(field, () => 
      optionCheck(field.value as string[], field.options, field.label)
    );
  },

  // --- Date & Time ---
  date: (field) => {
    const requiredErrors = requiredCheck(field.value, field.label, field.required);
    if (requiredErrors.length > 0) return requiredErrors;

    return runValueCheck(field, () => 
      dateCheck(field.value as string, field.label, field.allowPast, field.allowFuture)
    );
  },

  time: (field) => {
    const errors = requiredCheck(field.value, field.label, field.required);

    runValueCheck(field, () => {
      if (field.value && !/^\d{2}:\d{2}(:\d{2})?$/.test(field.value)) {
        errors.push(`${field.label} must be in HH:mm or HH:mm:ss format.`);
      }
      return [];
    });
    return errors;
  },

  datetime: (field) => {
    const requiredErrors = requiredCheck(field.value, field.label, field.required);
    if (requiredErrors.length > 0) return requiredErrors;

    return runValueCheck(field, () => 
      dateCheck(field.value as string, field.label, field.allowPast, field.allowFuture)
    );
  },

  // --- Files ---
  file: (field) => {
    const errors = requiredCheck(field.value, field.label, field.required);
    // These helpers operate on `size` and `mimeType` from the field definition, which should be safe 
    // even if `value` is undefined, but they should ideally run only if there's a file value.
    // Assuming size/mimeType are undefined if no file, we keep the original structure for them.
    errors.push(...validateFileSize(field.size, field.maxSizeMB, field.label));
    errors.push(...validateMimeType(field.mimeType as CommonMimeType, field.accept, field.label));
    return errors;
  },

  files: (field) => {
    const errors: string[] = [
      // Required check: value might be undefined
      ...requiredCheck(field.value ?? [], field.label, field.required),
    ];
  
    // Validate sizes safely
    (field.sizes ?? []).forEach((size, i) => {
      errors.push(...validateFileSize(size, field.maxSizeMB, `${field.label} #${i + 1}`));
    });
  
    // Validate MIME types safely
    (field.mimeTypes ?? []).forEach((mime: CommonMimeType, i) => {
      errors.push(...validateMimeType(mime, field.accept, `${field.label} #${i + 1}`));
    });
  
    return errors;
  },
  
};

export { validateFieldValues }