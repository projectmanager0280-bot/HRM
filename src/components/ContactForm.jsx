import { useEffect, useState } from 'react';
import inquiryTopics from '../inquiry-topics.json';

export default function ContactForm() {
  const [topic, setTopic] = useState('');
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState(null);
  useEffect(() => {
    setReady(true);
    const q = new URLSearchParams(window.location.search);
    const choice = q.get('service') || q.get('topic');
    if (inquiryTopics.some(t => t.id === choice)) setTopic(choice);
  }, []);
  function download(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const label = inquiryTopics.find(t => t.id === fields.get('service'))?.label || 'General inquiry';
    const contents = [
      'ZULU TECHNOLOGIES | PROJECT BRIEF',
      'Local copy. Nothing was submitted to Zulu Technologies.',
      '',
      'Name: ' + fields.get('name'),
      'Business email: ' + fields.get('email'),
      'Company: ' + fields.get('company'),
      'Phone: ' + fields.get('phone'),
      'Topic: ' + label,
      '',
      'Project details:',
      fields.get('message'),
    ].join('\n');
    const url = URL.createObjectURL(new Blob([contents], {type:'text/plain;charset=utf-8'}));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'zulu-project-brief.txt';
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 3000);
    setMessage('Your brief was prepared for download. Nothing was sent to Zulu.');
  }
  return <section className="section" id="project-brief">
    <div className="wrap details-layout">
      <form className="card form" onSubmit={download}>
        <h2>Tell us about your project</h2>
        <p className="form-note">This form creates a file on your device. It does not send an inquiry. Please don’t enter passwords or sensitive records. <a href="/privacy-policy/">Privacy policy</a></p>
        <div className="fields">
          <label>Full name<input name="name" autoComplete="name" required maxLength={120} /></label>
          <label>Business email<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
          <label>Company<input name="company" autoComplete="organization" required maxLength={160} /></label>
          <label>Phone (optional)<input name="phone" type="tel" autoComplete="tel" maxLength={32} /></label>
          <label className="wide">What do you need help with?
            <select name="service" value={topic} onChange={e=>setTopic(e.target.value)}>
              <option value="">General inquiry</option>
              {inquiryTopics.map(t=><option key={t.id} value={t.id}>{t.label}</option>)}
            </select>
          </label>
          <label className="wide">Tell us about it<textarea name="message" rows={5} minLength={10} maxLength={3000} required placeholder="What would you like to build or improve?" /></label>
        </div>
        <button className="button primary" disabled={!ready} type="submit">Download project brief</button>
        <p className="form-result" role="status" hidden={!message}>{message}</p>
      </form>
      <aside className="card side"><p className="eyebrow"><i />A GOOD START</p><h2>Bring the problem, not a finished plan.</h2><p>Tell us what you want to change, who it’s for, and your timeline.</p><h3>Not sure where to begin?</h3><a className="pill-link" href="/services/">Explore our services</a></aside>
    </div>
  </section>;
}
