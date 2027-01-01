import { useState } from 'react';
import { Upload, X } from 'lucide-react';
import Input from '../common/Input';
import Select from '../common/Select';
import Button from '../common/Button';
import { REQUIREMENT_CATEGORIES } from '../../utils/constants';
import { validateRequirementForm } from '../../utils/validation';
import { compressImageFile } from '../../utils/image';
import { formatPKR } from '../../utils/currency';
import { useConfirm } from '../../hooks/useConfirm';
import { useToast } from '../../hooks/useToast';

export default function RequirementForm({
  initialData = null,
  onSubmit,
  onCancel,
  submitLabel = 'Submit Donation Request',
}) {
  const confirm = useConfirm();
  const { showToast } = useToast();
  const [form, setForm] = useState({
    title: initialData?.title || '',
    category: initialData?.category || '',
    description: initialData?.description || '',
    targetAmount: initialData?.targetAmount || '',
    imagePreview: initialData?.image || '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validateRequirementForm(form);
    if (Object.keys(errs).length) {
      setErrors(errs);
      showToast('Please complete the required fields.', 'error');
      return;
    }

    if (!initialData) {
      const ok = await confirm({
        title: 'Submit Donation Request?',
        message: `Post "${form.title.trim()}" with estimated cost ${formatPKR(form.targetAmount)}?`,
        confirmText: 'Submit Request',
        variant: 'primary',
      });
      if (!ok) return;
    }

    setSubmitting(true);
    try {
      await onSubmit(form);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex-col gap-4" noValidate>
      <Input
        label="Work / Requirement Title (Kaam)"
        name="title"
        required
        placeholder="e.g., Prayer hall ceiling fans, carpet, water cooler..."
        value={form.title}
        onChange={handleChange('title')}
        error={errors.title}
      />

      <div className="form-grid-2">
        <Select
          label="Category"
          name="category"
          required
          placeholder="Select category"
          options={REQUIREMENT_CATEGORIES}
          value={form.category}
          onChange={handleChange('category')}
          error={errors.category}
        />
        <Input
          label="Estimated Cost (PKR)"
          name="targetAmount"
          type="number"
          min="1000"
          step="500"
          required
          placeholder="e.g., 50000"
          value={form.targetAmount}
          onChange={handleChange('targetAmount')}
          error={errors.targetAmount}
        />
      </div>

      <div className="form-group">
        <label htmlFor="req-desc" className="form-label">
          Important Details <span className="required">*</span>
        </label>
        <textarea
          id="req-desc"
          className={`form-control ${errors.description ? 'error' : ''}`}
          placeholder="Short details about the work, quantity, and why it is needed..."
          value={form.description}
          onChange={handleChange('description')}
        />
        {errors.description && <span className="form-error">{errors.description}</span>}
      </div>

      <div className="form-group">
        <label className="form-label">Photo of Work (Optional)</label>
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
                showToast('Could not read that image.', 'error');
              }
            }}
            style={{ display: 'none' }}
          />
          <Upload size={18} className="text-primary" style={{ margin: '0 auto 4px' }} />
          <div className="text-xs font-medium">Tap to upload picture (optional)</div>
          {form.imagePreview && (
            <div style={{ position: 'relative', marginTop: 10 }}>
              <img src={form.imagePreview} alt="Work preview" className="upload-preview" style={{ marginTop: 0 }} />
              <button
                type="button"
                className="btn btn-danger btn-sm btn-icon"
                onClick={(e) => {
                  e.preventDefault();
                  setForm((p) => ({ ...p, imagePreview: '' }));
                }}
                style={{ position: 'absolute', top: 8, right: 8, minHeight: 30, padding: 6 }}
                aria-label="Remove photo"
              >
                <X size={14} />
              </button>
            </div>
          )}
        </label>
      </div>

      <div className="flex gap-3 mt-2" style={{ justifyContent: 'flex-end' }}>
        {onCancel && <Button variant="ghost" onClick={onCancel}>Cancel</Button>}
        <Button type="submit" variant="primary" disabled={submitting}>
          {submitting ? 'Submitting...' : submitLabel}
        </Button>
      </div>
    </form>
  );
}
