import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, ArrowRight, Activity, Shield, Code, Clock } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../api';

const ProjectCard = ({ project, index }) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-slate-100 group"
        >
            <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors">
                        {project.project_type === 'WEB' ? <Globe size={20} /> : project.project_type === 'API' ? <Code size={20} /> : <Shield size={20} />}
                    </div>
                    <div>
                        <h3 className="font-bold text-lg text-slate-800 group-hover:text-blue-600 transition-colors">{project.name}</h3>
                        <p className="text-xs text-slate-500 font-medium uppercase tracking-wide">{project.project_type}</p>
                    </div>
                </div>
                <span className="px-3 py-1 bg-emerald-50 text-emerald-600 text-xs font-bold rounded-full border border-emerald-100">
                    ACTIVE
                </span>
            </div>

            <p className="text-slate-500 text-sm mb-6 line-clamp-2 h-10 leading-relaxed">
                {project.description || 'No description provided for this project.'}
            </p>

            <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                <div className="flex items-center gap-2 text-slate-400 text-xs">
                    <Clock size={14} />
                    <span>Updated 2h ago</span>
                </div>
                <Link
                    to={`/projects/${project.id}`}
                    className="flex items-center gap-1 text-slate-600 text-sm font-semibold hover:text-blue-600 transition-colors group-hover:translate-x-1 duration-300"
                >
                    View Report <ArrowRight size={16} />
                </Link>
            </div>
        </motion.div>
    );
};

const Globe = ({ size }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>
);

const Dashboard = () => {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProjects = async () => {
            try {
                const response = await api.get('/projects/');
                setProjects(response.data);
            } catch (error) {
                console.error('Failed to fetch projects', error);
            } finally {
                setLoading(false);
            }
        };

        fetchProjects();
    }, []);

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
    );

    return (
        <div>
            <div className="flex justify-between items-end mb-10">
                <div>
                    <h2 className="text-4xl font-bold text-slate-900 tracking-tight">Dashboard</h2>
                    <p className="text-slate-500 mt-2 text-lg">Overview of your quality evaluations</p>
                </div>
                <Link
                    to="/new"
                    className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-xl font-semibold shadow-lg shadow-blue-500/30 hover:bg-blue-700 hover:scale-105 transition-all active:scale-95"
                >
                    <Plus size={20} /> New Scan
                </Link>
            </div>

            {projects.length === 0 ? (
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center py-20 bg-white rounded-3xl border-2 border-dashed border-slate-200"
                >
                    <div className="mx-auto w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mb-6">
                        <Plus className="text-blue-600" size={40} />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-2">No projects yet</h3>
                    <p className="text-slate-500 mb-8 max-w-md mx-auto">Start by creating your first quality scan to see detailed metrics and AI recommendations.</p>
                    <Link
                        to="/new"
                        className="inline-flex items-center gap-2 text-blue-600 font-bold hover:text-blue-700 hover:underline"
                    >
                        Create Project <ArrowRight size={16} />
                    </Link>
                </motion.div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {projects.map((project, index) => (
                        <ProjectCard key={project.id} project={project} index={index} />
                    ))}
                </div>
            )}
        </div>
    );
};

export default Dashboard;
