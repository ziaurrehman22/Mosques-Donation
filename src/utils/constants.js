export const PAKISTANI_CITIES = [
  'Karachi', 'Lahore', 'Islamabad', 'Faisalabad', 'Multan', 'Rawalpindi', 'Hyderabad', 'Peshawar',
];

export const PAKISTANI_BANKS = [
  'Meezan Bank', 'HBL (Habib Bank)', 'Allied Bank (ABL)', 'UBL (United Bank)', 'MCB Bank',
  'Bank Alfalah', 'Bank Islami', 'Faysal Bank', 'National Bank (NBP)', 'JazzCash', 'EasyPaisa', 'Other Bank',
];

export const PAYMENT_METHODS = ['Bank Transfer', 'JazzCash', 'EasyPaisa', 'RAAST', 'Cash Deposit'];

export const REQUIREMENT_CATEGORIES = [
  'Fans', 'Lights and Bulbs', 'Air Conditioners', 'Carpets', 'Water Coolers',
  'Sound Systems', 'Construction', 'Renovation', 'Prayer Mats', 'Other',
];

export const REQUIREMENT_STATUSES = ['Pending', 'Active', 'Completed', 'Rejected'];
export const MOSQUE_STATUSES = ['Verified', 'Pending Verification', 'Rejected', 'Suspended'];
export const DONATION_STATUSES = ['Pending Approval', 'Awaiting Payment', 'Confirmed', 'Rejected'];
export const USER_ACCOUNT_STATUSES = ['Active', 'Pending Approval', 'Rejected', 'Suspended'];
export const WITHDRAWAL_STATUSES = ['Pending', 'Approved', 'Rejected'];
export const EXPENSE_CATEGORIES = ['Electricity / Utilities', 'Maintenance', 'Carpets & Mats', 'Cooling & Fans', 'Water System', 'Construction', 'Staff Stipend', 'Other'];
export const DONATION_AMOUNTS = [500, 1000, 2000, 5000, 10000];

export const ROLES = { ADMIN: 'admin', COMMITTEE: 'committee', DONOR: 'donor' };

export const STORAGE_KEYS = {
  MOSQUES: 'mc_mosques_v2',
  REQUIREMENTS: 'mc_requirements_v2',
  DONATIONS: 'mc_donations_v2',
  USERS: 'mc_users_v2',
  EXPENSES: 'mc_expenses_v2',
  WITHDRAWALS: 'mc_withdrawals_v2',
  AUDIT_LOGS: 'mc_audit_logs_v2',
  CURRENT_USER: 'mc_current_user_v2',
  SAVED_MOSQUES: 'mc_saved_mosques_v2',
  SAVED_REQUIREMENTS: 'mc_saved_requirements_v2',
  NOTIFICATIONS: 'mc_notifications_v2',
  MESSAGES: 'mc_contact_messages_v2',
  OPINIONS: 'mc_opinions_v2',
  MANAGED_FUNDS: 'mc_managed_funds_v2',
  ADMIN_SESSION: 'mc_admin_passkey_session_v2',
};

export const ROLE_HOME_ROUTE = {
  admin: '/admin',
  committee: '/committee',
  donor: '/donor',
};
