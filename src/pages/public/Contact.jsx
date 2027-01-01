import { useState } from 'react';
import { Mail, Phone, MapPin, CheckCircle2 } from 'lucide-react';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Button from '../../components/common/Button';
import { useToast } from '../../hooks/useToast';
import { isValidEmail } from '../../utils/validation';
import { STORAGE_KEYS } from '../../utils/constants';
import { loadFromStorage, saveToStorage } from '../../utils/localStorage';
import { COLLECTIONS, saveDocument } from '../../services/firestore';
import { generateId } from '../../utils/currency';

export default function Contact() {
  const { showToast } = useToast();
  const [form, setForm] = useState({ name: '', email: '', topic: 'General Inquiry', message: '' });
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name is required.';
    if (!isValidEmail(form.email)) errs.email = 'Valid email required.';
    if (!form.message.trim() || form.message.trim().length < 10) errs.message = 'Min 10 characters.';
    if (Object.keys(errs).length) { setErrors(errs); return; }
    const entry = { ...form, id: generateId('msg'), date: new Date().toISOString() };
    saveToStorage(STORAGE_KEYS.MESSAGES, [entry, ...loadFromStorage(STORAGE_KEYS.MESSAGES, [])]);
    saveDocument(COLLECTIONS.MESSAGES, entry.id, entry);
    setSent(true);
    showToast('Message sent!', 'success');
  };

  return (
    <>
      <section className="page-banner islamic-pattern-bg"><div className="container"><h1>Contact Us</h1><p>Questions about mosque registration or support?</p></div></section>
      <section className="section-sm">
        <div className="container donate-layout">
          <div className="card card-body">
            {sent ? (
              <div className="text-center" style={{ padding: 28 }}>
                <div className="empty-state-icon"><CheckCircle2 size={24} /></div>
                <h3 className="mb-2">Message Received</h3>
                <Button variant="outline" size="sm" onClick={() => { setSent(false); setForm({ name: '', email: '', topic: 'General Inquiry', message: '' }); }}>Send Another</Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex-col gap-4" noValidate>
                <div className="form-grid-2">
                  <Input label="Name" name="name" required value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} error={errors.name} />
                  <Input label="Email" name="email" type="email" required value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} error={errors.email} />
                </div>
                <Select label="Topic" name="topic" options={['General Inquiry', 'Mosque Registration', 'Verification', 'Donations']} value={form.topic} onChange={(e) => setForm((p) => ({ ...p, topic: e.target.value }))} />
                <div className="form-group">
                  <label htmlFor="c-msg" className="form-label">Message <span className="required">*</span></label>
                  <textarea id="c-msg" className={`form-control ${errors.message ? 'error' : ''}`} value={form.message} onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))} />
                  {errors.message && <span className="form-error">{errors.message}</span>}
                </div>
                <Button type="submit" variant="primary" size="lg">Send Message</Button>
              </form>
            )}
          </div>
          <div className="card card-body flex-col gap-4 text-sm">
            <h3 style={{ fontSize: '1.05rem' }}>Reach Us</h3>
            <div className="flex items-center gap-3"><div className="benefit-icon"><MapPin size={17} /></div><span>Blue Area, Islamabad</span></div>
            <div className="flex items-center gap-3"><div className="benefit-icon"><Mail size={17} /></div><span>support@masjidconnect.pk</span></div>
            <div className="flex items-center gap-3"><div className="benefit-icon"><Phone size={17} /></div><span>+92 51 800 4421</span></div>
          </div>
        </div>
      </section>
    </>
  );
}
