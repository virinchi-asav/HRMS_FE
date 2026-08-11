import { useLocation } from "react-router-dom";
import KmsFileViewerContent from "../../components/KmsFileViewerContent";

export default function KmsViewFile() {
  const location = useLocation();
  const file = location.state?.file;

  if (!file) {
    return (
      <div className="text-center text-muted py-5">
        <p>No file selected. Browse for a file from the Document Library to view it here.</p>
      </div>
    );
  }

  return (
    <div>
      <h5 className="mb-3">{file.title || file.fileName}</h5>
      <KmsFileViewerContent file={file} />
    </div>
  );
}
