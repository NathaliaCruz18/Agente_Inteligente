import { useRef } from "react";

interface UseFilePickerOptions {
  multiple?: boolean;
  accept?: string;
  onFilesSelected?: (files: File[]) => void;
}

export const useFilePicker = ({
  multiple = false,
  accept,
  onFilesSelected,
}: UseFilePickerOptions = {}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const onFilesSelectedRef = useRef(onFilesSelected);
  onFilesSelectedRef.current = onFilesSelected;

  const openFilePicker = () => {
    let input = inputRef.current;
    if (!input) {
      input = document.createElement("input");
      input.type = "file";
      input.multiple = multiple;
      if (accept) {
        input.accept = accept;
      }
      inputRef.current = input;
    }

    input.onchange = (e: Event) => {
      const target = e.target as HTMLInputElement;
      if (target.files && target.files.length > 0) {
        const filesArray = Array.from(target.files);
        onFilesSelectedRef.current?.(filesArray);
      }
      target.value = "";
    };

    input.click();
  };

  return {
    openFilePicker,
  };
};
