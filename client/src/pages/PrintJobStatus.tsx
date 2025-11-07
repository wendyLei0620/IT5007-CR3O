import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Package, Clock, CheckCircle, XCircle, Loader, ArrowLeft } from 'lucide-react';

interface PrintJob {
  id?: string;
  jobId?: string;
  name?: string;
  status?: string;
  createdAt?: string;
  updatedAt?: string;
  fileUrl?: string;
  description?: string;
  progress?: number;
  estimatedCompletion?: string;
}

const PrintJobStatus = () => {
  const { jobId } = useParams<{ jobId: string }>();
  const navigate = useNavigate();
  const [job, setJob] = useState<PrintJob | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!jobId) {
      setError('No job ID provided');
      setLoading(false);
      return;
    }

    fetchJobStatus();
    // Poll every 5 seconds for updates
    const interval = setInterval(fetchJobStatus, 5000);
    return () => clearInterval(interval);
  }, [jobId]);

  const fetchJobStatus = async () => {
    try {
      const response = await fetch(`/api/prints/${jobId}`);
      const data = await response.json();

      if (response.ok) {
        setJob(data.job || data.data || data);
        setError('');
      } else {
        setError(data.error || data.message || 'Failed to fetch job status');
      }
    } catch (err) {
      console.error('Error fetching job:', err);
      setError('Network error. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status?: string) => {
    switch (status?.toLowerCase()) {
      case 'completed':
      case 'success':
        return <CheckCircle className="w-12 h-12 text-green-400" />;
      case 'failed':
      case 'error':
        return <XCircle className="w-12 h-12 text-red-400" />;
      case 'processing':
      case 'printing':
        return <Loader className="w-12 h-12 text-cyan-400 animate-spin" />;
      case 'pending':
      case 'queued':
        return <Clock className="w-12 h-12 text-yellow-400" />;
      default:
        return <Package className="w-12 h-12 text-gray-400" />;
    }
  };

  const getStatusColor = (status?: string) => {
    switch (status?.toLowerCase()) {
      case 'completed':
      case 'success':
        return 'text-green-400 border-green-400 bg-green-900/20';
      case 'failed':
      case 'error':
        return 'text-red-400 border-red-400 bg-red-900/20';
      case 'processing':
      case 'printing':
        return 'text-cyan-400 border-cyan-400 bg-cyan-900/20';
      case 'pending':
      case 'queued':
        return 'text-yellow-400 border-yellow-400 bg-yellow-900/20';
      default:
        return 'text-gray-400 border-gray-400 bg-gray-900/20';
    }
  };

  if (loading && !job) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="text-center">
          <Loader className="w-12 h-12 text-cyan-400 animate-spin mx-auto mb-4" />
          <p className="text-gray-400">Loading job status...</p>
        </div>
      </div>
    );
  }

  if (error && !job) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="w-full max-w-lg mx-4 bg-gray-800 p-10 rounded-2xl shadow-2xl border border-gray-700 text-center">
          <XCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <h2 className="text-2xl font-zen-dots text-white mb-2">Error</h2>
          <p className="text-gray-400 mb-6">{error}</p>
          <button
            onClick={() => navigate('/')}
            className="px-8 py-3 bg-cyan-600 text-white font-zen-dots rounded-lg hover:bg-cyan-700 transition-colors"
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[70vh] py-16">
      <div className="w-full max-w-3xl mx-4 lg:mx-auto">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-400 hover:text-cyan-400 mb-6 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Back
        </button>

        {/* Job Card */}
        <div className="bg-gray-800 rounded-2xl shadow-2xl border border-gray-700 overflow-hidden">
          {/* Header */}
          <div className="bg-gray-900/50 p-6 border-b border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-zen-dots text-white mb-1">
                  {job?.name || 'Print Job'}
                </h1>
                <p className="text-sm text-gray-400">
                  Job ID: {job?.id || job?.jobId || jobId}
                </p>
              </div>
              <div className="text-right">
                {getStatusIcon(job?.status)}
              </div>
            </div>
          </div>

          {/* Status Badge */}
          <div className="p-6">
            <div className="flex items-center justify-center mb-6">
              <span
                className={`px-6 py-2 rounded-full border font-zen-dots text-sm uppercase ${getStatusColor(
                  job?.status
                )}`}
              >
                {job?.status || 'Unknown'}
              </span>
            </div>

            {/* Progress Bar (if available) */}
            {job?.progress !== undefined && (
              <div className="mb-6">
                <div className="flex justify-between text-sm text-gray-400 mb-2">
                  <span>Progress</span>
                  <span>{job.progress}%</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-3 overflow-hidden">
                  <div
                    className="bg-cyan-400 h-full transition-all duration-500"
                    style={{ width: `${job.progress}%` }}
                  />
                </div>
              </div>
            )}

            {/* Job Details */}
            <div className="space-y-4">
              {job?.description && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-300 mb-1">Description</h3>
                  <p className="text-gray-400">{job.description}</p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                {job?.createdAt && (
                  <div>
                    <h3 className="text-sm font-semibold text-gray-300 mb-1">Created</h3>
                    <p className="text-gray-400 text-sm">
                      {new Date(job.createdAt).toLocaleString()}
                    </p>
                  </div>
                )}

                {job?.updatedAt && (
                  <div>
                    <h3 className="text-sm font-semibold text-gray-300 mb-1">Last Updated</h3>
                    <p className="text-gray-400 text-sm">
                      {new Date(job.updatedAt).toLocaleString()}
                    </p>
                  </div>
                )}

                {job?.estimatedCompletion && (
                  <div className="col-span-2">
                    <h3 className="text-sm font-semibold text-gray-300 mb-1">
                      Estimated Completion
                    </h3>
                    <p className="text-gray-400 text-sm">
                      {new Date(job.estimatedCompletion).toLocaleString()}
                    </p>
                  </div>
                )}
              </div>

              {job?.fileUrl && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-300 mb-2">File</h3>
                  <a
                    href={job.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-cyan-400 hover:text-cyan-300 text-sm underline"
                  >
                    View File
                  </a>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-3 mt-8 pt-6 border-t border-gray-700">
              <button
                onClick={() => navigate('/upload')}
                className="flex-1 py-3 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors font-zen-dots"
              >
                Upload Another
              </button>
              <button
                onClick={() => navigate('/')}
                className="flex-1 py-3 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700 transition-colors font-zen-dots"
              >
                Go Home
              </button>
            </div>
          </div>
        </div>

        {/* Auto-refresh indicator */}
        <p className="text-center text-xs text-gray-500 mt-4">
          Status updates automatically every 5 seconds
        </p>
      </div>
    </div>
  );
};

export default PrintJobStatus;
