import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, Github, Globe, CheckCircle, ArrowRight, Code, Smartphone, Layout } from 'lucide-react';
import api from '../api';
import clsx from 'clsx';
import { motion } from 'framer-motion';

const NewScan = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        project_type: 'WEB',
        sourceType: 'url',
        url: '',
        file: null,
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const projectRes = await api.post('/projects/', {
                name: formData.name,
                description: formData.description,
                project_type: formData.project_type,
            });
            const projectId = projectRes.data.id;

            if (formData.sourceType === 'url' || formData.sourceType === 'git') {
                await api.post(`/projects/${projectId}/link_repository/`, {
                    url: formData.url,
                    branch: 'main'
                });
            } else if (formData.sourceType === 'upload' && formData.file) {
                const uploadData = new FormData();
                uploadData.append('file', formData.file);
                await api.post(`/projects/${projectId}/upload_file/`, uploadData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
            }

            const scanRes = await api.post('/scans/', {
                project: projectId,
                quality_model: 'ISO_25010',
                status: 'PENDING'
            });

            await api.post(`/scans/${scanRes.data.id}/run/`);
            navigate('/');
        } catch (error) {
            console.error(error);
            alert('Failed to create project');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-3xl mx-auto">
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-8"
            >
                <h2 className="text-3xl font-bold text-slate-900">New Quality Scan</h2>
                <p className="text-slate-500 mt-2">Configure your project for automated quality analysis.</p>
            </motion.div>

            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 }}
                className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden"
            >
                <div className="h-2 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500"></div>
                <form onSubmit={handleSubmit} className="p-8 space-y-8">

                    {/* Project Details */}
                    <div className="space-y-6">
                        <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                            <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs">1</span>
                            Project Details
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="col-span-2">
                                <label className="block text-sm font-semibold text-slate-700 mb-2">Project Name</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="e.g. Customer Portal v2"
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>

                            <div className="col-span-2">
                                <label className="block text-sm font-semibold text-slate-700 mb-2">Description</label>
                                <textarea
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all resize-none"
                                    rows="3"
                                    placeholder="Brief description of the project..."
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                />
                            </div>

                            <div className="col-span-2">
                                <label className="block text-sm font-semibold text-slate-700 mb-3">Project Type</label>
                                <div className="grid grid-cols-3 gap-4">
                                    {[
                                        { id: 'WEB', label: 'Web App', icon: Layout },
                                        { id: 'API', label: 'API Service', icon: Code },
                                        { id: 'MOBILE', label: 'Mobile App', icon: Smartphone }
                                    ].map((type) => (
                                        <button
                                            key={type.id}
                                            type="button"
                                            onClick={() => setFormData({ ...formData, project_type: type.id })}
                                            className={clsx(
                                                "flex flex-col items-center gap-3 p-4 rounded-xl border-2 transition-all duration-200",
                                                formData.project_type === type.id
                                                    ? "border-blue-600 bg-blue-50/50 text-blue-700 shadow-sm"
                                                    : "border-slate-100 hover:border-slate-200 text-slate-500"
                                            )}
                                        >
                                            <type.icon size={24} className={formData.project_type === type.id ? "text-blue-600" : "text-slate-400"} />
                                            <span className="text-sm font-medium">{type.label}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="w-full h-px bg-slate-100"></div>

                    {/* Source Selection */}
                    <div className="space-y-6">
                        <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                            <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs">2</span>
                            Source Code
                        </h3>

                        <div className="grid grid-cols-3 gap-4">
                            {[
                                { id: 'url', label: 'Public URL', icon: Globe },
                                { id: 'git', label: 'Git Repository', icon: Github },
                                { id: 'upload', label: 'Upload ZIP', icon: Upload }
                            ].map((source) => (
                                <button
                                    key={source.id}
                                    type="button"
                                    onClick={() => setFormData({ ...formData, sourceType: source.id })}
                                    className={clsx(
                                        "flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all duration-200",
                                        formData.sourceType === source.id
                                            ? "border-blue-600 bg-blue-50/50 text-blue-700 shadow-sm"
                                            : "border-slate-100 hover:border-slate-200 text-slate-500"
                                    )}
                                >
                                    <source.icon size={24} className={formData.sourceType === source.id ? "text-blue-600" : "text-slate-400"} />
                                    <span className="text-sm font-medium">{source.label}</span>
                                </button>
                            ))}
                        </div>

                        <motion.div
                            key={formData.sourceType}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.2 }}
                        >
                            {(formData.sourceType === 'url' || formData.sourceType === 'git') && (
                                <input
                                    type="url"
                                    placeholder={formData.sourceType === 'git' ? "https://github.com/username/repo" : "https://example.com"}
                                    required
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                                    value={formData.url}
                                    onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                                />
                            )}

                            {formData.sourceType === 'upload' && (
                                <div className="border-2 border-dashed border-slate-300 rounded-xl p-10 text-center hover:bg-slate-50 transition-colors group cursor-pointer relative">
                                    <input
                                        type="file"
                                        accept=".zip,.tar.gz"
                                        onChange={(e) => setFormData({ ...formData, file: e.target.files[0] })}
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                        id="file-upload"
                                    />
                                    <div className="pointer-events-none">
                                        <div className="w-16 h-16 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                                            <Upload size={32} />
                                        </div>
                                        <p className="text-slate-900 font-medium text-lg">Click to upload or drag and drop</p>
                                        <p className="text-slate-500 text-sm mt-1">ZIP archives up to 50MB</p>
                                        {formData.file && (
                                            <div className="mt-6 inline-flex items-center gap-2 px-4 py-2 bg-green-50 text-green-700 rounded-full text-sm font-medium animate-in fade-in slide-in-from-bottom-2">
                                                <CheckCircle size={16} />
                                                {formData.file.name}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </motion.div>
                    </div>

                    <div className="pt-4">
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-4 rounded-xl font-bold text-lg shadow-lg shadow-blue-500/30 hover:shadow-blue-500/40 hover:scale-[1.02] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                            {loading ? (
                                <>
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                    Starting Evaluation...
                                </>
                            ) : (
                                <>
                                    Start Evaluation <ArrowRight size={20} />
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </motion.div>
        </div>
    );
};

export default NewScan;
