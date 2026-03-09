import { useState } from 'react';
import { useNavigate, Link, useParams } from 'react-router';
import { repositoryData, getItemById, updateItem } from '../data/repository';
import { RepositoryItem, Tag, Severity, ChecklistPhase, TemplateCard, LessonLearned, Checklist } from '../types';
import {
  ArrowLeft, FileText, Lightbulb, CheckSquare, Plus, X, Save, ChevronDown
} from 'lucide-react';
import { toast } from 'sonner';

const ALL_TAGS: Tag[] = [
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

const typeConfig = {
  template: { label: 'Template Card', icon: FileText, color: '#6366F1', bg: '#EEF2FF', border: '#C7D2FE', gradient: 'linear-gradient(135deg, #6366F1, #8B5CF6)' },
  lesson: { label: 'Lesson Learned', icon: Lightbulb, color: '#F59E0B', bg: '#FFFBEB', border: '#FDE68A', gradient: 'linear-gradient(135deg, #F59E0B, #EF4444)' },
  checklist: { label: 'Checklist', icon: CheckSquare, color: '#10B981', bg: '#ECFDF5', border: '#A7F3D0', gradient: 'linear-gradient(135deg, #10B981, #059669)' },
};

function FormField({
  label, required, hint, children
}: {
  label: string; required?: boolean; hint?: string; children: React.ReactNode
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1.5">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children}
      {hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
    </div>
  );
}

function TextInput({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <input
      type="text"
      className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 transition-colors"
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
    />
  );
}

function TextArea({ value, onChange, placeholder, rows = 4 }: { value: string; onChange: (v: string) => void; placeholder?: string; rows?: number }) {
  return (
    <textarea
      className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 transition-colors resize-none"
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      rows={rows}
    />
  );
}

function TagSelector({ selected, onChange }: { selected: Tag[]; onChange: (tags: Tag[]) => void }) {
  const toggle = (tag: Tag) => {
    onChange(selected.includes(tag) ? selected.filter(t => t !== tag) : [...selected, tag]);
  };
  return (
    <div className="flex flex-wrap gap-2">
      {ALL_TAGS.map(tag => {
        const active = selected.includes(tag);
        return (
          <button
            key={tag}
            type="button"
            onClick={() => toggle(tag)}
            className={`text-sm px-3 py-1.5 rounded-full transition-all border ${active ? 'shadow-sm' : ''}`}
            style={active
              ? { background: tagColors[tag].text, color: '#fff', borderColor: tagColors[tag].text }
              : { background: tagColors[tag].bg, color: tagColors[tag].text, borderColor: tagColors[tag].bg }
            }
          >
            {active && <span className="mr-1">✓</span>}
            {tag}
          </button>
        );
      })}
    </div>
  );
}

// ===================== TEMPLATE FORM =====================
function TemplateForm({
  onSubmit,
  defaultValues,
  isEdit,
}: {
  onSubmit: (data: any) => void;
  defaultValues?: Partial<TemplateCard>;
  isEdit?: boolean;
}) {
  const [form, setForm] = useState({
    title: defaultValues?.title || '',
    description: defaultValues?.description || '',
    tags: (defaultValues?.tags || []) as Tag[],
    purpose: defaultValues?.purpose || '',
    whenToUse: defaultValues?.whenToUse || '',
    structure: defaultValues?.structure?.join('\n') || '',
    tips: defaultValues?.tips?.join('\n') || '',
    author: defaultValues?.author || '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const set = (key: string) => (v: string) => setForm(f => ({ ...f, [key]: v }));

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.title.trim()) e.title = 'Tiêu đề không được để trống';
    if (!form.purpose.trim()) e.purpose = 'Mục đích không được để trống';
    if (!form.whenToUse.trim()) e.whenToUse = 'Trường này không được để trống';
    if (!form.author.trim()) e.author = 'Tên tác giả không được để trống';
    if (form.tags.length === 0) e.tags = 'Chọn ít nhất 1 tag';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    const structureArr = form.structure.split('\n').map(s => s.trim()).filter(Boolean);
    const tipsArr = form.tips.split('\n').map(s => s.trim()).filter(Boolean);
    onSubmit({ ...form, structure: structureArr, tips: tipsArr });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <FormField label="Tiêu đề template" required>
        <TextInput value={form.title} onChange={set('title')} placeholder="VD: Software Requirements Specification (SRS)" />
        {errors.title && <p className="mt-1 text-xs text-red-500">{errors.title}</p>}
      </FormField>

      <FormField label="Mô tả ngắn">
        <TextArea value={form.description} onChange={set('description')} placeholder="Mô tả tổng quan về template này..." rows={2} />
      </FormField>

      <FormField label="Mục đích" required>
        <TextArea value={form.purpose} onChange={set('purpose')} placeholder="Template này dùng để làm gì? Giải quyết vấn đề gì?" rows={3} />
        {errors.purpose && <p className="mt-1 text-xs text-red-500">{errors.purpose}</p>}
      </FormField>

      <FormField label="Khi nào sử dụng" required>
        <TextArea value={form.whenToUse} onChange={set('whenToUse')} placeholder="Giai đoạn dự án nào nên dùng template này?" rows={3} />
        {errors.whenToUse && <p className="mt-1 text-xs text-red-500">{errors.whenToUse}</p>}
      </FormField>

      <FormField label="Cấu trúc template" hint="Mỗi phần trên một dòng mới">
        <TextArea value={form.structure} onChange={set('structure')} placeholder={"1. Phần mở đầu: mục đích, phạm vi\n2. Yêu cầu chức năng\n3. Yêu cầu phi chức năng"} rows={5} />
      </FormField>

      <FormField label="Tips & Lưu ý" hint="Mỗi tip trên một dòng mới">
        <TextArea value={form.tips} onChange={set('tips')} placeholder={"Luôn review với stakeholder trước khi finalize\nSử dụng MoSCoW để phân loại ưu tiên"} rows={4} />
      </FormField>

      <FormField label="Tags" required hint="Chọn các tag liên quan">
        <TagSelector selected={form.tags} onChange={tags => setForm(f => ({ ...f, tags }))} />
        {errors.tags && <p className="mt-1 text-xs text-red-500">{errors.tags}</p>}
      </FormField>

      <FormField label="Tác giả" required>
        <TextInput value={form.author} onChange={set('author')} placeholder="Tên của bạn" />
        {errors.author && <p className="mt-1 text-xs text-red-500">{errors.author}</p>}
      </FormField>

      <button type="submit"
        className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-white font-medium text-sm transition-opacity hover:opacity-90"
        style={{ background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' }}>
        <Save className="w-4 h-4" />
        {isEdit ? 'Cập nhật Template Card' : 'Lưu Template Card'}
      </button>
    </form>
  );
}

// ===================== LESSON FORM =====================
function LessonForm({
  onSubmit,
  defaultValues,
  isEdit,
}: {
  onSubmit: (data: any) => void;
  defaultValues?: Partial<LessonLearned>;
  isEdit?: boolean;
}) {
  const [form, setForm] = useState({
    title: defaultValues?.title || '',
    description: defaultValues?.description || '',
    tags: (defaultValues?.tags || []) as Tag[],
    context: defaultValues?.context || '',
    problem: defaultValues?.problem || '',
    rootCause: defaultValues?.rootCause || '',
    solution: defaultValues?.solution || '',
    prevention: defaultValues?.prevention || '',
    severity: (defaultValues?.severity || 'medium') as Severity,
    projectName: defaultValues?.projectName || '',
    author: defaultValues?.author || '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const set = (key: string) => (v: string) => setForm(f => ({ ...f, [key]: v }));

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.title.trim()) e.title = 'Tiêu đề không được để trống';
    if (!form.problem.trim()) e.problem = 'Mô tả vấn đề không được để trống';
    if (!form.rootCause.trim()) e.rootCause = 'Nguyên nhân gốc không được để trống';
    if (!form.author.trim()) e.author = 'Tên tác giả không được để trống';
    if (form.tags.length === 0) e.tags = 'Chọn ít nhất 1 tag';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <FormField label="Tiêu đề bài học" required>
        <TextInput value={form.title} onChange={set('title')} placeholder="VD: Scope Creep làm trễ dự án 6 tuần" />
        {errors.title && <p className="mt-1 text-xs text-red-500">{errors.title}</p>}
      </FormField>

      <FormField label="Mô tả ngắn">
        <TextArea value={form.description} onChange={set('description')} placeholder="Tóm tắt sự cố trong 1-2 câu..." rows={2} />
      </FormField>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormField label="Tên dự án">
          <TextInput value={form.projectName} onChange={set('projectName')} placeholder="VD: B2B Commerce Platform v2" />
        </FormField>
        <FormField label="Mức độ nghiêm trọng" required>
          <div className="flex gap-2">
            {(['low', 'medium', 'high'] as Severity[]).map(sev => {
              const config = { low: { label: 'Thấp', color: '#10B981', bg: '#ECFDF5' }, medium: { label: 'Trung bình', color: '#F59E0B', bg: '#FFFBEB' }, high: { label: 'Cao', color: '#EF4444', bg: '#FEF2F2' } };
              const active = form.severity === sev;
              return (
                <button key={sev} type="button" onClick={() => setForm(f => ({ ...f, severity: sev }))}
                  className={`flex-1 py-2 rounded-lg text-xs font-medium transition-all border ${active ? 'shadow-sm scale-105' : ''}`}
                  style={active ? { background: config[sev].color, color: '#fff', borderColor: config[sev].color } : { background: config[sev].bg, color: config[sev].color, borderColor: config[sev].bg }}>
                  {config[sev].label}
                </button>
              );
            })}
          </div>
        </FormField>
      </div>

      <FormField label="Bối cảnh">
        <TextArea value={form.context} onChange={set('context')} placeholder="Mô tả ngữ cảnh dự án, team size, timeline..." rows={3} />
      </FormField>

      <FormField label="Vấn đề xảy ra" required>
        <TextArea value={form.problem} onChange={set('problem')} placeholder="Chuyện gì xảy ra? Tác động cụ thể là gì?" rows={3} />
        {errors.problem && <p className="mt-1 text-xs text-red-500">{errors.problem}</p>}
      </FormField>

      <FormField label="Nguyên nhân gốc (Root Cause)" required>
        <TextArea value={form.rootCause} onChange={set('rootCause')} placeholder="Tại sao vấn đề xảy ra? Dùng 5-Why analysis..." rows={3} />
        {errors.rootCause && <p className="mt-1 text-xs text-red-500">{errors.rootCause}</p>}
      </FormField>

      <FormField label="Cách xử lý">
        <TextArea value={form.solution} onChange={set('solution')} placeholder="Team đã làm gì để giải quyết vấn đề?" rows={3} />
      </FormField>

      <FormField label="Phòng ngừa cho dự án sau">
        <TextArea value={form.prevention} onChange={set('prevention')} placeholder="Lần sau cần làm gì khác để tránh vấn đề tương tự?" rows={3} />
      </FormField>

      <FormField label="Tags" required hint="Chọn các tag liên quan">
        <TagSelector selected={form.tags} onChange={tags => setForm(f => ({ ...f, tags }))} />
        {errors.tags && <p className="mt-1 text-xs text-red-500">{errors.tags}</p>}
      </FormField>

      <FormField label="Tác giả" required>
        <TextInput value={form.author} onChange={set('author')} placeholder="Tên của bạn" />
        {errors.author && <p className="mt-1 text-xs text-red-500">{errors.author}</p>}
      </FormField>

      <button type="submit"
        className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-white font-medium text-sm transition-opacity hover:opacity-90"
        style={{ background: 'linear-gradient(135deg, #F59E0B, #EF4444)' }}>
        <Save className="w-4 h-4" />
        {isEdit ? 'Cập nhật Lesson Learned' : 'Lưu Lesson Learned'}
      </button>
    </form>
  );
}

// ===================== CHECKLIST FORM =====================
function ChecklistFormComp({
  onSubmit,
  defaultValues,
  isEdit,
}: {
  onSubmit: (data: any) => void;
  defaultValues?: Partial<Checklist>;
  isEdit?: boolean;
}) {
  const [form, setForm] = useState({
    title: defaultValues?.title || '',
    description: defaultValues?.description || '',
    tags: (defaultValues?.tags || []) as Tag[],
    phase: (defaultValues?.phase || 'kickoff') as ChecklistPhase,
    author: defaultValues?.author || '',
  });
  const [checkItems, setCheckItems] = useState<{ id: string; text: string; category: string }[]>(
    defaultValues?.items && defaultValues.items.length > 0
      ? defaultValues.items
      : [{ id: '1', text: '', category: 'Chung' }]
  );
  const [errors, setErrors] = useState<Record<string, string>>({});

  const set = (key: string) => (v: string) => setForm(f => ({ ...f, [key]: v }));

  const addItem = () => {
    setCheckItems(prev => [...prev, { id: Date.now().toString(), text: '', category: 'Chung' }]);
  };

  const removeItem = (id: string) => {
    setCheckItems(prev => prev.filter(i => i.id !== id));
  };

  const updateItem = (id: string, field: string, value: string) => {
    setCheckItems(prev => prev.map(i => i.id === id ? { ...i, [field]: value } : i));
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.title.trim()) e.title = 'Tiêu đề không được để trống';
    if (!form.author.trim()) e.author = 'Tên tác giả không được để trống';
    if (form.tags.length === 0) e.tags = 'Chọn ít nhất 1 tag';
    if (checkItems.filter(i => i.text.trim()).length === 0) e.items = 'Cần ít nhất 1 mục kiểm tra';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    const validItems = checkItems.filter(i => i.text.trim());
    onSubmit({ ...form, items: validItems });
  };

  const phases: { value: ChecklistPhase; label: string; emoji: string }[] = [
    { value: 'kickoff', label: 'Kickoff', emoji: '🚀' },
    { value: 'go-live', label: 'Go-Live', emoji: '🎯' },
    { value: 'sprint', label: 'Sprint', emoji: '🔄' },
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <FormField label="Tiêu đề checklist" required>
        <TextInput value={form.title} onChange={set('title')} placeholder="VD: Project Kickoff Checklist" />
        {errors.title && <p className="mt-1 text-xs text-red-500">{errors.title}</p>}
      </FormField>

      <FormField label="Mô tả ngắn">
        <TextArea value={form.description} onChange={set('description')} placeholder="Checklist này dùng khi nào?" rows={2} />
      </FormField>

      <FormField label="Giai đoạn sử dụng">
        <div className="flex gap-2">
          {phases.map(p => (
            <button key={p.value} type="button"
              onClick={() => setForm(f => ({ ...f, phase: p.value }))}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-medium border transition-all
                ${form.phase === p.value ? 'shadow-sm' : ''}`}
              style={form.phase === p.value
                ? { background: 'linear-gradient(135deg, #10B981, #059669)', color: '#fff', borderColor: '#10B981' }
                : { background: '#ECFDF5', color: '#059669', borderColor: '#A7F3D0' }
              }>
              {p.emoji} {p.label}
            </button>
          ))}
        </div>
      </FormField>

      <FormField label="Các mục kiểm tra" required hint="Thêm từng mục cần kiểm tra">
        <div className="space-y-2">
          {checkItems.map((item, idx) => (
            <div key={item.id} className="flex gap-2 items-center">
              <span className="text-xs text-slate-400 w-5 text-right flex-shrink-0">{idx + 1}.</span>
              <input
                type="text"
                className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-400 transition-colors"
                placeholder="Nhập nội dung cần kiểm tra..."
                value={item.text}
                onChange={e => updateItem(item.id, 'text', e.target.value)}
              />
              <input
                type="text"
                className="w-28 px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-600 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-400 transition-colors"
                placeholder="Nhóm..."
                value={item.category}
                onChange={e => updateItem(item.id, 'category', e.target.value)}
              />
              {checkItems.length > 1 && (
                <button type="button" onClick={() => removeItem(item.id)}
                  className="text-slate-300 hover:text-red-400 transition-colors flex-shrink-0">
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
          {errors.items && <p className="text-xs text-red-500">{errors.items}</p>}
          <button
            type="button"
            onClick={addItem}
            className="flex items-center gap-2 text-sm text-emerald-500 hover:text-emerald-700 px-2 py-1.5 rounded-lg hover:bg-emerald-50 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Thêm mục
          </button>
        </div>
      </FormField>

      <FormField label="Tags" required hint="Chọn các tag liên quan">
        <TagSelector selected={form.tags} onChange={tags => setForm(f => ({ ...f, tags }))} />
        {errors.tags && <p className="mt-1 text-xs text-red-500">{errors.tags}</p>}
      </FormField>

      <FormField label="Tác giả" required>
        <TextInput value={form.author} onChange={set('author')} placeholder="Tên của bạn" />
        {errors.author && <p className="mt-1 text-xs text-red-500">{errors.author}</p>}
      </FormField>

      <button type="submit"
        className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-white font-medium text-sm transition-opacity hover:opacity-90"
        style={{ background: 'linear-gradient(135deg, #10B981, #059669)' }}>
        <Save className="w-4 h-4" />
        {isEdit ? 'Cập nhật Checklist' : 'Lưu Checklist'}
      </button>
    </form>
  );
}

// ===================== MAIN NEW/EDIT ITEM PAGE =====================
export function NewItem() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;
  const existingItem = id ? getItemById(id) : undefined;

  const [selectedType, setSelectedType] = useState<'template' | 'lesson' | 'checklist'>(
    existingItem?.type || 'template'
  );
  const [saved, setSaved] = useState(false);
  const [savedId, setSavedId] = useState('');

  const handleSubmit = (data: any) => {
    const today = new Date().toISOString().split('T')[0];

    if (isEdit && existingItem) {
      // ── Edit mode: update existing item ──
      const updated: RepositoryItem = {
        ...existingItem,
        ...data,
        updatedAt: today,
      } as RepositoryItem;
      const ok = updateItem(updated);
      if (ok) {
        toast.success('Đã cập nhật thành công!', {
          description: data.title,
          icon: '✅',
        });
        navigate(`/item/${id}`);
      } else {
        toast.error('Không thể cập nhật. Vui lòng thử lại.');
      }
    } else {
      // ── Create mode: push new item ──
      const newId = `${selectedType.slice(0, 3)}-${Date.now()}`;
      const newItem: any = {
        id: newId,
        type: selectedType,
        ...data,
        createdAt: today,
        updatedAt: today,
        views: 0,
      };
      repositoryData.push(newItem as RepositoryItem);
      setSavedId(newId);
      setSaved(true);
    }
  };

  // ── Success screen (create only) ──
  if (saved) {
    return (
      <div className="max-w-lg mx-auto text-center py-20">
        <div className="text-6xl mb-4">🎉</div>
        <h2 className="text-xl font-bold text-slate-900 mb-2">Đã lưu thành công!</h2>
        <p className="text-slate-500 text-sm mb-6">
          Mục mới đã được thêm vào kho tri thức.
        </p>
        <div className="flex gap-3 justify-center">
          <Link to={`/item/${savedId}`}
            className="px-5 py-2.5 rounded-xl text-white text-sm font-medium transition-opacity hover:opacity-90"
            style={{ background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' }}>
            Xem mục vừa tạo
          </Link>
          <button onClick={() => setSaved(false)}
            className="px-5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors">
            Thêm mục khác
          </button>
          <Link to="/repository"
            className="px-5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors">
            Về kho
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* Back */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-sm text-slate-500 hover:text-indigo-500 transition-colors group mb-6"
      >
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        Quay lại
      </button>

      <div className="mb-6">
        {isEdit ? (
          <>
            <div className="flex items-center gap-2 mb-1">
              {(() => {
                const cfg = typeConfig[existingItem?.type || selectedType];
                return (
                  <span className="text-xs px-2.5 py-1 rounded-full font-medium"
                    style={{ background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}` }}>
                    {cfg.label}
                  </span>
                );
              })()}
              <span className="text-xs text-slate-400">ID: {id}</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900">Chỉnh sửa mục</h1>
            {existingItem && (
              <p className="text-slate-500 text-sm mt-1 line-clamp-1">{existingItem.title}</p>
            )}
          </>
        ) : (
          <>
            <h1 className="text-2xl font-bold text-slate-900">Thêm mục mới</h1>
            <p className="text-slate-500 text-sm mt-1">Đóng góp bài học kinh nghiệm, template hoặc checklist cho kho tri thức.</p>
          </>
        )}
      </div>

      {/* Type selector — only shown in create mode */}
      {!isEdit && (
        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm mb-6">
          <p className="text-sm font-medium text-slate-700 mb-3">Chọn loại mục</p>
          <div className="grid grid-cols-3 gap-3">
            {(Object.entries(typeConfig) as [keyof typeof typeConfig, typeof typeConfig['template']][]).map(([type, cfg]) => {
              const Icon = cfg.icon;
              const active = selectedType === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setSelectedType(type)}
                  className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all ${active ? 'shadow-md scale-105' : 'hover:scale-102'}`}
                  style={active
                    ? { background: cfg.bg, borderColor: cfg.color }
                    : { background: '#F8FAFC', borderColor: '#E2E8F0' }
                  }
                >
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ background: active ? cfg.color : '#E2E8F0' }}>
                    <Icon className="w-5 h-5" style={{ color: active ? '#fff' : '#94A3B8' }} />
                  </div>
                  <span className="text-xs font-medium" style={{ color: active ? cfg.color : '#64748B' }}>
                    {cfg.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Form */}
      <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-5 pb-4 border-b border-slate-50">
          {(() => {
            const currentType = isEdit ? (existingItem?.type || selectedType) : selectedType;
            const cfg = typeConfig[currentType];
            const Icon = cfg.icon;
            return (
              <>
                <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: cfg.bg }}>
                  <Icon className="w-4 h-4" style={{ color: cfg.color }} />
                </div>
                <h2 className="font-semibold text-slate-800">
                  {isEdit ? `Chỉnh sửa ${cfg.label}` : `Thêm ${cfg.label}`}
                </h2>
              </>
            );
          })()}
        </div>

        {/* Render form based on type */}
        {(isEdit ? existingItem?.type === 'template' : selectedType === 'template') && (
          <TemplateForm
            onSubmit={handleSubmit}
            defaultValues={isEdit && existingItem?.type === 'template' ? existingItem : undefined}
            isEdit={isEdit}
          />
        )}
        {(isEdit ? existingItem?.type === 'lesson' : selectedType === 'lesson') && (
          <LessonForm
            onSubmit={handleSubmit}
            defaultValues={isEdit && existingItem?.type === 'lesson' ? existingItem : undefined}
            isEdit={isEdit}
          />
        )}
        {(isEdit ? existingItem?.type === 'checklist' : selectedType === 'checklist') && (
          <ChecklistFormComp
            onSubmit={handleSubmit}
            defaultValues={isEdit && existingItem?.type === 'checklist' ? existingItem : undefined}
            isEdit={isEdit}
          />
        )}
      </div>

      {/* Cancel button in edit mode */}
      {isEdit && (
        <button
          onClick={() => navigate(`/item/${id}`)}
          className="w-full mt-3 py-2.5 text-sm text-slate-500 hover:text-slate-700 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
        >
          Hủy chỉnh sửa
        </button>
      )}
    </div>
  );
}
