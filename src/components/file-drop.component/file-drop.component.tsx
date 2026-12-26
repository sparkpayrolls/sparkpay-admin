import UploadIcon from "@mui/icons-material/FileUpload";
import { ChangeEvent, DragEvent, useState } from "react";

type FileDropProps = {
  /** Endings that are allowed, such as .pdf */
  accept: string[];
  hint: string;
  disabled?: boolean;
  onFiles(files: File[]): void;
  /** Called with the names of the files that are not allowed */
  onRefused(names: string[]): void;
};

/** A box to press or drop files on. Works from the keyboard too. */
export const FileDrop = (props: FileDropProps) => {
  const { accept, hint, disabled, onFiles, onRefused } = props;
  const [over, setOver] = useState(false);

  const take = (list: FileList | null) => {
    const files = Array.from(list || []);
    const allowed = (file: File) =>
      accept.some((ending) => file.name.toLowerCase().endsWith(ending));
    const refused = files.filter((file) => !allowed(file));

    // always called, so an earlier message goes away
    if (files.length) onRefused(refused.map((file) => file.name));
    if (files.length > refused.length) onFiles(files.filter(allowed));
  };

  const onDrop = (event: DragEvent) => {
    event.preventDefault();
    setOver(false);
    if (!disabled) take(event.dataTransfer.files);
  };

  const onChange = (event: ChangeEvent<HTMLInputElement>) => {
    take(event.target.files);
    // so the same file can be chosen again after it is removed
    event.target.value = "";
  };

  return (
    <label
      className={`file-drop${over ? " file-drop--over" : ""}`}
      onDragOver={(event) => {
        event.preventDefault();
        setOver(!disabled);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={onDrop}
    >
      <input
        type="file"
        multiple
        accept={accept.join(",")}
        disabled={disabled}
        onChange={onChange}
      />
      <UploadIcon />
      <span>
        {over ? (
          <b>Drop the file here</b>
        ) : (
          <>
            <b>Upload a file</b> or drag and drop
          </>
        )}
      </span>
      <small>{hint}</small>
    </label>
  );
};
