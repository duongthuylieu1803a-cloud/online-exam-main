import React, { useState, useEffect } from 'react';
import { questionService } from '../../services/questionService';
import {
  PlusCircle,
  BookOpen,
  HelpCircle,
  CheckCircle2,
  Trash2,
  Search,
  Database,
  Sparkles,
} from 'lucide-react';

export default function QuestionBankPage() {
  const [questions, setQuestions] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('ALL');
  const [saving, setSaving] = useState(false);

  const [qForm, setQForm] = useState({
    content: '',
    optA: '',
    optB: '',
    optC: '',
    optD: '',
    correctOption: 'A',
    subject: 'Lập trình Web',
  });

  const loadQuestions = () => {
    questionService
      .getQuestions()
      .then((res) => setQuestions(res.data.data || []))
      .catch(console.error);
  };

  useEffect(() => {
    loadQuestions();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await questionService.createQuestion({
        content: qForm.content,
        options: [
          { key: 'A', text: qForm.optA },
          { key: 'B', text: qForm.optB },
          { key: 'C', text: qForm.optC },
          { key: 'D', text: qForm.optD },
        ],
        correctOption: qForm.correctOption,
        subject: qForm.subject,
      });
      setQForm((prev) => ({
        content: '',
        optA: '',
        optB: '',
        optC: '',
        optD: '',
        correctOption: 'A',
        subject: prev.subject, // Giữ nguyên môn học đang nhập để thêm liên tiếp nhanh hơn
      }));
      loadQuestions();
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi lưu câu hỏi');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa câu hỏi này khỏi ngân hàng?')) return;
    const backup = [...questions];
    setQuestions((prev) => prev.filter((q) => q._id !== id));
    try {
      await questionService.deleteQuestion(id);
    } catch (err) {
      setQuestions(backup);
      alert(err.response?.data?.message || 'Lỗi xóa câu hỏi');
    }
  };

  const optionFields = [
    { key: 'A', field: 'optA', placeholder: 'Nhập nội dung phương án A...' },
    { key: 'B', field: 'optB', placeholder: 'Nhập nội dung phương án B...' },
    { key: 'C', field: 'optC', placeholder: 'Nhập nội dung phương án C...' },
    { key: 'D', field: 'optD', placeholder: 'Nhập nội dung phương án D...' },
  ];

  // Lấy danh sách các môn học hiện có để lọc
  const uniqueSubjects = Array.from(
    new Set(questions.map((q) => q.subject).filter(Boolean))
  );

  const filteredQuestions = questions.filter((q) => {
    const matchesSubject = subjectFilter === 'ALL' || q.subject === subjectFilter;
    const matchesKeyword =
      !searchTerm.trim() ||
      q.content?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      q.options?.some((o) => o.text?.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesSubject && matchesKeyword;
  });

  return (
    <div className="dashboard-grid">
      {/* Cột trái: Form thêm câu hỏi mới */}
      <div className="surface-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 9,
              background: 'var(--primary-light)',
              color: 'var(--primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <PlusCircle size={19} />
          </div>
          <h3 style={{ margin: 0 }}>Thêm câu hỏi mới</h3>
        </div>
        <p style={{ margin: '0 0 18px', fontSize: 13.5, color: 'var(--text-secondary)' }}>
          Soạn câu hỏi trắc nghiệm và bấm chọn chữ cái <b>A, B, C, D</b> để đánh dấu đáp án đúng.
        </p>

        <form onSubmit={handleSave} className="form-stack">
          <div>
            <label className="form-label">Môn học / Chuyên đề</label>
            <div style={{ position: 'relative' }}>
              <BookOpen
                size={16}
                style={{
                  position: 'absolute',
                  left: 13,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                  pointerEvents: 'none',
                }}
              />
              <input
                className="form-control"
                style={{ paddingLeft: 38 }}
                placeholder="VD: Lập trình Web, Cơ sở dữ liệu..."
                required
                value={qForm.subject}
                onChange={(e) => setQForm({ ...qForm, subject: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="form-label">Nội dung câu hỏi</label>
            <textarea
              className="form-control"
              style={{ minHeight: 84, resize: 'vertical' }}
              placeholder="Nhập đề bài câu hỏi tại đây..."
              required
              value={qForm.content}
              onChange={(e) => setQForm({ ...qForm, content: e.target.value })}
            />
          </div>

          <div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 6,
              }}
            >
              <label className="form-label" style={{ marginBottom: 0 }}>
                Các phương án trả lời
              </label>
              <span style={{ fontSize: 12, color: '#059669', fontWeight: 600 }}>
                Đang chọn đúng: <b>{qForm.correctOption}</b>
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {optionFields.map(({ key, field, placeholder }) => {
                const isCorrect = qForm.correctOption === key;
                return (
                  <div
                    key={key}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setQForm({ ...qForm, correctOption: key })}
                      title={`Đặt ${key} làm đáp án đúng`}
                      style={{
                        width: 38,
                        height: 40,
                        borderRadius: 10,
                        border: isCorrect ? '2px solid #10b981' : '1.5px solid #cbd5e1',
                        background: isCorrect ? '#10b981' : '#f8fafc',
                        color: isCorrect ? '#fff' : 'var(--text-secondary)',
                        fontWeight: 800,
                        fontSize: 14,
                        cursor: 'pointer',
                        flexShrink: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      {key}
                    </button>
                    <input
                      className="form-control"
                      style={{
                        borderColor: isCorrect ? '#6ee7b7' : undefined,
                        backgroundColor: isCorrect ? '#f0fdf4' : undefined,
                      }}
                      placeholder={placeholder}
                      required
                      value={qForm[field]}
                      onChange={(e) => setQForm({ ...qForm, [field]: e.target.value })}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          <button
            className="btn btn-primary"
            type="submit"
            disabled={saving}
            style={{ marginTop: 6, padding: '12px 20px', fontSize: 14.5 }}
          >
            <Sparkles size={17} />
            {saving ? 'Đang lưu vào ngân hàng...' : 'Lưu câu hỏi vào ngân hàng'}
          </button>
        </form>
      </div>

      {/* Cột phải: Danh sách Ngân hàng câu hỏi */}
      <div className="surface-card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 10,
            marginBottom: 14,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 9,
                background: 'var(--primary-light)',
                color: 'var(--primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Database size={18} />
            </div>
            <h3 style={{ margin: 0 }}>Ngân hàng câu hỏi</h3>
          </div>
          <span
            style={{
              background: 'var(--primary-light)',
              color: 'var(--primary)',
              padding: '4px 12px',
              borderRadius: 99,
              fontSize: 12.5,
              fontWeight: 700,
            }}
          >
            {filteredQuestions.length} / {questions.length} câu
          </span>
        </div>

        {/* Thanh tìm kiếm & lọc theo môn học */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: uniqueSubjects.length > 0 ? '1fr 170px' : '1fr',
            gap: 10,
            marginBottom: 16,
          }}
        >
          <div style={{ position: 'relative' }}>
            <Search
              size={16}
              style={{
                position: 'absolute',
                left: 12,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)',
                pointerEvents: 'none',
              }}
            />
            <input
              className="form-control"
              style={{ paddingLeft: 36, fontSize: 13.5 }}
              placeholder="Tìm nhanh nội dung câu hỏi..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {uniqueSubjects.length > 0 && (
            <select
              className="form-control"
              style={{ fontSize: 13.5 }}
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
            >
              <option value="ALL">Tất cả môn học</option>
              {uniqueSubjects.map((sub) => (
                <option key={sub} value={sub}>
                  {sub}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Danh sách câu hỏi */}
        {filteredQuestions.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: '40px 20px',
              background: '#f8fafc',
              borderRadius: 12,
              border: '1px dashed #cbd5e1',
            }}
          >
            <HelpCircle size={32} color="var(--text-muted)" style={{ marginBottom: 8 }} />
            <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--text-primary)' }}>
              {questions.length === 0
                ? 'Ngân hàng câu hỏi đang trống'
                : 'Không tìm thấy câu hỏi phù hợp'}
            </div>
            <p style={{ margin: '6px 0 0', fontSize: 13, color: 'var(--text-secondary)' }}>
              {questions.length === 0
                ? 'Hãy tạo câu hỏi trắc nghiệm đầu tiên ở biểu mẫu bên trái.'
                : 'Thử thay đổi từ khóa tìm kiếm hoặc chọn lại môn học.'}
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {filteredQuestions.map((q, index) => (
              <div key={q._id} className="item-card" style={{ marginBottom: 0 }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: 10,
                    marginBottom: 10,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span
                      style={{
                        background: 'var(--primary-light)',
                        color: 'var(--primary)',
                        fontWeight: 700,
                        fontSize: 12,
                        padding: '2px 8px',
                        borderRadius: 6,
                      }}
                    >
                      Câu {index + 1}
                    </span>
                    {q.subject && (
                      <span
                        style={{
                          background: '#f1f5f9',
                          color: 'var(--text-secondary)',
                          fontSize: 11.5,
                          fontWeight: 600,
                          padding: '2px 9px',
                          borderRadius: 99,
                        }}
                      >
                        {q.subject}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => handleDelete(q._id)}
                    title="Xóa câu hỏi"
                    style={{ padding: '5px 10px' }}
                  >
                    <Trash2 size={14} /> Xóa
                  </button>
                </div>

                <div
                  style={{
                    fontWeight: 700,
                    fontSize: 15,
                    color: 'var(--text-primary)',
                    marginBottom: 12,
                    lineHeight: 1.45,
                  }}
                >
                  {q.content}
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                    gap: 8,
                  }}
                >
                  {q.options.map((o) => {
                    const isCorrect = o.key === q.correctOption;
                    return (
                      <div
                        key={o.key}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 8,
                          padding: '8px 12px',
                          borderRadius: 8,
                          fontSize: 13.5,
                          background: isCorrect ? 'var(--success-bg)' : '#f8fafc',
                          border: isCorrect
                            ? '1px solid var(--success-border)'
                            : '1px solid var(--border-color)',
                          color: isCorrect ? '#065f46' : 'var(--text-secondary)',
                          fontWeight: isCorrect ? 600 : 400,
                        }}
                      >
                        <span>
                          <b>{o.key}.</b> {o.text}
                        </span>
                        {isCorrect && (
                          <CheckCircle2 size={15} color="#10b981" style={{ flexShrink: 0 }} />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}