export const inquiryOptions = {
  requirement: [
    'Website or web application',
    'Mobile application',
    'UI/UX design',
    'Backend development',
    'AI/ML project',
    'Other',
  ],
  budget: ['Under ₹10,000', '₹10,000–₹25,000', '₹25,000–₹50,000', '₹50,000+', 'Not decided'],
  timeline: ['Immediately', 'Within one month', '1–3 months', 'Flexible'],
};

export const formSteps = [
  ['name', 'email', 'phone', 'company'],
  ['requirement'],
  ['budget'],
  ['timeline'],
  ['description', 'additional'],
];
export const emptyInquiry = Object.fromEntries(formSteps.flat().map((key) => [key, '']));
export const fieldLimits = {
  name: 100,
  email: 254,
  phone: 30,
  company: 200,
  description: 5000,
  additional: 3000,
};

export function validateInquiry(input, fields = formSteps.flat()) {
  const errors = {};
  const value = {};
  for (const key of fields) {
    const raw = input?.[key];
    if (raw != null && typeof raw !== 'string') {
      errors[key] = 'Enter text in this field.';
      continue;
    }
    const text = (raw || '').trim();
    value[key] = key === 'email' ? text.toLowerCase() : text;
    if (text.length > (fieldLimits[key] || 100))
      errors[key] = `Use ${fieldLimits[key] || 100} characters or fewer.`;
    else if (key === 'name' && !text) errors.name = 'Please enter your name.';
    else if (key === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text))
      errors.email = 'Enter a valid email address.';
    else if (
      key === 'phone' &&
      (!/^[+\d\s().-]+$/.test(text) || !/^\d{7,15}$/.test(text.replace(/\D/g, '')))
    )
      errors.phone = 'Enter a phone number with 7–15 digits.';
    else if (key === 'description' && text.length < 10)
      errors.description = 'Tell me a little more (at least 10 characters).';
    else if (inquiryOptions[key] && !inquiryOptions[key].includes(text))
      errors[key] = 'Choose an option to continue.';
  }
  return { value, errors };
}
