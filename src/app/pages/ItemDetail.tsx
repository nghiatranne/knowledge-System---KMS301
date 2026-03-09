import { useState, useRef, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router';
import { getItemById, repositoryData } from '../data/repository';
import { RepositoryItem, ChecklistItemEntry } from '../types';
import {
  ArrowLeft, FileText, Lightbulb, CheckSquare, Eye, Calendar,
  User, Tag, Check, AlertTriangle, BookOpen, Clipboard,
  Target, Clock, Wrench, ShieldCheck, Share2, Bookmark, Pencil,
  Copy, X, Link2, MessageSquareShare, Trash2
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useBookmarks } from '../hooks/useBookmarks';
import { toast } from 'sonner';

const typeConfig = {
  template: {
    label: 'Template Card',
    icon: FileText,
    color: '#6366F1',
    bg: '#EEF2FF',
    border: '#C7D2FE',
    gradient: 'linear-gradient(135deg, #6366F1, #8B5CF6)',
  },
  lesson: {
    label: 'Lesson Learned',
    icon: Lightbulb,
    color: '#F59E0B',
    bg: '#FFFBEB',
    border: '#FDE68A',
    gradient: 'linear-gradient(135deg, #F59E0B, #EF4444)',
  },
  checklist: {
    label: 'Checklist',
    icon: CheckSquare,
    color: '#10B981',
    bg: '#ECFDF5',
    border: '#A7F3D0',
    gradient: 'linear-gradient(135deg, #10B981, #059669)',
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

const severityConfig: Record<string, { bg: string; text: string; border: string; label: string; icon: string }> = {
  high: { bg: '#FEF2F2', text: '#DC2626', border: '#FECACA', label: 'Mức độ cao', icon: '🔴' },
  medium: { bg: '#FFFBEB', text: '#D97706', border: '#FDE68A', label: 'Mức độ trung bình', icon: '🟡' },
  low: { bg: '#F0FDF4', text: '#16A34A', border: '#BBF7D0', label: 'Mức độ thấp', icon: '🟢' },
};

function SectionCard({
  icon: Icon,
  title,
  children,
  color = '#6366F1',
  bg = '#EEF2FF',
}: {
  icon: React.ElementType;
  title: string;
  children: React.ReactNode;
  color?: string;
  bg?: string;
}) {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: bg }}>
          <Icon className="w-4 h-4" style={{ color }} />
        </div>
        <h3 className="font-semibold text-slate-800">{title}</h3>
      </div>
      {children}
    </div>
  );
}

function TemplateDetail({ item }: { item: Extract<RepositoryItem, { type: 'template' }> }) {
  return (
    <div className="space-y-4">
      <SectionCard icon={Target} title="Mục đích" color="#6366F1" bg="#EEF2FF">
        <p className="text-slate-600 leading-relaxed">{item.purpose}</p>
      </SectionCard>

      <SectionCard icon={Clock} title="Khi nào sử dụng" color="#F59E0B" bg="#FFFBEB">
        <p className="text-slate-600 leading-relaxed">{item.whenToUse}</p>
      </SectionCard>

      <SectionCard icon={Clipboard} title="Cấu trúc template" color="#10B981" bg="#ECFDF5">
        <ol className="space-y-3">
          {item.structure.map((s, i) => (
            <li key={i} className="flex items-start gap-3">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-emerald-100 text-emerald-600 text-xs font-bold flex items-center justify-center">
                {i + 1}
              </span>
              <span className="text-slate-600 text-sm leading-relaxed">{s}</span>
            </li>
          ))}
        </ol>
      </SectionCard>

      <SectionCard icon={ShieldCheck} title="Tips & Lưu ý quan trọng" color="#8B5CF6" bg="#F5F3FF">
        <ul className="space-y-3">
          {item.tips.map((tip, i) => (
            <li key={i} className="flex items-start gap-3">
              <span className="flex-shrink-0 w-5 h-5 rounded-full bg-violet-100 flex items-center justify-center text-violet-500 mt-0.5">
                <Check className="w-3 h-3" />
              </span>
              <span className="text-slate-600 text-sm leading-relaxed">{tip}</span>
            </li>
          ))}
        </ul>
      </SectionCard>
    </div>
  );
}

function LessonDetail({ item }: { item: Extract<RepositoryItem, { type: 'lesson' }> }) {
  const sev = severityConfig[item.severity];
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 p-4 rounded-2xl border"
        style={{ background: sev.bg, borderColor: sev.border }}>
        <AlertTriangle className="w-5 h-5 flex-shrink-0" style={{ color: sev.text }} />
        <div>
          <div className="font-semibold text-sm" style={{ color: sev.text }}>{sev.icon} {sev.label}</div>
          <div className="text-xs text-slate-500 mt-0.5">Dự án: <strong>{item.projectName}</strong></div>
        </div>
      </div>

      <SectionCard icon={BookOpen} title="Bối cảnh" color="#6366F1" bg="#EEF2FF">
        <p className="text-slate-600 leading-relaxed">{item.context}</p>
      </SectionCard>

      <SectionCard icon={AlertTriangle} title="Vấn đề xảy ra" color="#EF4444" bg="#FEF2F2">
        <p className="text-slate-600 leading-relaxed">{item.problem}</p>
      </SectionCard>

      <SectionCard icon={Target} title="Nguyên nhân gốc (Root Cause)" color="#F59E0B" bg="#FFFBEB">
        <p className="text-slate-600 leading-relaxed">{item.rootCause}</p>
      </SectionCard>

      <SectionCard icon={Wrench} title="Cách xử lý (Solution)" color="#10B981" bg="#ECFDF5">
        <p className="text-slate-600 leading-relaxed">{item.solution}</p>
      </SectionCard>

      <SectionCard icon={ShieldCheck} title="Phòng ngừa cho dự án sau" color="#8B5CF6" bg="#F5F3FF">
        <p className="text-slate-600 leading-relaxed">{item.prevention}</p>
      </SectionCard>
    </div>
  );
}

function ChecklistDetail({ item }: { item: Extract<RepositoryItem, { type: 'checklist' }> }) {
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});

  const toggleItem = (id: string) => {
    setCheckedItems(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const checkedCount = Object.values(checkedItems).filter(Boolean).length;
  const progress = Math.round((checkedCount / item.items.length) * 100);

  const categories = [...new Set(item.items.map(i => i.category))];

  const phaseLabel = item.phase === 'kickoff' ? '🚀 Kickoff' : item.phase === 'go-live' ? '🎯 Go-Live' : '🔄 Sprint';

  return (
    <div className="space-y-4">
      {/* Progress */}
      <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <div>
            <span className="text-sm font-medium text-slate-700">Tiến độ hoàn thành</span>
            <span className="ml-2 text-xs bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded-full">
              {phaseLabel}
            </span>
          </div>
          <span className="text-lg font-bold text-slate-800">{checkedCount}/{item.items.length}</span>
        </div>
        <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${progress}%`,
              background: progress === 100 ? '#10B981' : 'linear-gradient(90deg, #6366F1, #8B5CF6)'
            }}
          />
        </div>
        <div className="flex items-center justify-between mt-2">
          <span className="text-xs text-slate-400">{progress === 100 ? '✅ Hoàn thành!' : 'Đang thực hiện...'}</span>
          <span className="text-xs font-medium text-slate-600">{progress}%</span>
        </div>
      </div>

      {/* Items by category */}
      {categories.map(category => {
        const categoryItems = item.items.filter(i => i.category === category);
        const catChecked = categoryItems.filter(i => checkedItems[i.id]).length;
        return (
          <div key={category} className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3 border-b border-slate-50"
              style={{ background: '#F8FAFC' }}>
              <span className="text-sm font-semibold text-slate-700">{category}</span>
              <span className="text-xs text-slate-400">{catChecked}/{categoryItems.length}</span>
            </div>
            <div className="divide-y divide-slate-50">
              {categoryItems.map((ci: ChecklistItemEntry) => {
                const isChecked = !!checkedItems[ci.id];
                return (
                  <div
                    key={ci.id}
                    className={`flex items-start gap-3 px-5 py-3.5 cursor-pointer transition-colors hover:bg-slate-50 ${isChecked ? 'bg-emerald-50/30' : ''}`}
                    onClick={() => toggleItem(ci.id)}
                  >
                    <div className={`flex-shrink-0 w-5 h-5 rounded border-2 flex items-center justify-center mt-0.5 transition-all ${isChecked ? 'border-emerald-500 bg-emerald-500' : 'border-slate-300 bg-white'}`}>
                      {isChecked && <Check className="w-3 h-3 text-white" />}
                    </div>
                    <span className={`text-sm leading-relaxed transition-colors ${isChecked ? 'line-through text-slate-400' : 'text-slate-700'}`}>
                      {ci.text}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}

      {/* Reset button */}
      {checkedCount > 0 && (
        <button
          onClick={() => setCheckedItems({})}
          className="w-full py-2.5 text-sm text-slate-500 hover:text-red-500 border border-slate-200 rounded-xl hover:border-red-200 transition-colors"
        >
          Đặt lại checklist
        </button>
      )}
    </div>
  );
}

// ── Share Popover ──────────────────────────────────────────────────────────────
function SharePopover({ url, title, onClose }: { url: string; title: string; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [onClose]);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success('Đã sao chép liên kết!', {
        description: 'Liên kết đã được sao chép vào clipboard.',
        icon: '🔗',
      });
      onClose();
    } catch {
      toast.error('Không thể sao chép. Vui lòng copy thủ công.');
    }
  };

  const nativeShare = async () => {
    try {
      await navigator.share({ title, url });
      onClose();
    } catch { /* user cancelled */ }
  };

  const canNativeShare = typeof navigator !== 'undefined' && !!navigator.share;

  return (
    <div
      ref={ref}
      className="absolute right-0 top-12 z-50 w-72 bg-white rounded-2xl shadow-xl border border-slate-100 p-4 animate-in fade-in slide-in-from-top-2 duration-150"
    >
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-semibold text-slate-800">Chia sẻ</span>
        <button onClick={onClose} className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors">
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* URL display */}
      <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 mb-3">
        <Link2 className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
        <span className="text-xs text-slate-500 truncate flex-1">{url}</span>
      </div>

      <div className="space-y-2">
        <button
          onClick={copyLink}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-indigo-50 text-slate-700 hover:text-indigo-600 transition-colors group"
        >
          <div className="w-8 h-8 rounded-xl bg-indigo-50 group-hover:bg-indigo-100 flex items-center justify-center transition-colors">
            <Copy className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="text-left">
            <div className="text-sm font-medium">Sao chép liên kết</div>
            <div className="text-xs text-slate-400">Copy URL vào clipboard</div>
          </div>
        </button>

        {canNativeShare && (
          <button
            onClick={nativeShare}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-emerald-50 text-slate-700 hover:text-emerald-600 transition-colors group"
          >
            <div className="w-8 h-8 rounded-xl bg-emerald-50 group-hover:bg-emerald-100 flex items-center justify-center transition-colors">
              <MessageSquareShare className="w-4 h-4 text-emerald-500" />
            </div>
            <div className="text-left">
              <div className="text-sm font-medium">Chia sẻ qua ứng dụng</div>
              <div className="text-xs text-slate-400">Dùng ứng dụng hệ thống</div>
            </div>
          </button>
        )}
      </div>
    </div>
  );
}

// ── Main ItemDetail ────────────────────────────────────────────────────────────
export function ItemDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const item = id ? getItemById(id) : undefined;
  const [shareOpen, setShareOpen] = useState(false);
  const { isAdmin } = useAuth();
  const { isBookmarked, toggleBookmark } = useBookmarks();

  const bookmarked = id ? isBookmarked(id) : false;

  const handleToggleBookmark = () => {
    if (!id) return;
    const willBookmark = !bookmarked;
    toggleBookmark(id);
    if (willBookmark) {
      toast.success('Đã lưu vào danh sách!', {
        description: item?.title,
        icon: '🔖',
      });
    } else {
      toast('Đã bỏ lưu.', { icon: '📌' });
    }
  };

  if (!item) {
    return (
      <div className="text-center py-20">
        <div className="text-6xl mb-4">😕</div>
        <h3 className="text-lg font-semibold text-slate-700 mb-2">Không tìm thấy mục này</h3>
        <Link to="/repository" className="text-indigo-500 hover:underline text-sm">
          Quay lại kho tri thức
        </Link>
      </div>
    );
  }

  const cfg = typeConfig[item.type];
  const Icon = cfg.icon;

  // Related items (same type or same tags)
  const related = repositoryData
    .filter(i => i.id !== item.id && (i.type === item.type || i.tags.some(t => item.tags.includes(t))))
    .slice(0, 3);

  const pageUrl = window.location.href;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Back */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-sm text-slate-500 hover:text-indigo-500 transition-colors group"
      >
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        Quay lại
      </button>

      {/* Hero header */}
      <div className="bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-sm">
        <div className="h-2" style={{ background: cfg.gradient }} />
        <div className="p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm"
                style={{ background: cfg.bg }}>
                <Icon className="w-6 h-6" style={{ color: cfg.color }} />
              </div>
              <div>
                <span className="inline-block text-xs px-3 py-1 rounded-full font-medium"
                  style={{ background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}` }}>
                  {cfg.label}
                </span>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-2 relative">
              {/* Bookmark */}
              <button
                onClick={handleToggleBookmark}
                className={`p-2.5 rounded-xl border transition-all duration-200 ${
                  bookmarked
                    ? 'border-amber-200 bg-amber-50 text-amber-500 shadow-sm scale-105'
                    : 'border-slate-200 text-slate-400 hover:text-amber-500 hover:border-amber-200 hover:bg-amber-50'
                }`}
                title={bookmarked ? 'Bỏ lưu' : 'Lưu lại'}
              >
                <Bookmark className={`w-4 h-4 transition-all ${bookmarked ? 'fill-current' : ''}`} />
              </button>

              {/* Share */}
              <div className="relative">
                <button
                  onClick={() => setShareOpen(prev => !prev)}
                  className={`p-2.5 rounded-xl border transition-all duration-200 ${
                    shareOpen
                      ? 'border-indigo-200 bg-indigo-50 text-indigo-500'
                      : 'border-slate-200 text-slate-400 hover:text-indigo-500 hover:border-indigo-200 hover:bg-indigo-50'
                  }`}
                  title="Chia sẻ"
                >
                  <Share2 className="w-4 h-4" />
                </button>
                {shareOpen && (
                  <SharePopover
                    url={pageUrl}
                    title={item.title}
                    onClose={() => setShareOpen(false)}
                  />
                )}
              </div>

              {/* Edit — admin only */}
              {isAdmin && (
                <Link
                  to={`/edit/${item.id}`}
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-indigo-200 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 hover:border-indigo-300 transition-all duration-200 text-sm font-medium shadow-sm"
                  title="Chỉnh sửa"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  Sửa
                </Link>
              )}
            </div>
          </div>

          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 mb-3 leading-snug">
            {item.title}
          </h1>
          <p className="text-slate-600 leading-relaxed mb-5">{item.description}</p>

          {/* Tags */}
          <div className="flex flex-wrap gap-2 mb-5">
            {item.tags.map(tag => (
              <Link key={tag} to={`/repository?tag=${tag}`}
                className="inline-flex items-center gap-1 text-sm px-3 py-1 rounded-full transition-all hover:scale-105"
                style={{ background: tagColors[tag]?.bg, color: tagColors[tag]?.text }}>
                <Tag className="w-3 h-3" />
                {tag}
              </Link>
            ))}
          </div>

          {/* Meta */}
          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 pt-4 border-t border-slate-50">
            <span className="flex items-center gap-1.5">
              <User className="w-3.5 h-3.5" />
              {'author' in item ? item.author : ''}
            </span>
            <span className="flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5" />
              {item.views} lượt xem
            </span>
            <span className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              Tạo: {item.createdAt}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              Cập nhật: {item.updatedAt}
            </span>
            {bookmarked && (
              <span className="flex items-center gap-1 text-amber-500 bg-amber-50 px-2 py-0.5 rounded-full">
                <Bookmark className="w-3 h-3 fill-current" />
                Đã lưu
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      {item.type === 'template' && <TemplateDetail item={item} />}
      {item.type === 'lesson' && <LessonDetail item={item} />}
      {item.type === 'checklist' && <ChecklistDetail item={item} />}

      {/* Related items */}
      {related.length > 0 && (
        <div>
          <h2 className="text-base font-semibold text-slate-800 mb-3">Mục liên quan</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {related.map(rel => {
              const relCfg = typeConfig[rel.type];
              const RelIcon = relCfg.icon;
              return (
                <Link key={rel.id} to={`/item/${rel.id}`}
                  className="bg-white rounded-2xl border border-slate-100 p-4 hover:shadow-md hover:-translate-y-0.5 transition-all group">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-7 h-7 rounded-lg flex items-center justify-center"
                      style={{ background: relCfg.bg }}>
                      <RelIcon className="w-3.5 h-3.5" style={{ color: relCfg.color }} />
                    </div>
                    <span className="text-xs px-1.5 py-0.5 rounded-md"
                      style={{ background: relCfg.bg, color: relCfg.color }}>
                      {relCfg.label}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-slate-700 line-clamp-2 group-hover:text-indigo-600 transition-colors">
                    {rel.title}
                  </p>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
