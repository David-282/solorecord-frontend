import { useState } from 'react';
import { Link } from 'react-router-dom';
import PatientLookupForm from '../../components/PatientLookupForm';
import Field from '../../components/Field';
import SelectField from '../../components/SelectField';
import Notice from '../../components/ui/Notice';
import { TEST_TYPE_LABELS } from '../../constants';
import { enterWalkInResult } from '../../services/lab';
import { walkIn as text } from '../../strings';
import { testName } from '../../utils/labels';
import ResultForm from './ResultForm';

const NO_TEST = { testType: '', otherTestName: '' };

export default function WalkIn() {
  const [round, setRound] = useState(0); // bumps to start again with empty boxes
  const [patient, setPatient] = useState(null); // { patientId, name }
  const [test, setTest] = useState(NO_TEST);
  const [testErrors, setTestErrors] = useState({});
  const [draftSaved, setDraftSaved] = useState(false);
  const [doneMessage, setDoneMessage] = useState('');

  // A new search forgets the patient and everything entered for the old one.
  function reset() {
    setPatient(null);
    setTest(NO_TEST);
    setTestErrors({});
    setDraftSaved(false);
    setDoneMessage('');
  }

  const setTestField = (name) => (e) => {
    setTest((t) => ({ ...t, [name]: e.target.value }));
    setTestErrors((errs) => ({ ...errs, [name]: undefined }));
  };

  // Called by the result form for the first save. The test has to be chosen before that.
  async function create(values) {
    const errs = {};
    if (!test.testType) errs.testType = text.errors.testType;
    else if (test.testType === 'OTHER' && !test.otherTestName.trim()) errs.otherTestName = text.errors.otherTestName;
    setTestErrors(errs);
    if (Object.keys(errs).length > 0) throw new Error(Object.values(errs)[0]);
    return enterWalkInResult({
      patientId: patient.patientId,
      testType: test.testType,
      otherTestName: test.testType === 'OTHER' ? test.otherTestName.trim() : undefined,
      ...values,
    });
  }

  function completed() {
    setDoneMessage(text.completed(testName({ testType: test.testType, otherTestName: test.otherTestName.trim() })));
    setPatient(null);
  }

  function another() {
    reset();
    setRound((n) => n + 1);
  }

  return (
    <>
      <h1 className="page-title">{text.title}</h1>
      <p className="page-sub">{text.sub}</p>

      {doneMessage ? (
        <>
          <Notice>{doneMessage}</Notice>
          <p className="section-empty">{text.routingNote}</p>
          <div className="actions">
            <button type="button" className="btn btn--sm" onClick={another}>{text.another}</button>
            <Link to="/lab/results" className="btn btn--sm btn--outline">{text.viewResults}</Link>
          </div>
        </>
      ) : (
        <>
          <PatientLookupForm key={round} onFound={setPatient} onReset={reset} />

          {patient && (
            <div className="fac-card" style={{ marginTop: 24 }}>
              <div className="fac-card__head">
                <h2 className="fac-card__name">{patient.name}</h2>
              </div>
              <p className="panel__text">{text.patientFound}. {text.checkPatient}</p>

              <SelectField label={text.testType} name="testType" value={test.testType} onChange={setTestField('testType')} error={testErrors.testType} disabled={draftSaved}>
                <option value="">{text.selectTest}</option>
                {Object.entries(TEST_TYPE_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </SelectField>
              {test.testType === 'OTHER' && (
                <Field label={text.otherTestName} name="otherTestName" value={test.otherTestName} onChange={setTestField('otherTestName')} error={testErrors.otherTestName} maxLength={100} disabled={draftSaved} />
              )}
              {draftSaved && <p className="section-empty">{text.lockedNote}</p>}

              <ResultForm
                key={patient.patientId}
                draft={null}
                create={create}
                onSaved={() => setDraftSaved(true)}
                onCompleted={completed}
              />
              <p className="section-empty">{text.routingNote}</p>
            </div>
          )}
        </>
      )}
    </>
  );
}
