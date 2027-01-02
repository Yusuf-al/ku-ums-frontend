import { File, FileArchive, FileSpreadsheet, FileText, type LucideIcon } from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  zip: FileArchive,
  xls: FileSpreadsheet,
  xlsx: FileSpreadsheet,
  pdf: FileText,
  doc: FileText,
  docx: FileText,
};

/** The icon for a document, by the ending of its name. */
export function ChatFileIcon({ name }: { name: string }) {
  const Icon = ICONS[name.split(".").pop()?.toLowerCase() ?? ""] ?? File;
  return <Icon size={20} />;
}
