import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import DashboardLayout from '../components/dashboard/DashboardLayout';
import Input from '../components/common/Input';
import Select from '../components/common/Select';
import Button from '../components/common/Button';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { PAKISTANI_CITIES } from '../utils/constants';

export default function ProfileSettingsPage({ roleLabel, navItems, pageTitle = 'Settings' }) {
  const { currentUser, adminUser, updateProfile, updateAdminProfile } = useAuth();
  const { showToast } = useToast();
  const isAdmin = useLocation().pathname.startsWith('/admin');
  const active = isAdmin ? adminUser : currentUser;
  const [form, setForm] = useState({ name: active?.name || '', phone: active?.phone || '', city: active?.city || '', bio: active?.bio || '' });

  return (
    <DashboardLayout roleLabel={roleLabel} navItems={navItems} pageTitle={pageTitle}>
      <div className="card card-body" style={{ maxWidth: 660 }}>
        <h2 style={{ fontSize: '1.25rem', marginBottom: 4 }}>Profile Settings</h2>
        <p className="text-xs text-secondary mb-5">{isAdmin ? 'Update passkey anytime in src/config/adminConfig.js.' : 'Update your account details.'}</p>
        <form onSubmit={(e) => { e.preventDefault(); isAdmin ? updateAdminProfile(form) : updateProfile(form); showToast('Saved!', 'success'); }} className="flex-col gap-4">
          <div className="form-grid-2">
            <Input label="Full Name" name="name" required value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} />
            {!isAdmin && <Input label="Email" name="email" value={active?.email || ''} disabled />}
            <Input label="Phone" name="phone" value={form.phone} onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} />
            <Select label="City" name="city" placeholder="Select city" options={PAKISTANI_CITIES} value={form.city} onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))} />
          </div>
          <div className="form-group">
            <label htmlFor="p-bio" className="form-label">Note / Bio</label>
            <textarea id="p-bio" className="form-control" value={form.bio} onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))} />
          </div>
          <div className="flex" style={{ justifyContent: 'flex-end' }}><Button type="submit" variant="primary">Save Changes</Button></div>
        </form>
      </div>
    </DashboardLayout>
  );
}
