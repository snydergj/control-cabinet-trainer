// "Report an issue" button + form (style guide section 10). Hidden until config.js says FEEDBACK.enabled and an endpoint exists.
// The form POSTs JSON to the shared endpoint (a Cloudflare Worker that files the issue). No token is ever stored here.
import React, { useRef, useState } from 'react';
import { COURSE, FEEDBACK } from '../config.js';

const devFlag = () => { try { return localStorage.getItem('cct.feedback.preview') === '1'; } catch { return false; } };
export const feedbackVisible = () => FEEDBACK.enabled || devFlag(); // the preview flag only lets a developer see the form; it still sends nothing without an endpoint

export default function Feedback({ lesson, slideNumber, slideId, step }) {
  const [open, setOpen] = useState(false);
  const [comment, setComment] = useState(''); const [name, setName] = useState('');
  const [shot, setShot] = useState(null); const [status, setStatus] = useState(null); const [err, setErr] = useState('');
  const fileRef = useRef(null);
  if (!feedbackVisible()) return null;
  const meta = () => ({ course: COURSE.id, lessonId: lesson ? lesson.id : null, slide: slideNumber || null, slideId: slideId || null, step: step || null, url: window.location.href, browser: navigator.userAgent });
  const onFile = (e) => {
    const f = e.target.files && e.target.files[0]; setErr('');
    if (!f) { setShot(null); return; }
    if (!/^image\//.test(f.type)) { setErr('Please choose an image file.'); e.target.value = ''; return; }
    if (f.size > FEEDBACK.maxScreenshotBytes) { setErr('That image is over 2 MB. Please choose a smaller one.'); e.target.value = ''; return; }
    const r = new FileReader(); r.onload = () => setShot({ name: f.name, dataUrl: r.result }); r.readAsDataURL(f);
  };
  const submit = async (e) => {
    e.preventDefault(); setErr('');
    if (!comment.trim()) { setErr('Please write a short comment.'); return; }
    if (!FEEDBACK.endpoint) { setStatus('offline'); return; }
    setStatus('sending');
    try {
      const res = await fetch(FEEDBACK.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...meta(), comment: comment.trim(), tester: name.trim() || null, screenshot: shot ? shot.dataUrl : null }) });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      setStatus('sent'); setComment(''); setShot(null); if (fileRef.current) fileRef.current.value = '';
    } catch { setStatus('error'); }
  };
  const m = meta();
  return (
    <>
      <button type="button" className="btn sm feedback-btn" id="reportIssue" onClick={() => { setOpen(true); setStatus(null); }}>Report an issue</button>
      {open && (
        <div className="fb-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
          <form className="fb-dialog" id="feedbackForm" role="dialog" aria-modal="true" aria-labelledby="fbTitle" onSubmit={submit} onKeyDown={(e) => { if (e.key === 'Escape') setOpen(false); }}>
            <h3 id="fbTitle">Report an issue</h3>
            {status === 'sent' ? (
              <p role="status" className="fb-ok">Thank you. Your report was sent.</p>
            ) : (
              <>
                <label className="fb-field"><span>What went wrong? <b className="req">(required)</b></span><textarea id="fbComment" rows="4" value={comment} onChange={(e) => setComment(e.target.value)} required autoFocus /></label>
                <label className="fb-field"><span>Screenshot (optional, image under 2 MB)</span><input id="fbShot" ref={fileRef} type="file" accept="image/*" onChange={onFile} /></label>
                <label className="fb-field"><span>Your name (optional)</span><input id="fbName" type="text" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" /></label>
                <p className="small muted fb-meta">Sent with your report: course {m.course}, lesson {m.lessonId || 'none'}, slide {m.slide || 'none'}, this page&apos;s address and your browser.</p>
                {err && <p className="calc-invalid" role="alert">{err}</p>}
                {status === 'offline' && <p className="small" role="status">Reporting is not connected yet, so nothing was sent. Please tell your instructor instead.</p>}
                {status === 'error' && <p className="calc-invalid" role="alert">That did not send. Please try again in a moment.</p>}
              </>
            )}
            <div className="fb-actions">{status !== 'sent' && <button type="submit" className="btn primary" disabled={status === 'sending'}>{status === 'sending' ? 'Sending…' : 'Send report'}</button>}<button type="button" className="btn" id="fbClose" onClick={() => setOpen(false)}>{status === 'sent' ? 'Close' : 'Cancel'}</button></div>
          </form>
        </div>
      )}
    </>
  );
}
