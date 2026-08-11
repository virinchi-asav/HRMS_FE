import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import * as contentApi from "../../api/kmsContent";

function buildTree(files) {
  const root = { children: new Map(), files: [] };
  for (const file of files) {
    const pathParts = [file.category || "Uncategorized"];
    if (!(file.departmentId === 0 || file.accountId === 0)) {
      pathParts.push(file.department || "Unknown", file.account || "Unknown");
    }
    pathParts.push(file.subCategory || "General");

    let node = root;
    for (const part of pathParts) {
      if (!node.children) node.children = new Map();
      if (!node.children.has(part)) node.children.set(part, { name: part, children: undefined, files: [] });
      node = node.children.get(part);
    }
    node.files.push(file);
  }
  return root;
}

function FileLink({ file, onOpen }) {
  return (
    <button
      type="button"
      className="btn btn-link d-flex align-items-center gap-2 text-decoration-none text-dark py-1 ps-1"
      onClick={() => onOpen(file)}
    >
      <i className="bi bi-file-earmark text-muted" />
      <span className="text-truncate">{file.title || file.fileName}</span>
    </button>
  );
}

function TreeFolder({ name, node, onOpenFile }) {
  const [open, setOpen] = useState(false);
  const children = node.children ? Array.from(node.children.entries()) : [];

  return (
    <div>
      <button
        type="button"
        className="btn btn-link d-flex align-items-center gap-2 text-decoration-none text-dark py-1"
        onClick={() => setOpen((o) => !o)}
      >
        <i className={`bi ${open ? "bi-folder2-open" : "bi-folder"} text-warning`} />
        <span>{name}</span>
      </button>
      {open && (
        <div className="ps-4">
          {children.map(([childName, childNode]) => (
            <TreeFolder key={childName} name={childName} node={childNode} onOpenFile={onOpenFile} />
          ))}
          {node.files.map((file) => (
            <FileLink key={file.fileId} file={file} onOpen={onOpenFile} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function DocumentLibrary() {
  const navigate = useNavigate();
  const [searchValue, setSearchValue] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [grouped, setGrouped] = useState(null);
  const [loading, setLoading] = useState(false);

  function runSearch(term) {
    setLoading(true);
    contentApi
      .getContentDetails({ name: term })
      .then(setGrouped)
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    runSearch("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleSubmit(e) {
    e.preventDefault();
    setSearchTerm(searchValue);
    runSearch(searchValue);
  }

  function clearSearch() {
    setSearchValue("");
    setSearchTerm("");
    runSearch("");
  }

  function openFile(file) {
    // Best-effort activity log for the Admin Reports "KMS Usage" report - never block
    // or fail the navigation on it.
    contentApi.recordFileView(file.fileId).catch(() => {});
    navigate("/hrms/kms/view-file", { state: { file } });
  }

  const allFiles = (grouped || []).flatMap((g) => g.lmsContent || []);
  const tree = buildTree(allFiles);
  const topLevel = tree.children ? Array.from(tree.children.entries()) : [];

  return (
    <div>
      <h4 className="mb-3">Document Library</h4>

      <form className="d-flex mb-3" style={{ maxWidth: 480 }} onSubmit={handleSubmit}>
        <input
          className="form-control"
          placeholder="Search files"
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
        />
        {searchValue && (
          <button type="button" className="btn btn-outline-secondary ms-2" onClick={clearSearch}>
            <i className="bi bi-x" />
          </button>
        )}
        <button type="submit" className="btn btn-outline-primary ms-2">
          <i className="bi bi-search" />
        </button>
      </form>

      <div className="card shadow-sm">
        <div className="card-body">
          {loading && <p className="text-muted mb-0">Loading...</p>}

          {!loading && searchTerm !== "" && (
            <div>
              {allFiles.length === 0 && <p className="text-muted mb-0">No Documents Found!</p>}
              {allFiles.map((file) => (
                <FileLink key={file.fileId} file={file} onOpen={openFile} />
              ))}
            </div>
          )}

          {!loading && searchTerm === "" && (
            <div>
              {topLevel.length === 0 && <p className="text-muted mb-0">No Documents Found!</p>}
              {topLevel.map(([name, node]) => (
                <TreeFolder key={name} name={name} node={node} onOpenFile={openFile} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
