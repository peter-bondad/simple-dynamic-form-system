import { FieldType } from "@/database/models/field.model";

// ---------- Base ----------
interface BaseField {
  label: string;
  name:string;
  required?: boolean;
  order: number;
  config?: Record<string, unknown>; // generic extra rules (validations, accept rules, etc.)
}

// ---------- Choice Option ----------
interface BaseOption {
  label: string;
  value: string | number;
}

// ---------- Text-based ----------
interface TextField extends BaseField {
  fieldType: Extract<FieldType, "text" | "textarea">;
  value: string;
  minLength?: number;
  maxLength?: number;
}

interface EmailField extends BaseField {
  fieldType: Extract<FieldType, "email">;
  value: string;
}

interface PasswordField extends BaseField {
  fieldType: Extract<FieldType, "password">;
  value: string;
  minLength?: number;
  maxLength?: number;
}

interface UrlField extends BaseField {
  fieldType: Extract<FieldType, "url">;
  value: string;
}

interface PhoneField extends BaseField {
  fieldType: Extract<FieldType, "phone">;
  value: string;
}

interface NumberField extends BaseField {
  fieldType: Extract<FieldType, "number">;
  value: number;
  min?: number;
  max?: number;
}

// ---------- Choice-based ----------
interface SelectField extends BaseField {
  fieldType: Extract<FieldType, "select">;
  value: string;
  options: BaseOption[];
}

interface MultiSelectField extends BaseField {
  fieldType: Extract<FieldType, "multiselect">;
  value: string[];
  options: BaseOption[];
}

interface RadioField extends BaseField {
  fieldType: Extract<FieldType, "radio">;
  value: string;
  options: BaseOption[];
}

interface CheckboxField extends BaseField {
  fieldType: Extract<FieldType, "checkbox">;
  value: boolean;
}

interface CheckboxesField extends BaseField {
  fieldType: Extract<FieldType, "checkboxes">;
  value: string[];
  options: BaseOption[];
}

// ---------- Date & Time ----------
interface DateField extends BaseField {
  fieldType: Extract<FieldType, "date">;
  value: string; // YYYY-MM-DD
  allowPast?: boolean;
  allowFuture?: boolean;
}

interface TimeField extends BaseField {
  fieldType: Extract<FieldType, "time">;
  value: string; // HH:mm or HH:mm:ss
}

interface DateTimeField extends BaseField {
  fieldType: Extract<FieldType, "datetime">;
  value: string; // ISO 8601 string
  allowPast?: boolean;
  allowFuture?: boolean;
}

export type CommonMimeType =
  // Images
  | "image/jpeg"
  | "image/png"
  | "image/webp"
  | "image/gif"
  | "image/svg+xml"
  // Documents
  | "application/pdf"
  | "text/plain"
  | "application/msword"
  | "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

  export const COMMON_MIME_TYPES: CommonMimeType[] = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
    "image/svg+xml",
    "application/pdf",
    "text/plain",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ];
// ---------- Files ----------
interface FileField extends BaseField {
  fieldType: Extract<FieldType, "file">;
  value: string;       // URL, filename, or base64
  size?: number;       // in bytes
  mimeType?: CommonMimeType;   // optional, for type validation
  maxSizeMB?: number;
  accept?: CommonMimeType[];
}

interface FilesField extends BaseField {
  fieldType: Extract<FieldType, "files">;
  value: string[];    // URLs or filenames
  sizes?: number[];   // parallel array to value[]
  mimeTypes?: CommonMimeType[];
  maxSizeMB?: number;
  accept?: CommonMimeType[];
}


// ---------- Field Interfaces Map ----------
interface FieldInterfaces {
  text: TextField;
  textarea: TextField;
  email: EmailField;
  password: PasswordField;
  url: UrlField;
  phone: PhoneField;
  number: NumberField;

  select: SelectField;
  multiselect: MultiSelectField;
  radio: RadioField;
  checkbox: CheckboxField;
  checkboxes: CheckboxesField;

  date: DateField;
  time: TimeField;
  datetime: DateTimeField;

  file: FileField;
  files: FilesField;
}

// ---------- Union Type ----------
export type DynamicFieldValue = FieldInterfaces[keyof FieldInterfaces];

// ---------- Export ----------
export type {
  BaseField,
  BaseOption,
  TextField,
  EmailField,
  PasswordField,
  UrlField,
  PhoneField,
  NumberField,
  SelectField,
  MultiSelectField,
  RadioField,
  CheckboxField,
  CheckboxesField,
  DateField,
  TimeField,
  DateTimeField,
  FileField,
  FilesField,
  FieldInterfaces,
};
