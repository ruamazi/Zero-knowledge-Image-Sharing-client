import { useState } from "react";
import Upload from "./pages/Upload";
import Decode from "./pages/Decode";

function App() {
 const [view, setView] = useState("upload");
 return (
  <div className="max-w-3xl mx-auto p-6">
   <header className="flex items-center justify-between mb-6">
    <h1 className="text-2xl font-bold">Zero-knowledge Image Sharing</h1>
    <div className="space-x-2">
     <button
      onClick={() => setView("upload")}
      className="px-3 py-1 bg-blue-600 text-white rounded"
     >
      Upload
     </button>
     <button
      onClick={() => setView("decode")}
      className="px-3 py-1 bg-green-600 text-white rounded"
     >
      Decode
     </button>
    </div>
   </header>

   {view === "upload" ? <Upload /> : <Decode />}
  </div>
 );
}

export default App;
