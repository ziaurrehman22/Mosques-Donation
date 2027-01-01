export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

export function isValidPhone(phone) {
  if (!phone) return true;
  return /^(\+?\d{10,15})$/.test(String(phone).replace(/[\s\-()]/g, ''));
}

export function validateLoginForm({ email, password }) {
  const errors = {};
  if (!email?.trim()) errors.email = 'Email address is required.';
  else if (!isValidEmail(email)) errors.email = 'Enter a valid email address.';
  if (!password) errors.password = 'Password is required.';
  else if (password.length < 6) errors.password = 'Password must be at least 6 characters.';
  return errors;
}

export function validateDonationForm({ mosqueId, requirementId, amount, donorName, email, phone, anonymous }) {
  const errors = {};
  if (!mosqueId) errors.mosqueId = 'Select a mosque.';
  if (!requirementId) errors.requirementId = 'Select a requirement.';
  if (!Number(amount) || Number(amount) < 100) errors.amount = 'Minimum donation is Rs. 100.';
  if (!anonymous && !donorName?.trim()) errors.donorName = 'Name is required unless donating anonymously.';
  if (!email?.trim()) errors.email = 'Email is required.';
  else if (!isValidEmail(email)) errors.email = 'Enter a valid email.';
  if (phone && !isValidPhone(phone)) errors.phone = 'Enter a valid phone number.';
  return errors;
}

export function validateRequirementForm({ title, category, description, targetAmount }) {
  const errors = {};
  if (!title?.trim()) errors.title = 'Title is required.';
  if (!category) errors.category = 'Select a category.';
  if (!description?.trim() || description.trim().length < 20) errors.description = 'Enter at least 20 characters.';
  if (!Number(targetAmount) || Number(targetAmount) < 1000) errors.targetAmount = 'Minimum target is Rs. 1,000.';
  return errors;
}

export function validateMosqueRegistration(data) {
  const errors = {};
  if (!data.mosqueName?.trim()) errors.mosqueName = 'Mosque name is required.';
  if (!data.city) errors.city = 'City is required.';
  if (!data.area?.trim()) errors.area = 'Area is required.';
  if (!data.address?.trim()) errors.address = 'Address is required.';
  if (!data.description?.trim() || data.description.trim().length < 20) errors.description = 'Add at least 20 characters.';
  if (!data.presidentName?.trim()) errors.presidentName = 'President name is required.';
  if (!data.representativeName?.trim()) errors.representativeName = 'Representative name is required.';
  if (!data.contactNumber?.trim()) errors.contactNumber = 'Contact number is required.';
  else if (!isValidPhone(data.contactNumber)) errors.contactNumber = 'Enter a valid phone number.';
  if (!data.contactEmail?.trim()) errors.contactEmail = 'Contact email is required.';
  else if (!isValidEmail(data.contactEmail)) errors.contactEmail = 'Enter a valid email.';
  if (!data.bankName) errors.bankName = 'Select a bank or wallet.';
  if (!data.accountTitle?.trim()) errors.accountTitle = 'Account title is required.';
  if (!data.accountNumber?.trim() || data.accountNumber.trim().length < 8) errors.accountNumber = 'Enter a valid account number or IBAN.';
  if (!data.accountHolderMobile?.trim()) errors.accountHolderMobile = 'Registered mobile number is required.';
  else if (!isValidPhone(data.accountHolderMobile)) errors.accountHolderMobile = 'Enter a valid mobile number.';
  if (!data.accountEmail?.trim()) errors.accountEmail = 'Login email is required.';
  else if (!isValidEmail(data.accountEmail)) errors.accountEmail = 'Enter a valid email.';
  if (!data.password || data.password.length < 6) errors.password = 'Minimum 6 characters.';
  if (data.password !== data.confirmPassword) errors.confirmPassword = 'Passwords do not match.';
  return errors;
}
