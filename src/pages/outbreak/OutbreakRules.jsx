import { useEffect, useState } from 'react';
import ErrorState from '../../components/ui/ErrorState';
import Loading from '../../components/ui/Loading';
import Notice from '../../components/ui/Notice';
import Field from '../../components/Field';
import SelectField from '../../components/SelectField';
import { GEOGRAPHY_LABELS, MONITORED_CONDITIONS, TEST_TYPE_LABELS } from '../../constants';
import { getRules, saveRule } from '../../services/outbreak';
import { rules as text } from '../../strings';

const whole = (v, min, max) => /^\d+$/.test(v) && Number(v) >= min && Number(v) <= max;

export default function OutbreakRules() {
  const [rules, setRules] = useState(null); // { CONDITION: rule }, null while loading
  const [loadError, setLoadError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [editing, setEditing] = useState(null); // condition being edited
  const [form, setForm] = useState({ minCaseCount: '', timeWindowDays: '', geographyScope: 'LGA' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let cancelled = false;
    getRules()
      .then((list) => {
        if (cancelled) return;
        setLoadError('');
        setRules(Object.fromEntries(list.map((r) => [r.condition, r])));
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(err.message);
        setRules({});
      });
    return () => { cancelled = true; };
  }, [attempt]);

  function reload() {
    setLoadError('');
    setRules(null);
    setAttempt((n) => n + 1);
  }

  function edit(condition) {
    const rule = rules[condition];
    setEditing(condition);
    setForm({
      minCaseCount: rule ? String(rule.minCaseCount) : '',
      timeWindowDays: rule ? String(rule.timeWindowDays) : '',
      geographyScope: rule?.geographyScope ?? 'LGA',
    });
    setErrors({});
    setFormError('');
    setNotice('');
  }

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    if (errors[key]) setErrors((errs) => ({ ...errs, [key]: undefined }));
  };

  async function save(e) {
    e.preventDefault();
    setFormError('');
    const errs = {};
    if (!whole(form.minCaseCount, 1, 10000)) errs.minCaseCount = text.fieldErrors.minCaseCount;
    if (!whole(form.timeWindowDays, 1, 90)) errs.timeWindowDays = text.fieldErrors.timeWindowDays;
    if (!form.geographyScope) errs.geographyScope = text.fieldErrors.geographyScope;
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    try {
      const saved = await saveRule(editing, {
        minCaseCount: Number(form.minCaseCount),
        timeWindowDays: Number(form.timeWindowDays),
        geographyScope: form.geographyScope,
      });
      setRules((r) => ({ ...r, [saved.condition]: saved }));
      setNotice(text.saved(TEST_TYPE_LABELS[editing]));
      setEditing(null);
    } catch (err) {
      if (err.fieldErrors) setErrors(err.fieldErrors);
      else setFormError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <h1 className="page-title">{text.title}</h1>
      <p className="page-sub">{text.sub}</p>

      <Notice>{notice}</Notice>
      {loadError && <ErrorState message={`${text.loadError} ${loadError}`} onRetry={reload} />}
      {rules === null && <Loading label={text.loading} />}

      {rules && !loadError && (
        <ul className="card-list">
          {MONITORED_CONDITIONS.map((c) => {
            const rule = rules[c];
            const isEditing = editing === c;
            return (
              <li key={c} className="fac-card">
                <div className="staff-row">
                  <div className="staff-row__main">
                    <h2 className="fac-card__name">{TEST_TYPE_LABELS[c]}</h2>
                    <p className="staff-row__meta">
                      {rule ? text.summary(rule.minCaseCount, rule.timeWindowDays, GEOGRAPHY_LABELS[rule.geographyScope].toLowerCase()) : text.noRule}
                    </p>
                  </div>
                  {!isEditing && (
                    <button type="button" className="btn btn--sm btn--outline" onClick={() => edit(c)}>{rule ? text.edit : text.setRule}</button>
                  )}
                </div>
                {isEditing && (
                  <form className="panel" onSubmit={save} noValidate>
                    {formError && <p className="alert" role="alert">{formError}</p>}
                    <div className="row2">
                      <Field label={text.minCaseCount} inputMode="numeric" value={form.minCaseCount} onChange={set('minCaseCount')} error={errors.minCaseCount} />
                      <Field label={text.timeWindowDays} inputMode="numeric" value={form.timeWindowDays} onChange={set('timeWindowDays')} error={errors.timeWindowDays} />
                    </div>
                    <SelectField label={text.geographyScope} value={form.geographyScope} onChange={set('geographyScope')} error={errors.geographyScope}>
                      {Object.entries(GEOGRAPHY_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                    </SelectField>
                    <div className="actions">
                      <button type="submit" className="btn btn--sm" disabled={busy}>{busy ? text.saving : text.save}</button>
                      <button type="button" className="btn btn--sm btn--outline" disabled={busy} onClick={() => setEditing(null)}>{text.cancel}</button>
                    </div>
                  </form>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
