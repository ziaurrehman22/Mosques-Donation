import { useState } from 'react';
import { Upload } from 'lucide-react';
import Input from '../common/Input';
import Select from '../common/Select';
import Button from '../common/Button';
import { REQUIREMENT_CATEGORIES } from '../../utils/constants';
import { validateRequirementForm } from '../../utils/validation';
import { compressImageFile } from '../../utils/image';

export default function RequirementForm({ initialData = null, onSubmit, onCancel, submitLabel = 'Publish Requirement' }) {
  const [form, setForm] = useState({
    title: initialData?.title || '',
    category: initialData?.category || '',
    description: initialData?.description || '',
    targetAmount: initialData?.targetAmount || '',
    imagePreview: initialData?.image || '',
  });
  const [errors, setErrors] = useState({});

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validateRequirementForm(form);
    if (Object.keys(errs).length) { setErrors(errs); return; }
    onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit} className="flex-col gap-4" noValidate>
      <Input label="Title" name="title" required value={form.title} onChange={handleChange('title')} error={errors.title} />
      <div className="form-grid-2">
        <Select label="Category" name="category" required placeholder="Select category" options={REQUIREMENT_CATEGORIES} value={form.category} onChange={handleChange('category')} error={errors.category} />
        <Input label="Target Amount (PKR)" name="targetAmount" type="number" min="1000" step="500" required value={form.targetAmount} onChange={handleChange('targetAmount')} error={errors.targetAmount} />
      </div>
      <div className="form-group">
        <label htmlFor="req-desc" className="form-label">Description <span className="required">*</span></label>
        <textarea id="req-desc" className={`form-control ${errors.description ? 'error' : ''}`} value={form.description} onChange={handleChange('description')} />
        {errors.description && <span className="form-error">{errors.description}</span>}
      </div>
      <label className="upload-box">
        <input
          type="file"
          accept="image/*"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            try {
              const compressed = await compressImageFile(f, 900, 0.72);
              setForm((p) => ({ ...p, imagePreview: compressed }));
            } catch {
              // ignore invalid image
            }
          }}
          style={{ display: 'none' }}
        />
        <Upload size={18} className="text-primary" style={{ margin: '0 auto 4px' }} />
        <div className="text-xs font-medium">Upload Image (Optional)</div>
        {form.imagePreview && <img src={form.imagePreview} alt="Preview" className="upload-preview" />}
      </label>
      <div className="flex gap-3 mt-2" style={{ justifyContent: 'flex-end' }}>
        {onCancel && <Button variant="ghost" onClick={onCancel}>Cancel</Button>}
        <Button type="submit" variant="primary">{submitLabel}</Button>
      </div>
    </form>
  );
}
