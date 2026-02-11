import { useEffect, useState } from "react";
import {
  FaCheckCircle,
  FaTimesCircle,
  FaCloudUploadAlt,
  FaSyncAlt,
  FaTrash,
} from "react-icons/fa";
import { ImSpinner2 } from "react-icons/im";
import "../components/syncRelease.css";

export default function SyncRelease() {
  const [files, setFiles] = useState([]);

  useEffect(() => {
    if (!window.electron) return;

    window.electron.onSyncStatus((data) => {
      const fileName = data.file.split("\\").pop();

      setFiles((prev) => {
        const existing = prev.find((f) => f.name === fileName);

        // 🆕 If file not exists → add new
        if (!existing) {
          return [
            ...prev,
            {
              id: Date.now(),
              name: fileName,
              version: "v1.0",
              date: new Date().toLocaleDateString(),
              status: data.status,
            },
          ];
        }

        // 🆕 Auto version increment on file change
        let newVersion = existing.version;

        if (data.status === "file-changed") {
          const current = parseFloat(existing.version.replace("v", ""));
          newVersion = `v${(current + 0.1).toFixed(1)}`;
        }

        return prev.map((f) =>
          f.name === fileName
            ? {
                ...f,
                status: data.status,
                version: newVersion,
                date: new Date().toLocaleDateString(),
              }
            : f
        );
      });
    });
  }, []);

  const handleUpload = async () => {
    if (!window.electron) return;

    const file = await window.electron.selectFile();
    if (!file) return;

    await window.electron.saveFile(file);
  };

  /* ---------- STATUS WITH ICONS ---------- */
  const renderStatus = (status) => {
    if (status === "file-changed")
      return (
        <span className="status changed">
          <FaSyncAlt /> File Changed
        </span>
      );

    if (status === "syncing")
      return (
        <span className="status syncing">
          <ImSpinner2 className="spin" /> Syncing
        </span>
      );

    if (status === "success")
      return (
        <span className="status success">
          <FaCheckCircle /> Synced
        </span>
      );

    if (status === "error")
      return (
        <span className="status error">
          <FaTimesCircle /> Error
        </span>
      );

    if (status === "deleted")
      return (
        <span className="status deleted">
          <FaTrash /> Deleted
        </span>
      );

    return <span className="status idle">—</span>;
  };

  return (
    <div className="sync-container">
      <div className="header">
        <h2>Sync & Release</h2>

        <button className="upload-btn" onClick={handleUpload}>
          <FaCloudUploadAlt /> Upload
        </button>
      </div>

      <table className="file-table">
        <thead>
          <tr>
            <th>File name</th>
            <th>Version</th>
            <th>Date</th>
            <th>Status</th>
          </tr>
        </thead>

        <tbody>
          {files.length === 0 && (
            <tr>
              <td colSpan="4" className="empty">
                No files yet
              </td>
            </tr>
          )}

          {files.map((file) => (
            <tr key={file.id}>
              <td>{file.name}</td>
              <td>{file.version}</td>
              <td>{file.date}</td>
              <td>{renderStatus(file.status)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
