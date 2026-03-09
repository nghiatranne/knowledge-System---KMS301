import { Link } from 'react-router';
import { repositoryData, getStats } from '../data/repository';
import { RepositoryItem } from '../types';
import {
  FileText, Lightbulb, CheckSquare, Eye, TrendingUp,
  ArrowRight, BookOpen, Tag, Clock
} from 'lucide-react';

const typeConfig = {
  template: {
    label: 'Template Card',
    icon: FileText,
    color: '#6366F1',
    bg: '#EEF2FF',
    border: '#C7D2FE',
    path: '/repository?type=template',
  },
  lesson: {
    label: 'Lesson Learned',
    icon: Lightbulb,
    color: '#F59E0B',
    bg: '#FFFBEB',
    border: '#FDE68A',
    path: '/repository?type=lesson',
  },
  checklist: {
    label: 'Checklist',
    icon: CheckSquare,
    color: '#10B981',
    bg: '#ECFDF5',
    border: '#A7F3D0',
    path: '/repository?type=checklist',
  },
};

const severityColor: Record<string, string> = {
  high: '#EF4444',
  medium: '#F59E0B',
  low: '#10B981',
};

const ALL_TAGS = [
  'scope', 'timeline', 'requirement', 'risk',
  'testing', 'communication', 'deployment', 'stakeholder', 'change_request',
];

const tagColors: Record<string, { bg: string; text: string }> = {
  scope: { bg: '#EEF2FF', text: '#4F46E5' },
  timeline: { bg: '#FEF3C7', text: '#B45309' },
  requirement: { bg: '#F0FDF4', text: '#166534' },
  risk: { bg: '#FEF2F2', text: '#DC2626' },
  testing: { bg: '#EFF6FF', text: '#1D4ED8' },
  communication: { bg: '#FDF4FF', text: '#7E22CE' },
  deployment: { bg: '#FFF7ED', text: '#C2410C' },
  stakeholder: { bg: '#F0FDFA', text: '#0F766E' },
  change_request: { bg: '#FFF1F2', text: '#BE123C' },
};

function ItemCard({ item }: { item: RepositoryItem }) {
  const cfg = typeConfig[item.type];
  const Icon = cfg.icon;

  return (
    <Link
      to={`/item/${item.id}`}
      className="block bg-white rounded-2xl border border-slate-100 p-4 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 group"
    >
      <div className="flex items-start gap-3 mb-3">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: cfg.bg }}>
          <Icon className="w-4 h-4" style={{ color: cfg.color }} />
        </div>
        <div className="flex-1 min-w-0">
          <span className="inline-block text-xs px-2 py-0.5 rounded-full mb-1"
            style={{ background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}` }}>
            {cfg.label}
          </span>
          <h3 className="text-sm font-semibold text-slate-800 line-clamp-2 group-hover:text-indigo-600 transition-colors">
            {item.title}
          </h3>
        </div>
      </div>

      <p className="text-xs text-slate-500 line-clamp-2 mb-3">{item.description}</p>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1 flex-wrap">
          {item.tags.slice(0, 2).map(tag => (
            <span key={tag} className="text-xs px-1.5 py-0.5 rounded-md"
              style={{ background: tagColors[tag]?.bg || '#F1F5F9', color: tagColors[tag]?.text || '#475569' }}>
              {tag}
            </span>
          ))}
          {item.tags.length > 2 && (
            <span className="text-xs text-slate-400">+{item.tags.length - 2}</span>
          )}
        </div>
        <div className="flex items-center gap-1 text-xs text-slate-400">
          <Eye className="w-3 h-3" />
          {item.views}
        </div>
      </div>

      {'severity' in item && (
        <div className="mt-2 pt-2 border-t border-slate-50">
          <span className="inline-flex items-center gap-1 text-xs">
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: severityColor[item.severity] }}></span>
            <span style={{ color: severityColor[item.severity] }}>
              Mức độ: {item.severity === 'high' ? 'Cao' : item.severity === 'medium' ? 'Trung bình' : 'Thấp'}
            </span>
          </span>
        </div>
      )}
    </Link>
  );
}

export function Dashboard() {
  const stats = getStats();
  const recentItems = [...repositoryData]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 6);
  const topItems = [...repositoryData]
    .sort((a, b) => b.views - a.views)
    .slice(0, 3);

  const tagCounts: Record<string, number> = {};
  repositoryData.forEach(item => {
    item.tags.forEach(tag => { tagCounts[tag] = (tagCounts[tag] || 0) + 1; });
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Kho Lessons Learned</h1>
        <p className="text-slate-500 mt-1 text-sm">
          Lưu trữ template, bài học kinh nghiệm và checklist để dự án sau tra cứu và tránh lỗi cũ.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Tổng số mục', value: stats.total, icon: BookOpen, color: '#6366F1', bg: '#EEF2FF' },
          { label: 'Template Cards', value: stats.templates, icon: FileText, color: '#6366F1', bg: '#EEF2FF' },
          { label: 'Lessons Learned', value: stats.lessons, icon: Lightbulb, color: '#F59E0B', bg: '#FFFBEB' },
          { label: 'Checklists', value: stats.checklists, icon: CheckSquare, color: '#10B981', bg: '#ECFDF5' },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: stat.bg }}>
                  <Icon className="w-5 h-5" style={{ color: stat.color }} />
                </div>
                <TrendingUp className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-3xl font-bold text-slate-900">{stat.value}</div>
              <div className="text-sm text-slate-500 mt-0.5">{stat.label}</div>
            </div>
          );
        })}
      </div>

      {/* Quick access by type */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {Object.entries(typeConfig).map(([type, cfg]) => {
          const Icon = cfg.icon;
          const count = repositoryData.filter(i => i.type === type).length;
          return (
            <Link
              key={type}
              to={cfg.path}
              className="flex items-center gap-4 bg-white rounded-2xl border border-slate-100 p-5 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 group"
            >
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center"
                style={{ background: cfg.bg }}>
                <Icon className="w-6 h-6" style={{ color: cfg.color }} />
              </div>
              <div className="flex-1">
                <div className="font-semibold text-slate-800 group-hover:text-indigo-600 transition-colors">
                  {cfg.label}
                </div>
                <div className="text-sm text-slate-500">{count} mục</div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-400 group-hover:translate-x-1 transition-all" />
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Recent items */}
        <div className="xl:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-slate-400" />
              <h2 className="font-semibold text-slate-800">Cập nhật gần đây</h2>
            </div>
            <Link to="/repository" className="text-sm text-indigo-500 hover:text-indigo-700 flex items-center gap-1">
              Xem tất cả <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {recentItems.map(item => <ItemCard key={item.id} item={item} />)}
          </div>
        </div>

        {/* Sidebar: Top viewed + Tag cloud */}
        <div className="space-y-6">
          {/* Top viewed */}
          <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <Eye className="w-4 h-4 text-slate-400" />
              <h2 className="font-semibold text-slate-800">Xem nhiều nhất</h2>
            </div>
            <div className="space-y-3">
              {topItems.map((item, idx) => {
                const cfg = typeConfig[item.type];
                const Icon = cfg.icon;
                return (
                  <Link key={item.id} to={`/item/${item.id}`} className="flex items-center gap-3 group">
                    <span className="text-lg font-bold text-slate-200">0{idx + 1}</span>
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{ background: cfg.bg }}>
                      <Icon className="w-3.5 h-3.5" style={{ color: cfg.color }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-medium text-slate-700 truncate group-hover:text-indigo-600 transition-colors">
                        {item.title}
                      </div>
                      <div className="text-xs text-slate-400 flex items-center gap-1">
                        <Eye className="w-2.5 h-2.5" />{item.views} lượt xem
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Tag cloud */}
          <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <Tag className="w-4 h-4 text-slate-400" />
              <h2 className="font-semibold text-slate-800">Tags phổ biến</h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {ALL_TAGS.map(tag => (
                <Link
                  key={tag}
                  to={`/repository?tag=${tag}`}
                  className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full transition-all hover:scale-105"
                  style={{ background: tagColors[tag]?.bg || '#F1F5F9', color: tagColors[tag]?.text || '#475569' }}
                >
                  {tag}
                  <span className="bg-white/60 rounded-full px-1 text-xs">
                    {tagCounts[tag] || 0}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
