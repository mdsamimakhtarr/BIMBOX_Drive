
import React, { useEffect, useState } from "react";
import axios from "axios";
import { FiUpload, FiTrash2, FiLoader } from "react-icons/fi";
import "./SyncRelease.css";

const API = "http://localhost:5000/api/files";

export default function SyncRelease() {
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [syncingId, setSyncingId] = useState(null);

  // Fetch Files
  const fetchFiles = async () => {
    try {
      const res = await axios.get(API);
      setFiles(res.data || []);
    } catch (err) {
      console.error("Fetch error:", err);
    }
  };

  useEffect(() => {
    fetchFiles();
    // autodownload for login
     if(window.electronAPI){
      window.electronAPI.downloadSyncedFiles();
     }
  }, []);

  useEffect(() => {
  if (!window.electronAPI) return;

  const handler = (data) => {
    console.log("Received in React:", data);

    setFiles((prev) =>
      prev.map((file) =>
        file.path.replace(/\\/g, "/") ===
        data.file.replace(/\\/g, "/")
          ? { ...file, status: data.status }
          : file
      )
    );
  };

  window.electronAPI.onSyncStatus(handler);

  return () => {
    // prevent duplicate listeners
    window.electronAPI.removeAllListeners &&
      window.electronAPI.removeAllListeners("sync-status");
  };
}, []);


  const handleFileChange = async (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      setUploading(true);

      await axios.post(`${API}/upload`, formData);
      await fetchFiles();

    } catch (err) {
      console.error("Upload failed:", err);
      alert("Upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  // Delete File
  const handleDelete = async (id, name) => {
    try {
      setDeletingId(id);
      await axios.delete(`${API}/${name}`);
      await fetchFiles();
    } catch (err) {
      console.error("Delete failed:", err);
    } finally {
      setDeletingId(null);
    }
  };

const handleSync = async (id, name, path) => {
  try {
    setSyncingId(id);

    await axios.post(`${API}/sync/${name}`);

    //  Tell Electron sync completed
    if (window.electronAPI && path) {
      window.electronAPI.markSynced(path);
    }

    await fetchFiles();

  } catch (err) {
    console.error("Sync failed:", err);
  } finally {
    setSyncingId(null);
  }
};

const handleLogout = async () => {
  try {
    await axios.post("http://localhost:5000/api/auth/logout");

    localStorage.removeItem("token");
    localStorage.removeItem("user");

    window.location.reload();
  } catch (err) {
    console.log(err);
  }
};


  return (
    <div className="sync-container">
      <div className="header">
        <h2>Sync & Release</h2>


        <button onClick={handleLogout} style={{background:"yellow",height:"40px",width:"100px",borderRadius:"10px",font:"10px"}}>
         Logout
        </button>

        <label className="upload-btn">
          {uploading ? (
            <>
              <FiLoader className="spin-icon" />
              Uploading...
            </>
          ) : (
            <>
              <FiUpload />
              Upload
            </>
          )}

          <input
            type="file"
            accept=".pdf,.docx,.txt"
            onChange={handleFileChange}
            style={{ display: "none" }}
            disabled={uploading}
          />
        </label>
      </div>

      <table className="file-table">
        <thead>
          <tr>
            <th>File Name</th>
            <th>Version</th>
            <th>Date</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {files.length === 0 ? (
            <tr>
              <td colSpan="5" className="empty">
                No files found
              </td>
            </tr>
          ) : (
            files.map((file) => (
              <tr key={file._id}>
                <td>{file.name}</td>
                <td>v{file.version}</td>
                <td>
                  {file.updatedAt
                    ? new Date(file.updatedAt).toLocaleDateString()
                    : "-"}
                </td>

                <td>
                  <span className={`status ${file.status}`}>
                    {file.status}
                  </span>
                </td>

                <td style={{ display: "flex", gap: "10px" }}>
                  
                  {/* Sync Button Only When Status is "changed" */}
                  {file.status === "changed" && (
                    <button
                      className="sync-btn"
                      onClick={() => handleSync(file._id, file.name,file.path)}
                      disabled={syncingId === file._id}
                    >
                      {syncingId === file._id ? (
                        <FiLoader className="spin-icon" />
                      ) : (
                        "Sync"
                      )}
                    </button>
                  )}

                  <button
                    className="delete-btn"
                    onClick={() =>
                      handleDelete(file._id, file.name)
                    }
                    disabled={deletingId === file._id}
                  >
                    {deletingId === file._id ? (
                      <FiLoader className="spin-icon" />
                    ) : (
                      <FiTrash2 />
                    )}
                  </button>

                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div> 
  );
}





















