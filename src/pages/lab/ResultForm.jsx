import { useRef, useState } from 'react';
import SelectField from '../../components/SelectField';
import TextAreaField from '../../components/TextAreaField';
import { completeResult, updateResult } from '../../services/lab';
import { resultForm as text } from '../../strings';
import { focusFirst } from '../../utils/forms';

const ORDER = ['resultValue', 'positive'];

// Enter a result, save it as a draft, or complete it. Used for an order, for a draft found again in
// My results, and (later) for a walk-in test.
//   draft      the saved result, or null if nothing has been saved yet
//   create     (values) => Promise<result>, saves the first draft. Only called when there is no draft.
//   onSaved    (result) after a draft is saved
//   onCompleted(result) after the result is final
//   onCancel   closes the form
export default function ResultForm({ draft, create, onSaved, onCompleted, onCancel }) {
  const formRef = useRef(null);
  const [current, setCurrent] = useState(draft); // the draft as last saved
  const [form, setForm] = useState({
    resultValue: draft?.resultValue ?? '',
    positive: draft?.positive == null ? '' : String(draft.positive),
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(null); // 'draft' | 'complete' | null
  const [confirming, setConfirming] = useState(false);

  const set = (name) => (e) => {
    setForm((f) => ({ ...f, [name]: e.target.value }));
    setErrors((errs) => ({ ...errs, [name]: undefined }));
    setNotice('');
    setConfirming(false);
  };

  function validate() {
    const errs = {};
    if (!form.resultValue.trim()) errs.resultValue = text.errors.resultValue;
    if (form.positive === '') errs.positive = text.errors.positive;
    setErrors(errs);
    if (Object.keys(errs).length > 0) focusFirst(formRef.current, ORDER, errs);
    return Object.keys(errs).length === 0;
  }

  // Saves what is in the form. The first time it creates the draft, after that it updates it.
  async function save() {
    const values = { resultValue: form.resultValue.trim(), positive: form.positive === 'true' };
    const saved = current ? await updateResult(current.id, values) : await create(values);
    setCurrent(saved);
    return saved;
  }

  function showError(err) {
    if (err.fieldErrors) {
      setErrors(err.fieldErrors);
      focusFirst(formRef.current, ORDER, err.fieldErrors);
    } else {
      setFormError(err.message);
    }
  }

  async function saveDraft() {
    setFormError('');
    setNotice('');
    setConfirming(false);
    if (!validate()) return;
    setBusy('draft');
    try {
      const saved = await save();
      setNotice(text.draftSaved);
      onSaved(saved);
    } catch (err) {
      showError(err);
    } finally {
      setBusy(null);
    }
  }

  function askToComplete() {
    setFormError('');
    setNotice('');
    if (validate()) setConfirming(true);
  }

  async function complete() {
    setFormError('');
    setBusy('complete');
    let saved = current;
    try {
      saved = await save();
      onSaved(saved); // the draft exists from here on, even if completing fails
      const done = await completeResult(saved.id);
      onCompleted(done);
    } catch (err) {
      setConfirming(false);
      if (saved && saved !== current) {
        setFormError(`${text.completeFailedAfterSave} ${err.message}`);
      } else {
        showError(err);
      }
      setBusy(null);
    }
  }

  return (
    <form className="panel" noValidate ref={formRef} onSubmit={(e) => e.preventDefault()}>
      {formError && <p className="alert" role="alert">{formError}</p>}
      <TextAreaField label={text.result} name="resultValue" value={form.resultValue} onChange={set('resultValue')} error={errors.resultValue} maxLength={2000} />
      <p className="section-empty">{text.resultHint}</p>
      <SelectField label={text.outcome} name="positive" value={form.positive} onChange={set('positive')} error={errors.positive}>
        <option value="">{text.selectOutcome}</option>
        <option value="true">{text.positive}</option>
        <option value="false">{text.negative}</option>
      </SelectField>

      {notice && <p className="notice" role="status">{notice}</p>}

      {confirming ? (
        <div className="alert-card__note" role="alertdialog" aria-label={text.confirmTitle}>
          <p><strong>{text.confirmTitle}</strong> {text.confirmBody}</p>
          <div className="actions">
            <button type="button" className="btn btn--sm" onClick={complete} disabled={busy === 'complete'}>
              {busy === 'complete' ? text.completing : text.confirm}
            </button>
            <button type="button" className="btn btn--sm btn--outline" onClick={() => setConfirming(false)} disabled={busy === 'complete'}>{text.back}</button>
          </div>
        </div>
      ) : (
        <div className="actions">
          <button type="button" className="btn btn--sm btn--outline" onClick={saveDraft} disabled={busy !== null}>
            {busy === 'draft' ? text.savingDraft : text.saveDraft}
          </button>
          <button type="button" className="btn btn--sm" onClick={askToComplete} disabled={busy !== null}>{text.complete}</button>
          {onCancel && <button type="button" className="btn btn--sm btn--outline" onClick={onCancel} disabled={busy !== null}>{text.cancel}</button>}
        </div>
      )}
    </form>
  );
}
