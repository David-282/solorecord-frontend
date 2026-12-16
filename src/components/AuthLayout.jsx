import { common } from '../strings';

// Indigo split layout used by sign-in and the other public screens.
// steps: optional list of step titles; activeStep is the index to highlight.
export default function AuthLayout({ headline, lead, steps, activeStep = 0, footer, children }) {
  return (
    <div className="auth">
      <a className="skip-link" href="#main">{common.skipToContent}</a>
      <section className="auth__panel">
        <div className="auth__brand">
          <svg viewBox="0 0 28 28" width="30" height="30" aria-hidden="true">
            <circle cx="14" cy="14" r="12" fill="none" stroke="#fff" strokeWidth="2" />
            <path d="M14 8v12M8 14h12" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
          SoloRecord
        </div>
        <h2 className="auth__headline">{headline}</h2>
        <p className="auth__lead">{lead}</p>
        {steps && (
          <ol className="steps">
            {steps.map((title, i) => (
              <li
                key={title}
                className={i === activeStep ? 'steps__item steps__item--active' : 'steps__item'}
                aria-current={i === activeStep ? 'step' : undefined}
              >
                <span className="steps__num">{i + 1}</span>
                {title}
              </li>
            ))}
          </ol>
        )}
        {footer && <div className="auth__foot">{footer}</div>}
      </section>
      <main className="auth__main" id="main" tabIndex={-1}>
        <div className="auth__card">{children}</div>
      </main>
    </div>
  );
}
