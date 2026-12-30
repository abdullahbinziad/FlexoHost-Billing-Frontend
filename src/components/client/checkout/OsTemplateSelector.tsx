"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface OsTemplateSelectorProps {
  options: string[];
  selected: string;
  onSelect: (osTemplate: string) => void;
}

export function OsTemplateSelector({ options, selected, onSelect }: OsTemplateSelectorProps) {
  return (
    <div className="space-y-4">
      <h2 className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-gray-100">Operating System</h2>
      <Select value={selected} onValueChange={onSelect}>
        <SelectTrigger aria-label="Operating system" className="h-11">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((name) => (
            <SelectItem key={name} value={name}>{name}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
