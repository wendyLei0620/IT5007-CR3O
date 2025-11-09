import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, FileUp, Loader } from 'lucide-react';

const ModelUpload = () => {
  const navigate = useNavigate();
  const [file, setFile] = useState<File | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      // Check file type (common 3D formats)
      const validExtensions = ['.stl', '.obj', '.glb', '.gltf', '.fbx', '.3mf'];
      const ext = selectedFile.name.toLowerCase().substring(selectedFile.name.lastIndexOf('.'));
      
      if (!validExtensions.includes(ext)) {
        setError('Please upload a valid 3D model file (.stl, .obj, .glb, .gltf, .fbx, .3mf)');
        return;
      }
      
      setFile(selectedFile);
      setError('');
      // Auto-fill name if empty
      if (!name) {
        setName(selectedFile.name.replace(/\.[^/.]+$/, ''));
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!file) {
      setError('Please select a file to upload');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('name', name);
      formData.append('description', description);

      const response = await fetch('/api/prints/upload', {
        method: 'POST',
        body: formData,
        // Don't set Content-Type header - browser will set it with boundary for multipart
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess(`Model uploaded successfully! Job ID: ${data.jobId || data.id || 'N/A'}`);
        // Optionally redirect to job page
        if (data.jobId || data.id) {
          setTimeout(() => {
            navigate(`/jobs/${data.jobId || data.id}`);
          }, 2000);
        }
      } else {
        setError(data.error || data.message || 'Upload failed');
      }
    } catch (err) {
      console.error('Upload error:', err);
      setError('Network error. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center py-16">
      <div className="w-full max-w-2xl mx-4 bg-gray-800 p-10 rounded-2xl shadow-2xl border border-gray-700">
        <div className="text-center mb-8">
          <Upload className="w-12 h-12 text-cyan-400 mx-auto mb-4" />
          <h2 className="text-3xl font-zen-dots text-white mb-2">Upload 3D Model</h2>
          <p className="text-gray-400">
            Upload your 3D model file to start a print job
          </p>
        </div>

        {error && (
          <div className="bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg text-sm mb-4">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-900/50 border border-green-700 text-green-300 px-4 py-3 rounded-lg text-sm mb-4">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* File Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              3D Model File *
            </label>
            <div className="relative">
              <input
                type="file"
                onChange={handleFileChange}
                accept=".stl,.obj,.glb,.gltf,.fbx,.3mf"
                className="hidden"
                id="file-upload"
                disabled={loading}
              />
              <label
                htmlFor="file-upload"
                className="flex items-center justify-center w-full px-4 py-8 border-2 border-dashed border-gray-600 rounded-lg cursor-pointer hover:border-cyan-400 transition-colors bg-gray-900/50"
              >
                <div className="text-center">
                  <FileUp className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-400">
                    {file ? file.name : 'Click to select a 3D model file'}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Supported: STL, OBJ, GLB, GLTF, FBX, 3MF
                  </p>
                </div>
              </label>
            </div>
          </div>

          {/* Model Name */}
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-300 mb-2">
              Model Name *
            </label>
            <input
              id="name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              placeholder="Enter model name"
              disabled={loading}
            />
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-300 mb-2">
              Description (optional)
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              placeholder="Add any notes or specifications"
              disabled={loading}
            />
          </div>

          {/* Submit Buttons */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="flex-1 py-3 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors font-zen-dots"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !file}
              className="flex-1 py-3 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700 transition-colors font-zen-dots disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader className="w-5 h-5 animate-spin" />
                  Uploading...
                </>
              ) : (
                'Upload Model'
              )}
            </button>
          </div>
        </form>

        <p className="text-xs text-gray-500 text-center mt-6">
          By uploading, you agree to our terms of service and privacy policy.
        </p>
      </div>
    </div>
  );
};

export default ModelUpload;
