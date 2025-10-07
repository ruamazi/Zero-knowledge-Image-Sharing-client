import { useState } from "react";
import axios from "axios";
import { generateCode, sha256Hex, encryptBuffer } from "../utils/crypto";

export const apiUrl = "http://localhost:3030";

export default function Upload() {
 const [file, setFile] = useState(null);
 const [status, setStatus] = useState("");
 const [code, setCode] = useState("");

 async function handleUpload(e) {
  e.preventDefault();
  if (!file) return setStatus("Please select a file first.");

  setStatus("Encrypting your image...");
  const codeLocal = generateCode(16); // 16 bytes -> 32 hex characters
  setCode(codeLocal);

  const arrayBuffer = await file.arrayBuffer();
  const { ivHex, encrypted } = await encryptBuffer(arrayBuffer, codeLocal);
  const codeHash = await sha256Hex(codeLocal);

  setStatus("Uploading encrypted image...");

  const form = new FormData();
  form.append("file", new Blob([encrypted]), file.name + ".enc");
  form.append("codeHash", codeHash);
  form.append("iv", ivHex);
  form.append("mimeType", file.type || "application/octet-stream");

  try {
   await axios.post(`${apiUrl}/api/upload`, form, {
    headers: { "Content-Type": "multipart/form-data" },
   });
   setStatus("✅ Upload complete! Save your code securely below.");
  } catch (err) {
   setStatus("❌ Upload failed: " + (err.response?.data?.error || err.message));
  }
 }

 return (
  <div className="space-y-4">
   <form onSubmit={handleUpload} className="space-y-3">
    <input
     type="file"
     onChange={(e) => setFile(e.target.files?.[0] || null)}
     className="block w-full border rounded p-2"
    />
    <button
     type="submit"
     className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 w-full"
    >
     Encrypt & Upload
    </button>
   </form>

   <p className="text-sm text-gray-300">{status}</p>

   {code && (
    <div className="mt-4 bg-gray-100 p-4 rounded border border-gray-200">
     <p className="font-semibold text-sm mb-1 text-gray-500">
      Your secret code:
     </p>
     <code className="block break-all text-xs text-red-600">{code}</code>
     <p className="text-xs text-gray-900 mt-1">
      ⚠️ Keep this code safe. Without it, your image cannot be recovered.
     </p>
    </div>
   )}
  </div>
 );
}
