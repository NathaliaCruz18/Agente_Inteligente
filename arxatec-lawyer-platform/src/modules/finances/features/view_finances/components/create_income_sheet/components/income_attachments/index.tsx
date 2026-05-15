import { useRef, useState } from "react";
import { Collapsible } from "../../../collapsible";
import { DraftFileCard, SectionHeader } from "./components";

export type Props = {
  draftFiles: File[];
  onDraftFilesChange: (files: File[]) => void;
  disabled?: boolean;
};

export const IncomeAttachments = ({
  draftFiles,
  onDraftFilesChange,
  disabled,
}: Props) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [listOpen, setListOpen] = useState(true);

  const onChangeFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList?.length) return;
    const newFiles = Array.from(fileList);
    e.target.value = "";
    onDraftFilesChange([...draftFiles, ...newFiles]);
  };

  const removeAt = (index: number) => {
    onDraftFilesChange(draftFiles.filter((_, i) => i !== index));
  };

  const openFilePicker = () => {
    if (disabled) return;
    inputRef.current?.click();
  };

  const hasItems = draftFiles.length !== 0;

  return (
    <div className="px-4 mt-1">
      <div className="flex items-center justify-between gap-2">
        <input
          ref={inputRef}
          type="file"
          className="sr-only"
          onChange={onChangeFile}
          disabled={disabled}
          multiple
          aria-label="Añadir archivo al borrador"
        />
        <SectionHeader
          hasItems={hasItems}
          listOpen={listOpen}
          onToggleList={() => setListOpen((v) => !v)}
          onAddClick={openFilePicker}
          disabled={disabled}
        />
      </div>

      {hasItems && (
        <div className="pl-4">
          <div className="relative mt-1 pl-4 border-l-2 border-border/70">
            <Collapsible open={listOpen}>
              <div className="mt-1 space-y-1 grid md:grid-cols-3 gap-2">
                {draftFiles.map((file, i) => (
                  <DraftFileCard
                    key={i}
                    file={file}
                    onRemove={() => removeAt(i)}
                    disabled={disabled}
                  />
                ))}
              </div>
            </Collapsible>
          </div>
        </div>
      )}
    </div>
  );
};
