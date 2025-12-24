import React, { useState } from "react";
import * as XLSX from "xlsx";

const ExcelUpload = ({ file, setFile, columns, setColumns, onUploadSuccess, setBlocks }) => {
  const [isUploading, setIsUploading] = useState(false);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    setFile(selectedFile);

    if (!selectedFile) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const data = new Uint8Array(event.target.result);
      const workbook = XLSX.read(data, { type: "array" });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

      setColumns(jsonData[0] || []);

      setBlocks([]);
    };
    reader.readAsArrayBuffer(selectedFile);
  };

  const handleUpload = async () => {
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("http://localhost:5000/api/script/upload", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Upload failed");

      await res.json();
      onUploadSuccess();
    } catch (err) {
      console.error(err);
    } finally {
      setIsUploading(false);
    }
  };

  return (
   <div className="bg-white rounded-xl p-4 flex flex-col w-[50vw] mx-auto shadow">

      <h2 className="text-xl font-semibold mb-4">Upload Excel File</h2>

      <div className="space-y-2 mb-4">
        <label className="block text-sm font-medium">Select Excel File</label>
        <input
          type="file"
          accept=".xlsx, .xls"
          onChange={handleFileChange}
          className="border p-2 rounded w-full"
        />
        <div className="text-sm text-gray-600 mt-1">{file ? file.name : "No file selected"}</div>
      </div>

      <div className="mb-4 flex-1 h-full max-h-72 overflow-y-auto border p-3 rounded bg-gray-50">
        <h3 className="font-medium mb-2">Columns Preview</h3>
        {columns.length > 0 ? (
          <ul className="list-disc pl-5 space-y-1">
            {columns.map((col, i) => (
              <li key={i}>{col}</li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-gray-500 italic">No columns yet.</p>
        )}
      </div>

      <div className="flex justify-end gap-2 mt-auto">
        <button
          onClick={() => {
            setFile(null);
            setColumns([]);
            setBlocks([]);
          }}
          className="border px-3 py-1 rounded"
        >
          Cancel
        </button>
        <button
          onClick={handleUpload}
          disabled={isUploading}
          className={`px-3 py-1 rounded text-white ${isUploading ? "bg-gray-400" : "bg-indigo-500 hover:bg-indigo-700"}`}
        >
          {isUploading ? "Uploading..." : "Upload"}
        </button>
      </div>
    </div>
  );
};

export default ExcelUpload;
