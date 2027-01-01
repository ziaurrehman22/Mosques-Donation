import { useState } from 'react';
import { Upload, CheckCircle2, FileText, Landmark } from 'lucide-react';
import Input from '../common/Input';
import Select from '../common/Select';
import Button from '../common/Button';
import { PAKISTANI_BANKS, PAKISTANI_CITIES } from '../../utils/constants';
import { validateMosqueRegistration } from '../../utils/validation';

const INITIAL_FORM = {
  mosqueName: '', registrationNumber: '', city: '', area: '', address: '', description: '',
  profilePreview: '', coverPreview: '', presidentName: '', representativeName: '',
  contactNumber: '', contactEmail: '', bankName: '', accountTitle: '', accountNumber: '',
  branchName: '', accountHolderCnic: '', accountHolderMobile: '',
  accountEmail: '', password: '', confirmPassword: '', certificateName: '', supportingDocName: '',
};

export default function MosqueRegistrationForm({ onSuccess }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handleImageUpload = (field) => (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setForm((prev) => ({ ...prev, [field]: reader.result }));
    reader.readAsDataURL(file);
  };

  const handleDocUpload = (field) => (e) => {
    const file = e.target.files?.[0];
    if (file) setForm((prev) => ({ ...prev, [field]: file.name }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validateMosqueRegistration(form);
    if (Object.keys(errs).length) {
      setErrors(errs);
      document.getElementsByName(Object.keys(errs)[0])?.[0]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    setSubmitting(true);
    window.setTimeout(() => { onSuccess(form); setSubmitting(false); }, 250);
  };

  return (
    <form onSubmit={handleSubmit} className="flex-col gap-5" noValidate>
      <div className="card card-body">
        <h3 className="mb-4" style={{ color: 'var(--color-dark-green)' }}>1. Mosque Details</h3>
        <div className="flex-col gap-4">
          <div className="form-grid-2">
            <Input label="Mosque Name" name="mosqueName" required value={form.mosqueName} onChange={handleChange('mosqueName')} error={errors.mosqueName} />
            <Input label="Registration No. (Optional)" name="registrationNumber" value={form.registrationNumber} onChange={handleChange('registrationNumber')} />
          </div>
          <div className="form-grid-2">
            <Select label="City" name="city" required placeholder="Select city" options={PAKISTANI_CITIES} value={form.city} onChange={handleChange('city')} error={errors.city} />
            <Input label="Area / Locality" name="area" required value={form.area} onChange={handleChange('area')} error={errors.area} />
          </div>
          <Input label="Complete Address" name="address" required value={form.address} onChange={handleChange('address')} error={errors.address} />
          <div className="form-group">
            <label htmlFor="mosque-desc" className="form-label">Description <span className="required">*</span></label>
            <textarea id="mosque-desc" name="description" className={`form-control ${errors.description ? 'error' : ''}`} value={form.description} onChange={handleChange('description')} />
            {errors.description && <span className="form-error">{errors.description}</span>}
          </div>
          <div className="form-grid-2">
            <label className="upload-box">
              <input type="file" accept="image/*" onChange={handleImageUpload('profilePreview')} style={{ display: 'none' }} />
              <Upload size={18} className="text-primary" style={{ margin: '0 auto 4px' }} />
              <span className="text-xs font-medium">Profile Photo</span>
              {form.profilePreview && <img src={form.profilePreview} alt="Profile" className="upload-preview" />}
            </label>
            <label className="upload-box">
              <input type="file" accept="image/*" onChange={handleImageUpload('coverPreview')} style={{ display: 'none' }} />
              <Upload size={18} className="text-primary" style={{ margin: '0 auto 4px' }} />
              <span className="text-xs font-medium">Cover Photo</span>
              {form.coverPreview && <img src={form.coverPreview} alt="Cover" className="upload-preview" />}
            </label>
          </div>
        </div>
      </div>

      <div className="card card-body">
        <h3 className="mb-4" style={{ color: 'var(--color-dark-green)' }}>2. Committee Details</h3>
        <div className="form-grid-2">
          <Input label="President Name" name="presidentName" required value={form.presidentName} onChange={handleChange('presidentName')} error={errors.presidentName} />
          <Input label="Representative Name" name="representativeName" required value={form.representativeName} onChange={handleChange('representativeName')} error={errors.representativeName} />
          <Input label="Contact Number" name="contactNumber" required placeholder="0300-1234567" value={form.contactNumber} onChange={handleChange('contactNumber')} error={errors.contactNumber} />
          <Input label="Contact Email" name="contactEmail" type="email" required value={form.contactEmail} onChange={handleChange('contactEmail')} error={errors.contactEmail} />
        </div>
      </div>

      <div className="card card-body" style={{ borderColor: 'rgba(7,91,70,0.25)' }}>
        <div className="flex items-center gap-2 mb-1">
          <Landmark size={19} className="text-primary" />
          <h3 style={{ color: 'var(--color-dark-green)' }}>3. Bank Account &amp; Verification</h3>
        </div>
        <p className="text-xs text-secondary mb-4">Reviewed before verification is approved.</p>
        <div className="form-grid-2">
          <Select label="Bank / Wallet" name="bankName" required placeholder="Select bank or wallet" options={PAKISTANI_BANKS} value={form.bankName} onChange={handleChange('bankName')} error={errors.bankName} />
          <Input label="Account Title" name="accountTitle" required value={form.accountTitle} onChange={handleChange('accountTitle')} error={errors.accountTitle} />
          <Input label="Account Number / IBAN" name="accountNumber" required value={form.accountNumber} onChange={handleChange('accountNumber')} error={errors.accountNumber} />
          <Input label="Registered Mobile (Account Holder)" name="accountHolderMobile" required placeholder="0300-1234567" value={form.accountHolderMobile} onChange={handleChange('accountHolderMobile')} error={errors.accountHolderMobile} hint="SIM registered in account holder's name" />
          <Input label="Branch (Optional)" name="branchName" value={form.branchName} onChange={handleChange('branchName')} />
          <Input label="Holder CNIC (Optional)" name="accountHolderCnic" placeholder="42201-0000000-0" value={form.accountHolderCnic} onChange={handleChange('accountHolderCnic')} />
        </div>
      </div>

      <div className="card card-body">
        <h3 className="mb-4" style={{ color: 'var(--color-dark-green)' }}>4. Login Account</h3>
        <div className="flex-col gap-4">
          <Input label="Login Email" name="accountEmail" type="email" required value={form.accountEmail} onChange={handleChange('accountEmail')} error={errors.accountEmail} />
          <div className="form-grid-2">
            <Input label="Password" name="password" type="password" required value={form.password} onChange={handleChange('password')} error={errors.password} />
            <Input label="Confirm Password" name="confirmPassword" type="password" required value={form.confirmPassword} onChange={handleChange('confirmPassword')} error={errors.confirmPassword} />
          </div>
        </div>
      </div>

      <div className="card card-body">
        <h3 className="mb-4" style={{ color: 'var(--color-dark-green)' }}>5. Documents (Optional)</h3>
        <div className="form-grid-2">
          <label className="upload-box">
            <input type="file" onChange={handleDocUpload('certificateName')} style={{ display: 'none' }} />
            <FileText size={18} className="text-primary" style={{ margin: '0 auto 4px' }} />
            <div className="text-xs font-medium">{form.certificateName ? <span className="flex items-center justify-center gap-1 text-success"><CheckCircle2 size={14} /> {form.certificateName}</span> : 'Registration Certificate'}</div>
          </label>
          <label className="upload-box">
            <input type="file" onChange={handleDocUpload('supportingDocName')} style={{ display: 'none' }} />
            <FileText size={18} className="text-primary" style={{ margin: '0 auto 4px' }} />
            <div className="text-xs font-medium">{form.supportingDocName ? <span className="flex items-center justify-center gap-1 text-success"><CheckCircle2 size={14} /> {form.supportingDocName}</span> : 'Supporting Document'}</div>
          </label>
        </div>
      </div>

      <Button type="submit" variant="primary" size="lg" className="w-full" disabled={submitting}>
        {submitting ? 'Submitting...' : 'Submit Verification Request'}
      </Button>
    </form>
  );
}
