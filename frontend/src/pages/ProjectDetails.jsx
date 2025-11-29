import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { CheckCircle, AlertTriangle, XCircle, Info, Download, Share2, Calendar } from 'lucide-react';
import api from '../api';
import clsx from 'clsx';
import { motion } from 'framer-motion';

const ScoreCard = ({ title, score, icon: Icon, color, delay }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay }}
        className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow"
    >
        <div className="flex items-start justify-between mb-4">
            <div className={clsx("p-3 rounded-xl", `bg-${color}-50 text-${color}-600`)}>
                <Icon size={24} />
            </div>
            <span className={clsx("text-xs font-bold px-2 py-1 rounded-full", `bg-${color}-50 text-${color}-600`)}>
                {score > 0 ? '+2.5%' : '0%'}
            </span>
        </div>
        <div>
            <p className="text-sm font-medium text-slate-500 mb-1">{title}</p>
            <p className="text-3xl font-bold text-slate-800">{score}</p>
        </div>
    </motion.div>
);

const FindingRow = ({ finding, index }) => {
    const getIcon = (val) => {
        if (val === 'Passed' || val === 'Low' || val === '0 Critical') return <CheckCircle size={18} className="text-emerald-500" />;
        if (val === 'Warning') return <AlertTriangle size={18} className="text-amber-500" />;
        return <XCircle size={18} className="text-rose-500" />;
    };

    return (
        <motion.tr
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors"
        >
            <td className="py-4 px-6 text-slate-800 font-medium">{finding.category}</td>
            <td className="py-4 px-6 text-slate-600">{finding.metric}</td>
            <td className="py-4 px-6">
                <div className="flex items-center gap-2 font-medium">
                    {getIcon(finding.value)}
                    <span className={clsx("text-sm",
                        finding.value.includes('Passed') ? "text-emerald-700" :
                            finding.value.includes('Warning') ? "text-amber-700" : "text-rose-700"
                    )}>{finding.value}</span>
                </div>
            </td>
            <td className="py-4 px-6">
                <div className="flex items-center gap-3">
                    <div className="flex-1 bg-slate-100 rounded-full h-2 max-w-[100px] overflow-hidden">
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${finding.score}%` }}
                            transition={{ duration: 1, delay: 0.5 }}
                            className={clsx("h-full rounded-full",
                                finding.score >= 80 ? "bg-emerald-500" :
                                    finding.score >= 50 ? "bg-amber-500" : "bg-rose-500"
                            )}
                        />
                    </div>
                    <span className="text-xs font-bold text-slate-500 w-8">{finding.score}</span>
                </div>
            </td>
        </motion.tr>
    );
};

const ProjectDetails = () => {
    const { id } = useParams();
    const [project, setProject] = useState(null);
    const [scan, setScan] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const projRes = await api.get(`/projects/${id}/`);
                setProject(projRes.data);
                const scansRes = await api.get(`/scans/?project=${id}`);
                if (scansRes.data.length > 0) {
                    setScan(scansRes.data[scansRes.data.length - 1]);
                }
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [id]);

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
    );

    if (!project) return <div className="p-8 text-center">Project not found</div>;

    const findings = scan?.findings?.findings || [];
    const score = scan?.score || 0;

    const chartData = findings.map(f => ({
        name: f.category,
        value: f.score
    }));

    return (
        <div className="space-y-8 pb-10">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <h1 className="text-3xl font-bold text-slate-900">{project.name}</h1>
                        <span className="px-3 py-1 bg-blue-50 text-blue-700 text-xs font-bold rounded-full border border-blue-100">
                            {scan?.quality_model.replace('_', ' ')}
                        </span>
                    </div>
                    <div className="flex items-center gap-4 text-slate-500 text-sm">
                        <span className="flex items-center gap-1"><Calendar size={14} /> Last scan: Today</span>
                        <span>•</span>
                        <span>ID: {project.id.substring(0, 8)}...</span>
                    </div>
                </div>
                <div className="flex gap-3">
                    <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors font-medium shadow-sm">
                        <Share2 size={18} /> Share
                    </button>
                    <button
                        onClick={() => window.open(`http://localhost:8000/api/v1/reports/${scan.id}/download_pdf/`, '_blank')}
                        className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors font-medium shadow-lg shadow-slate-900/20"
                    >
                        <Download size={18} /> Export Report
                    </button>
                </div>
            </div>

            {/* Score Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <ScoreCard title="Quality Score" score={score} icon={CheckCircle} color="blue" delay={0} />
                <ScoreCard title="Issues Found" score={findings.length} icon={AlertTriangle} color="amber" delay={0.1} />
                <ScoreCard title="Passed Checks" score={findings.filter(f => f.score >= 80).length} icon={CheckCircle} color="emerald" delay={0.2} />
                <ScoreCard title="Critical" score={findings.filter(f => f.score < 50).length} icon={XCircle} color="rose" delay={0.3} />
            </div>

            {/* Charts & Details */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left: Charts */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="lg:col-span-2 space-y-8"
                >
                    <div className="bg-white p-8 rounded-2xl border border-slate-100 shadow-sm">
                        <h3 className="text-lg font-bold text-slate-800 mb-6">Quality Attributes Breakdown</h3>
                        <div className="h-80">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={chartData} layout="vertical" margin={{ left: 60 }}>
                                    <XAxis type="number" domain={[0, 100]} hide />
                                    <YAxis dataKey="name" type="category" width={120} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                                    <Tooltip
                                        cursor={{ fill: '#f8fafc' }}
                                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
                                    />
                                    <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={24}>
                                        {chartData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.value >= 80 ? '#10b981' : entry.value >= 50 ? '#f59e0b' : '#f43f5e'} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                        <div className="p-6 border-b border-slate-50 bg-slate-50/30">
                            <h3 className="text-lg font-bold text-slate-800">Detailed Findings</h3>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-slate-50 text-left">
                                    <tr>
                                        <th className="py-4 px-6 text-xs font-bold text-slate-400 uppercase tracking-wider">Category</th>
                                        <th className="py-4 px-6 text-xs font-bold text-slate-400 uppercase tracking-wider">Metric</th>
                                        <th className="py-4 px-6 text-xs font-bold text-slate-400 uppercase tracking-wider">Status</th>
                                        <th className="py-4 px-6 text-xs font-bold text-slate-400 uppercase tracking-wider">Score</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {findings.map((f, i) => <FindingRow key={i} finding={f} index={i} />)}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </motion.div>

                {/* Right: AI Recommendations */}
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 }}
                    className="space-y-6"
                >
                    <div className="bg-gradient-to-br from-indigo-600 to-violet-700 rounded-2xl p-8 text-white shadow-xl shadow-indigo-500/20 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl"></div>

                        <div className="flex items-center gap-3 mb-6 relative z-10">
                            <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                                <Info size={24} />
                            </div>
                            <h3 className="text-xl font-bold">AI Insights (Gemini)</h3>
                        </div>

                        <div className="prose prose-invert prose-sm max-w-none relative z-10">
                            {scan?.ai_recommendations ? (
                                <div dangerouslySetInnerHTML={{
                                    __html: scan.ai_recommendations
                                        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                                        .replace(/# (.*?)\n/g, '<h4 class="text-lg font-bold mt-2 mb-1">$1</h4>')
                                        .replace(/- (.*?)\n/g, '<li class="ml-4 list-disc">$1</li>')
                                        .replace(/\n/g, '<br />')
                                }} />
                            ) : (
                                <p className="text-indigo-100 text-sm leading-relaxed">
                                    Waiting for AI analysis...
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                        <h3 className="text-lg font-bold text-slate-800 mb-4">Executive Summary</h3>
                        <p className="text-slate-600 text-sm leading-relaxed">
                            {scan?.summary || "No summary available."}
                        </p>
                        <div className="mt-6 pt-6 border-t border-slate-50 flex justify-between items-center text-xs text-slate-400">
                            <span>Generated by QualityCheck AI</span>
                            <span>{new Date().toLocaleDateString()}</span>
                        </div>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default ProjectDetails;
