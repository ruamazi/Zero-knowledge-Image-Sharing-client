import { useState } from "react";
import axios from "axios";
import { sha256Hex, decryptBuffer } from "../utils/crypto";
import { apiUrl } from "./Upload";

export default function Decode() {
 const [inputCode, setInputCode] = useState("");
 const [status, setStatus] = useState("");
 const [imageUrl, setImageUrl] = useState(null);

 async function handleDecode(e) {
  e.preventDefault();
  if (!inputCode) return setStatus("Please enter your code.");

  setStatus("Looking up image...");
  const codeHash = await sha256Hex(inputCode);

  try {
   const lookup = await axios.get(`${apiUrl}/api/lookup/${codeHash}`);
   const { url, iv, mimeType } = lookup.data;
   console.log({ url, iv, mimeType });

   setStatus("Downloading encrypted data...");
   const resp = await fetch(url);
   const encryptedBuffer = await resp.arrayBuffer();

   setStatus("Decrypting...");
   const decrypted = await decryptBuffer(encryptedBuffer, inputCode, iv);

   const blob = new Blob([decrypted], { type: mimeType });
   const objectUrl = URL.createObjectURL(blob);
   setImageUrl(objectUrl);
   setStatus("✅ Successfully decrypted!");
  } catch (err) {
   setStatus("❌ Failed: " + (err.response?.data?.error || err.message));
  }
 }

 return (
  <div className="space-y-4">
   <form onSubmit={handleDecode} className="space-y-3">
    <input
     type="text"
     value={inputCode}
     onChange={(e) => setInputCode(e.target.value)}
     placeholder="Enter your secret code"
     className="w-full border rounded p-2"
    />
    <button
     type="submit"
     className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 w-full"
    >
     Decode & View
    </button>
   </form>

   <p className="text-sm text-gray-100">{status}</p>

   {imageUrl && (
    <div className="mt-4">
     <img
      src={imageUrl}
      alt="Decrypted"
      className="max-w-full rounded shadow border"
     />
     <a
      href={imageUrl}
      download
      className="block mt-2 text-blue-400 text-sm hover:underline"
     >
      Download Image
     </a>
    </div>
   )}
  </div>
 );
}
