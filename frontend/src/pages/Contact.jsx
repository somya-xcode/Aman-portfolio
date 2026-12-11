import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { m as motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, Send } from 'lucide-react';
import { DirectContactLinks } from '../components/Frame';
import {
  emptyInquiry,
  fieldLimits,
  formSteps,
  inquiryOptions,
  validateInquiry,
} from '@aman/content/inquiry';
import '../styles/contact.css';

const titles = [
  'First, an introduction.',
  'What are we building?',
  'What’s the budget?',
  'When do we start?',
  'Tell me about the idea.',
];
const captions = ['Your details', 'Project type', 'Budget', 'Timeline', 'The brief'];
const labels = {
  name: 'Your name',
  email: 'Email address',
  phone: 'Phone number',
  company: 'Company or website',
  description: 'Project description',
  additional: 'Additional requirements',
};
const hints = {
  name: 'Full name',
  email: 'you@company.com',
  phone: '+91',
  company: 'Company name or URL',
  description: 'What would you like to build, and who is it for?',
  additional: 'Anything else I should know?',
};
const autoComplete = { name: 'name', email: 'email', phone: 'tel', company: 'organization' };

function InquiryField({ id, field, value, error, change }) {
  const inputId = `${id}-${field}`;
  const optional = field === 'additional' || field === 'company';
  const common = {
    name: field,
    'aria-invalid': !!error,
    'aria-describedby': error ? `${inputId}-error` : undefined,
  };
  const errorNote = error && (
    <p role="alert" className="error-note" id={`${inputId}-error`}>
      {error}
    </p>
  );
  if (inquiryOptions[field])
    return (
      <div className="choice-list">
        {inquiryOptions[field].map((option, i) => (
          <label key={option} className={`choice ${value === option ? 'checked' : ''}`}>
            <input
              {...common}
              type="radio"
              required
              value={option}
              checked={value === option}
              onChange={() => change(field, option)}
            />
            <span>{option}</span>
            <small className="mono" aria-hidden="true">
              0{i + 1}
            </small>
          </label>
        ))}
        {errorNote}
      </div>
    );
  const props = {
    ...common,
    id: inputId,
    value,
    onChange: (e) => change(field, e.target.value),
    placeholder: hints[field],
    maxLength: fieldLimits[field],
    required: !optional,
  };
  return (
    <div className="field">
      <label htmlFor={inputId}>
        {labels[field]} {optional && <small>Optional</small>}
      </label>
      {field === 'description' || field === 'additional' ? (
        <textarea {...props} rows={field === 'description' ? 4 : 2} />
      ) : (
        <input
          {...props}
          type={{ email: 'email', phone: 'tel' }[field] || 'text'}
          autoComplete={autoComplete[field]}
        />
      )}
      {errorNote}
    </div>
  );
}

export default function Contact({ modal = false, onDone }) {
  const [step, setStep] = useState(0),
    [values, setValues] = useState({ ...emptyInquiry });
  const [errors, setErrors] = useState({}),
    [busy, setBusy] = useState(false),
    [result, setResult] = useState('');
  const [feedback, setFeedback] = useState('');
  const requestId = useRef(null),
    honeypot = useRef(null),
    submitting = useRef(false),
    heading = useRef(null),
    form = useRef(null);
  const id = useId(),
    reduced = useReducedMotion();
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    heading.current?.focus({ preventScroll: modal });
  }, [step, result, modal]);
  const change = (field, value) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
    setFeedback('');
  };
  const showErrors = (found, targetStep) => {
    setErrors(found);
    setStep(targetStep);
    requestAnimationFrame(() =>
      form.current?.querySelector(`[name="${Object.keys(found)[0]}"]`)?.focus()
    );
  };
  const submit = async (event) => {
    event.preventDefault();
    if (submitting.current) return;
    const { errors: found } = validateInquiry(values, formSteps[step]);
    if (Object.keys(found).length) {
      showErrors(found, step);
      return;
    }
    if (step < 4) {
      setStep(step + 1);
      return;
    }
    submitting.current = true;
    setBusy(true);
    setFeedback('');
    try {
      requestId.current ||= crypto.randomUUID();
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': requestId.current },
        body: JSON.stringify({ ...values, websiteConfirm: honeypot.current.value }),
        signal: AbortSignal.timeout(16000),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok || !payload.data?.received) {
        if (payload.error?.fields) {
          const fields = payload.error.fields;
          showErrors(
            fields,
            Math.max(
              0,
              formSteps.findIndex((keys) => keys.some((k) => fields[k]))
            )
          );
          return;
        }
        if (response.status === 409) requestId.current = null;
        throw new Error(
          payload.error?.message || 'Your inquiry could not be confirmed. Please try again.'
        );
      }
      setResult(payload.data.delivery === 'preview' ? 'preview' : 'received');
    } catch (error) {
      setFeedback(
        error.name === 'TimeoutError' || error instanceof TypeError
          ? 'Couldn’t confirm delivery. Your answers are still here; please retry.'
          : error.message
      );
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  };
  const Heading = modal ? 'h2' : 'h1';
  const content = (
    <div className="inquiry-box">
      {result ? (
        <div className="receipt">
          <span className="receipt-icon">
            <Check />
          </span>
          <span className="eyebrow">Project inquiry / Received</span>
          <Heading ref={heading} tabIndex={-1}>
            Brief received<span className="period">.</span>
          </Heading>
          <p>Thank you, {values.name.trim()}. Your project inquiry has been saved.</p>
          {result === 'preview' && (
            <p className="preview-notice">
              Local preview: the notification is queued for the development mailbox.
            </p>
          )}
          {modal ? (
            <button className="button primary" onClick={onDone}>
              Back to the studio <ArrowRight />
            </button>
          ) : (
            <Link className="button primary" to="/">
              Back to home <ArrowRight />
            </Link>
          )}
        </div>
      ) : (
        <>
          <span className="eyebrow">Contact / Project inquiry</span>
          <div className="form-heading">
            <Heading>
              Start a conversation<span className="period">.</span>
            </Heading>
            <p>Five short steps to put your idea on the desk.</p>
            <address className="direct-contact" aria-label="Contact Aman directly">
              <DirectContactLinks />
            </address>
          </div>
          <div
            className="form-progress"
            role="progressbar"
            aria-label="Project inquiry progress"
            aria-valuemin={0}
            aria-valuemax={5}
            aria-valuenow={step + 1}
            aria-valuetext={`Step ${step + 1} of 5: ${captions[step]}`}
          >
            <span className="mono">0{step + 1} / 05</span>
            <span className="segments" aria-hidden="true">
              {captions.map((c, i) => (
                <i key={c} className={i <= step ? 'done' : ''} />
              ))}
            </span>
            <span className="mono">{captions[step]}</span>
          </div>
          <form onSubmit={submit} noValidate ref={form}>
            <div className="trap" aria-hidden="true">
              <label>
                Leave this empty
                <input ref={honeypot} tabIndex={-1} autoComplete="off" name="websiteConfirm" />
              </label>
            </div>
            <motion.fieldset
              key={step}
              initial={reduced ? false : { opacity: 0, x: 9 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: reduced ? 0 : 0.22 }}
            >
              <legend ref={heading} tabIndex={-1}>
                {titles[step]}
              </legend>
              {formSteps[step].map((field) => (
                <InquiryField
                  key={field}
                  id={id}
                  field={field}
                  value={values[field]}
                  error={errors[field]}
                  change={change}
                />
              ))}
            </motion.fieldset>
            {feedback && (
              <p className="error-note submit-error" role="alert">
                {feedback}
              </p>
            )}
            <div className="form-actions">
              {step > 0 ? (
                <button
                  className="text-link"
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setStep(step - 1);
                    setErrors({});
                    setFeedback('');
                  }}
                >
                  <ArrowLeft size={15} />
                  Previous
                </button>
              ) : (
                <span className="form-privacy">Used only to discuss your inquiry.</span>
              )}
              <button className="button primary" type="submit" disabled={busy}>
                {step === 4 ? (busy ? 'Sending…' : 'Send inquiry') : 'Next'}
                {step === 4 ? <Send size={15} /> : <ArrowRight size={16} />}
              </button>
            </div>
          </form>
        </>
      )}
    </div>
  );
  return modal ? (
    content
  ) : (
    <div className="wrap contact-page">
      <Link to="/" className="back-link mono">
        <ArrowLeft size={14} />
        Back to home
      </Link>
      {content}
    </div>
  );
}
