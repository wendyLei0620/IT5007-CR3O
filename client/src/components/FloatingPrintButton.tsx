import { useState } from 'react';
import { Loader, X } from 'lucide-react';

const FloatingPrintButton = () => {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handlePrint = async () => {
    // if (!file) {
    //   alert('Please select a file');
    //   return;
    // }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      // // Upload the file
      // const formData = new FormData();
      // formData.append('file', file);

      // const uploadResponse = await fetch('/api/upload', {
      //   method: 'POST',
      //   body: formData,
      // });

      // if (!uploadResponse.ok) {
      //   throw new Error('Failed to upload file');
      // }

      //Start the print
      const printResponse = await fetch('/api/print/', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
       },
        body: JSON.stringify({ orderId: localStorage.getItem('lastOrderNumber') }),
      });

      const printJson = await printResponse.json().catch(() => ({}));
      if (!printResponse.ok) {
        throw new Error(printJson?.message || `Start print failed (${printResponse.status})`);
      }

      alert('Print job started!');
      setFile(null);
      setExpanded(false);
    } catch (err) {
      alert('Error: ' + (err instanceof Error ? err.message : 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {expanded ? (
        <div className="bg-gray-800 border border-gray-700 rounded-lg shadow-2xl p-4 w-64">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-white font-zen-dots">Test Print</h3>
            <button
              onClick={() => setExpanded(false)}
              className="text-gray-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-300 mb-2">
              Select STL File:
            </label>
            <input
              type="file"
              accept=".stl,.obj,.glb,.gltf,.fbx,.3mf"
              onChange={handleFileChange}
              className="w-full text-sm text-gray-400 file:mr-2 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:bg-cyan-600 file:text-white hover:file:bg-cyan-700"
              disabled={loading}
            />
            {file && (
              <p className="text-xs text-gray-400 mt-2 truncate">
                Selected: {file.name}
              </p>
            )}
          </div>

          <button
            onClick={handlePrint}
            //disabled={!file || loading}
            disabled={loading}
            className="w-full py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg font-zen-dots disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader className="w-4 h-4 animate-spin" />
                Starting...
              </>
            ) : (
              '⚡ Start Print'
            )}
          </button>
        </div>
      ) : (
        <button
          onClick={() => setExpanded(true)}
          className="w-16 h-16 bg-orange-600 hover:bg-orange-700 text-white rounded-full shadow-lg flex items-center justify-center font-bold text-2xl transition-all hover:scale-110"
        >
          ⚡
        </button>
      )}
    </div>
  );
};

export default FloatingPrintButton;
