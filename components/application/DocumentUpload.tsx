import { useEffect, useState } from "react";
import { resumeField, validateResume } from "../../schemas/application";
import type { StepProps } from "./StepFields";

export function DocumentPreview({ filename, file }: { filename?: string; file?: File }) {
  const [previewUrl, setPreviewUrl] = useState<string>();
  useEffect(() => {
    if (!file) {
      setPreviewUrl(undefined);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return filename ? (
    <div>
      <p role="status">Selected file: {filename}</p>
      {previewUrl && file?.name === filename && (
        <a className="text-link" href={previewUrl} target="_blank" rel="noreferrer">Preview PDF</a>
      )}
    </div>
  ) : <p role="status">No file selected.</p>;
}

export function DocumentUpload({ values, setValue, onFile }: StepProps & { onFile: (file?: File) => void }) {
  const [file, setFile] = useState<File>();
  return (
    <>
      <label className="upload">
        <strong>Resume PDF *</strong>
        <span>Choose a fictional PDF up to 5 MB.</span>
        <input type="file" accept=".pdf,application/pdf" onChange={(event) => {
          const selected = event.target.files?.[0];
          if (!selected) return;
          setFile(validateResume(selected) ? selected : undefined);
          onFile(selected);
        }} />
      </label>
      <button type="button" className="button secondary" onClick={() => {
        setFile(undefined);
        setValue(resumeField, "demo-resume.pdf");
      }}>Use demo document</button>
      <DocumentPreview filename={values[resumeField]} file={file} />
      <p className="fine">The draft saves the filename only.</p>
    </>
  );
}
