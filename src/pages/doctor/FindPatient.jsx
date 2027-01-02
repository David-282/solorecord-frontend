import { useState } from 'react';
import { Link } from 'react-router-dom';
import PatientLookupForm from '../../components/PatientLookupForm';
import Notice from '../../components/ui/Notice';
import { requestAccess } from '../../services/doctor';
import { findPatient as text } from '../../strings';

export default function FindPatient() {
  const [patient, setPatient] = useState(null); // { patientId, name }
  const [requesting, setRequesting] = useState(false);
  const [requestError, setRequestError] = useState('');
  const [requested, setRequested] = useState(false);

  // A new search forgets the patient that was found for the old one.
  function reset() {
    setPatient(null);
    setRequested(false);
    setRequestError('');
  }

  async function ask() {
    setRequesting(true);
    setRequestError('');
    try {
      await requestAccess(patient.patientId);
      setRequested(true);
    } catch (err) {
      setRequestError(err.message);
    } finally {
      setRequesting(false);
    }
  }

  return (
    <>
      <h1 className="page-title">{text.title}</h1>
      <p className="page-sub">{text.sub}</p>

      <PatientLookupForm onFound={setPatient} onReset={reset} />

      {patient && (
        <div className="fac-card" style={{ marginTop: 24 }}>
          <div className="fac-card__head">
            <h2 className="fac-card__name">{patient.name}</h2>
          </div>
          <p className="panel__text">{text.found}. {text.foundHint}</p>
          {requested ? (
            <>
              <Notice>{text.requested}</Notice>
              <Link to="/patients" className="btn btn--sm btn--outline">{text.viewPatients}</Link>
            </>
          ) : (
            <div className="actions">
              <button type="button" className="btn btn--sm" onClick={ask} disabled={requesting}>
                {requesting ? text.requesting : text.requestAccess}
              </button>
            </div>
          )}
          {requestError && <p className="alert alert--spaced" role="alert">{requestError}</p>}
        </div>
      )}
    </>
  );
}
