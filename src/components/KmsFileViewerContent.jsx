const IMAGE_EXT = ["jpg", "jpeg", "png", "gif", "bmp"];
const VIDEO_EXT = ["mp4", "avi", "mkv", "mov", "wmv"];
const OFFICE_EXT = ["pdf", "ppt", "pptx", "doc", "docx", "xls", "xlsx", "csv"];
const OFFICE_VIEWER_NOTE_EXT = ["ppt", "pptx", "doc", "docx", "xls", "xlsx", "csv"];

function getExtension(name) {
  return (name || "").split(".").pop()?.toLowerCase() || "";
}

export default function KmsFileViewerContent({ file }) {
  if (!file) return null;
  const ext = getExtension(file.fileName);

  if (IMAGE_EXT.includes(ext)) {
    return <img src={file.filePath} alt={file.title || file.fileName} style={{ maxWidth: "100%" }} />;
  }
  if (VIDEO_EXT.includes(ext)) {
    return (
      <video controls autoPlay style={{ maxWidth: "100%" }}>
        <source src={file.filePath} />
      </video>
    );
  }
  if (OFFICE_EXT.includes(ext)) {
    return (
      <div>
        {OFFICE_VIEWER_NOTE_EXT.includes(ext) && (
          <div className="alert alert-info py-2 small">
            A browser viewer extension may be required to preview this file type.
          </div>
        )}
        <iframe title={file.title || file.fileName} src={file.filePath} style={{ width: "100%", height: "70vh", border: 0 }} />
      </div>
    );
  }
  return <p className="text-muted">Unsupported file type.</p>;
}
