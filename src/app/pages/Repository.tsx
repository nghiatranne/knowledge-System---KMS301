import { useState, useMemo, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router';
import { repositoryData } from '../data/repository';
import { RepositoryItem, Tag } from '../types';
import {
  FileText, Lightbulb, CheckSquare, Eye, Search,
  Filter, X, SlidersHorizontal, Calendar, ArrowUpDown, BookOpen, Plus, Bookmark
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useBookmarks } from '../hooks/useBookmarks';

const typeConfig = {
  template: {
    label: 'Template Card',
    icon: FileText,
    color: '#6366F1',
    bg: '#EEF2FF',
    border: '#C7D2FE',
  },
  lesson: {
    label: 'Lesson Learned',
    icon: Lightbulb,
    color: '#F59E0B',
    bg: '#FFFBEB',
    border: '#FDE68A',
  },
  checklist: {
    label: 'Checklist',
    icon: CheckSquare,
    color: '#10B981',
    bg: '#ECFDF5',
    border: '#A7F3D0',
  },
};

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

const severityColor: Record<string, { bg: string; text: string; label: string }> = {
  high: { bg: '#FEF2F2', text: '#EF4444', label: 'Cao' },
  medium: { bg: '#FFFBEB', text: '#F59E0B', label: 'Trung bình' },
  low: { bg: '#F0FDF4', text: '#10B981', label: 'Thấp' },
};

const ALL_TAGS = [
  'scope', 'timeline', 'requirement', 'risk',
  'testing', 'communication', 'deployment', 'stakeholder', 'change_request',
];

function ItemCard({ item, bookmarked }: { item: RepositoryItem; bookmarked?: boolean }) {
  const cfg = typeConfig[item.type];
  const Icon = cfg.icon;

  return (
    <Link
      to={`/item/${item.id}`}
      className="block bg-white rounded-2xl border border-slate-100 p-5 hover:shadow-lg hover:-translate-y-1 transition-all duration-200 group relative"
    >
      {bookmarked && (
        <div className="absolute top-3 right-3 w-6 h-6 rounded-full bg-amber-50 flex items-center justify-center">
          <Bookmark className="w-3.5 h-3.5 text-amber-500 fill-current" />
        </div>
      )}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: cfg.bg }}>
            <Icon className="w-5 h-5" style={{ color: cfg.color }} />
          </div>
          <div className="flex-1 min-w-0">
            <span className="inline-block text-xs px-2 py-0.5 rounded-full mb-1"
              style={{ background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}` }}>
              {cfg.label}
            </span>
            <h3 className="text-sm font-semibold text-slate-800 line-clamp-2 group-hover:text-indigo-600 transition-colors leading-snug">
              {item.title}
            </h3>
          </div>
        </div>
        {'severity' in item && (
          <span className="text-xs px-2 py-1 rounded-lg flex-shrink-0"
            style={{
              background: severityColor[item.severity].bg,
              color: severityColor[item.severity].text
            }}>
            ⚠ {severityColor[item.severity].label}
          </span>
        )}
        {'phase' in item && (
          <span className="text-xs px-2 py-1 rounded-lg flex-shrink-0"
            style={{ background: '#F0FDFA', color: '#0F766E' }}>
            {item.phase === 'kickoff' ? '🚀 Kickoff' : item.phase === 'go-live' ? '🎯 Go-Live' : '🔄 Sprint'}
          </span>
        )}
      </div>

      <p className="text-sm text-slate-500 line-clamp-2 mb-4 leading-relaxed">{item.description}</p>

      {/* Content preview */}
      {'purpose' in item && (
        <div className="mb-3 p-3 rounded-xl bg-slate-50 text-xs text-slate-600 line-clamp-2">
          <span className="font-medium text-slate-700">Mục đích: </span>{item.purpose}
        </div>
      )}
      {'problem' in item && (
        <div className="mb-3 p-3 rounded-xl bg-amber-50 text-xs text-slate-600 line-clamp-2">
          <span className="font-medium text-amber-700">Vấn đề: </span>{item.problem}
        </div>
      )}
      {'items' in item && (
        <div className="mb-3 p-3 rounded-xl bg-emerald-50 text-xs text-emerald-700">
          <span className="font-medium">{item.items.length} mục kiểm tra</span>
        </div>
      )}

      <div className="flex items-center justify-between">
        <div className="flex flex-wrap gap-1.5">
          {item.tags.slice(0, 3).map(tag => (
            <span key={tag} className="text-xs px-2 py-0.5 rounded-full"
              style={{ background: tagColors[tag]?.bg || '#F1F5F9', color: tagColors[tag]?.text || '#475569' }}>
              {tag}
            </span>
          ))}
          {item.tags.length > 3 && (
            <span className="text-xs text-slate-400">+{item.tags.length - 3}</span>
          )}
        </div>
        <div className="flex items-center gap-3 text-xs text-slate-400">
          <span className="flex items-center gap-1">
            <Eye className="w-3 h-3" />{item.views}
          </span>
          <span className="flex items-center gap-1">
            <Calendar className="w-3 h-3" />{item.updatedAt}
          </span>
        </div>
      </div>

      {'author' in item && (
        <div className="mt-3 pt-3 border-t border-slate-50 flex items-center gap-2">
          <div className="w-5 h-5 rounded-full bg-indigo-100 flex items-center justify-center text-xs font-medium text-indigo-600">
            {item.author.charAt(0)}
          </div>
          <span className="text-xs text-slate-400">{item.author}</span>
        </div>
      )}
    </Link>
  );
}

export function Repository() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState<'date' | 'views' | 'title'>('date');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const { isAdmin } = useAuth();
  const { bookmarks, isBookmarked } = useBookmarks();

  const typeFilter = searchParams.get('type') || 'all';
  const tagFilter = searchParams.get('tag') || '';
  const searchQuery = searchParams.get('q') || '';
  const showBookmarks = searchParams.get('bookmarks') === '1';

  const [localSearch, setLocalSearch] = useState(searchQuery);
  const [selectedTags, setSelectedTags] = useState<string[]>(tagFilter ? [tagFilter] : []);

  // Update local search when URL params change
  useEffect(() => {
    setLocalSearch(searchQuery);
  }, [searchQuery]);

  const filtered = useMemo(() => {
    let items = [...repositoryData];

    // Bookmarks filter
    if (showBookmarks) {
      items = items.filter(i => bookmarks.includes(i.id));
    }

    if (typeFilter !== 'all') {
      items = items.filter(i => i.type === typeFilter);
    }
    if (selectedTags.length > 0) {
      items = items.filter(i => selectedTags.every(t => i.tags.includes(t as Tag)));
    }
    if (localSearch.trim()) {
      const q = localSearch.toLowerCase();
      items = items.filter(i =>
        i.title.toLowerCase().includes(q) ||
        i.description.toLowerCase().includes(q) ||
        i.tags.some(t => t.includes(q))
      );
    }

    items.sort((a, b) => {
      if (sortBy === 'date') return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      if (sortBy === 'views') return b.views - a.views;
      return a.title.localeCompare(b.title);
    });

    return items;
  }, [typeFilter, selectedTags, localSearch, sortBy, showBookmarks, bookmarks]);

  const toggleTag = (tag: string) => {
    setSelectedTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const clearFilters = () => {
    setSelectedTags([]);
    setLocalSearch('');
    setSearchParams({});
  };

  const hasActiveFilters = typeFilter !== 'all' || selectedTags.length > 0 || localSearch.trim() || showBookmarks;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {showBookmarks ? (
              <span className="flex items-center gap-2">
                <Bookmark className="w-6 h-6 text-amber-500 fill-current" />
                Mục đã lưu
              </span>
            ) : 'Kho tri thức'}
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            {filtered.length} mục {hasActiveFilters ? '(đang lọc)' : 'trong kho'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {isAdmin && (
            <Link
              to="/new"
              className="flex sm:hidden items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium text-white shadow-sm hover:opacity-90 transition-opacity"
              style={{ background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' }}
            >
              <Plus className="w-4 h-4" />
              Thêm mới
            </Link>
          )}
          <button
            onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
            className="p-2 rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-indigo-500 hover:border-indigo-200 transition-colors"
            title="Đổi chế độ xem"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-sm transition-colors
              ${showFilters || selectedTags.length > 0
                ? 'border-indigo-200 bg-indigo-50 text-indigo-600'
                : 'border-slate-200 bg-white text-slate-600 hover:border-indigo-200 hover:text-indigo-500'}`}
          >
            <Filter className="w-4 h-4" />
            Lọc
            {selectedTags.length > 0 && (
              <span className="bg-indigo-500 text-white text-xs rounded-full px-1.5">{selectedTags.length}</span>
            )}
          </button>
        </div>
      </div>

      {/* Search + Type filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-4 py-2.5 shadow-sm">
          <Search className="w-4 h-4 text-slate-400 flex-shrink-0" />
          <input
            type="text"
            placeholder="Tìm kiếm tiêu đề, mô tả, tag..."
            className="flex-1 text-sm bg-transparent outline-none text-slate-700 placeholder-slate-400"
            value={localSearch}
            onChange={e => setLocalSearch(e.target.value)}
          />
          {localSearch && (
            <button onClick={() => setLocalSearch('')}>
              <X className="w-4 h-4 text-slate-400 hover:text-slate-600" />
            </button>
          )}
        </div>

        {/* Sort */}
        <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-xl px-2 py-1.5 shadow-sm">
          <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 ml-1" />
          <select
            className="text-sm bg-transparent outline-none text-slate-600 cursor-pointer pr-2"
            value={sortBy}
            onChange={e => setSortBy(e.target.value as 'date' | 'views' | 'title')}
          >
            <option value="date">Mới nhất</option>
            <option value="views">Xem nhiều</option>
            <option value="title">A→Z</option>
          </select>
        </div>
      </div>

      {/* Type tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {[
          { key: 'all', label: 'Tất cả', icon: BookOpen, count: repositoryData.length },
          { key: 'template', label: 'Templates', icon: FileText, count: repositoryData.filter(i => i.type === 'template').length },
          { key: 'lesson', label: 'Lessons', icon: Lightbulb, count: repositoryData.filter(i => i.type === 'lesson').length },
          { key: 'checklist', label: 'Checklists', icon: CheckSquare, count: repositoryData.filter(i => i.type === 'checklist').length },
        ].map(tab => {
          const Icon = tab.icon;
          const active = typeFilter === tab.key && !showBookmarks;
          return (
            <button
              key={tab.key}
              onClick={() => {
                if (tab.key === 'all') {
                  setSearchParams({});
                } else {
                  setSearchParams({ type: tab.key });
                }
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm whitespace-nowrap transition-all
                ${active
                  ? 'text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-600 hover:border-indigo-200 hover:text-indigo-500'}`}
              style={active ? { background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' } : {}}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
              <span className={`text-xs px-1.5 py-0.5 rounded-full ${active ? 'bg-white/20' : 'bg-slate-100 text-slate-500'}`}>
                {tab.count}
              </span>
            </button>
          );
        })}
        {/* Bookmarks tab — shown only when there are saved items */}
        {bookmarks.length > 0 && (
          <button
            onClick={() => setSearchParams({ bookmarks: '1' })}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm whitespace-nowrap transition-all
              ${showBookmarks
                ? 'text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-600 hover:border-amber-200 hover:text-amber-500'}`}
            style={showBookmarks ? { background: 'linear-gradient(135deg, #F59E0B, #EF4444)' } : {}}
          >
            <Bookmark className={`w-4 h-4 ${showBookmarks ? '' : 'text-amber-400'}`} />
            Đã lưu
            <span className={`text-xs px-1.5 py-0.5 rounded-full ${showBookmarks ? 'bg-white/20' : 'bg-amber-50 text-amber-500'}`}>
              {bookmarks.length}
            </span>
          </button>
        )}
      </div>

      {/* Tag filters panel */}
      {showFilters && (
        <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-slate-700">Lọc theo Tag</span>
            {selectedTags.length > 0 && (
              <button onClick={() => setSelectedTags([])} className="text-xs text-red-400 hover:text-red-600 flex items-center gap-1">
                <X className="w-3 h-3" /> Xóa tất cả
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {ALL_TAGS.map(tag => {
              const active = selectedTags.includes(tag);
              return (
                <button
                  key={tag}
                  onClick={() => toggleTag(tag)}
                  className={`text-sm px-3 py-1.5 rounded-full transition-all border ${active ? 'shadow-sm scale-105' : ''}`}
                  style={active
                    ? { background: tagColors[tag]?.text, color: '#fff', borderColor: tagColors[tag]?.text }
                    : { background: tagColors[tag]?.bg, color: tagColors[tag]?.text, borderColor: tagColors[tag]?.bg }
                  }
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Active filters */}
      {hasActiveFilters && (
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-slate-500">Đang lọc:</span>
          {showBookmarks && (
            <span className="text-xs bg-amber-50 text-amber-600 border border-amber-100 px-2 py-1 rounded-full flex items-center gap-1">
              <Bookmark className="w-3 h-3 fill-current" /> Đã lưu
              <button onClick={() => setSearchParams({})}><X className="w-3 h-3" /></button>
            </span>
          )}
          {typeFilter !== 'all' && !showBookmarks && (
            <span className="text-xs bg-indigo-50 text-indigo-600 border border-indigo-100 px-2 py-1 rounded-full flex items-center gap-1">
              Loại: {typeConfig[typeFilter as keyof typeof typeConfig]?.label}
              <button onClick={() => setSearchParams({})}><X className="w-3 h-3" /></button>
            </span>
          )}
          {selectedTags.map(t => (
            <span key={t} className="text-xs px-2 py-1 rounded-full flex items-center gap-1"
              style={{ background: tagColors[t]?.bg, color: tagColors[t]?.text }}>
              {t}
              <button onClick={() => toggleTag(t)}><X className="w-3 h-3" /></button>
            </span>
          ))}
          {localSearch && (
            <span className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded-full flex items-center gap-1">
              "{localSearch}"
              <button onClick={() => setLocalSearch('')}><X className="w-3 h-3" /></button>
            </span>
          )}
          <button onClick={clearFilters} className="text-xs text-red-400 hover:text-red-600 underline">
            Xóa tất cả
          </button>
        </div>
      )}

      {/* Items grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-6xl mb-4">{showBookmarks ? '🔖' : '🔍'}</div>
          <h3 className="text-lg font-semibold text-slate-700 mb-2">
            {showBookmarks ? 'Chưa có mục nào được lưu' : 'Không tìm thấy kết quả'}
          </h3>
          <p className="text-slate-400 text-sm mb-4">
            {showBookmarks
              ? 'Nhấn nút 🔖 trong trang chi tiết để lưu mục bạn thích'
              : 'Thử thay đổi từ khóa hoặc bộ lọc'
            }
          </p>
          {!showBookmarks && (
            <button onClick={clearFilters} className="text-sm text-indigo-500 hover:underline">
              Xóa bộ lọc
            </button>
          )}
        </div>
      ) : (
        <div className={viewMode === 'grid'
          ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4'
          : 'space-y-3'
        }>
          {filtered.map(item => <ItemCard key={item.id} item={item} bookmarked={isBookmarked(item.id)} />)}
        </div>
      )}
    </div>
  );
}