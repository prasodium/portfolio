// src/components/Contact.jsx
import React, { useState } from 'react';
import { FaGithub, FaLinkedin, FaTwitter, FaPhoneAlt, FaWhatsapp, FaRegCopy, FaCheck } from 'react-icons/fa';
import '../styles/Contact.css';

// Kept in pieces so simple scrapers reading the page source don't pick the number up;
// it is only assembled when a visitor clicks "View phone number".
const PHONE_PARTS = ['+91', '73270', '47700'];

const Contact = () => {
  const [phone, setPhone] = useState(null);
  const [copied, setCopied] = useState(false);

  const revealPhone = () => setPhone(PHONE_PARTS.join(''));
  const pretty = phone ? `${PHONE_PARTS[0]} ${PHONE_PARTS[1]} ${PHONE_PARTS[2]}` : '';

  const copyPhone = async () => {
    try {
      await navigator.clipboard.writeText(phone);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable: the number is still visible to copy by hand */
    }
  };

  return (
    <section id="contact" className="section">
      <h2 className="section-heading">Let's Connect</h2>
      <div className="contact-content">
        <p>
          I'm currently open to new opportunities and collaborations. My inbox is always open, whether you have a question or just want to say hi, I'll try my best to get back to you!
        </p>
        <div className="contact-actions">
          <a href="mailto:harprosadmandal@gmail.com" className="contact-button">
            Say Hello
          </a>
          {!phone ? (
            <button type="button" className="contact-button" onClick={revealPhone}>
              <FaPhoneAlt aria-hidden="true" /> View phone number
            </button>
          ) : (
            <div className="phone-reveal" aria-live="polite">
              <a href={`tel:${phone}`} className="phone-number" aria-label={`Call ${pretty}`}>
                <FaPhoneAlt aria-hidden="true" /> {pretty}
              </a>
              <button
                type="button"
                className="phone-action"
                onClick={copyPhone}
                aria-label="Copy phone number"
                title="Copy"
              >
                {copied ? <FaCheck /> : <FaRegCopy />}
              </button>
              <a
                href={`https://wa.me/${phone.replace('+', '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="phone-action"
                aria-label="Message on WhatsApp"
                title="WhatsApp"
              >
                <FaWhatsapp />
              </a>
            </div>
          )}
        </div>
        <div className="social-links">
          <a href="https://github.com/prasodium" target="_blank" rel="noopener noreferrer" aria-label="GitHub">
            <FaGithub />
          </a>
          <a href="https://linkedin.com/in/harprosad" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
            <FaLinkedin />
          </a>
          <a href="https://x.com/prasodium" target="_blank" rel="noopener noreferrer" aria-label="Twitter / X">
            <FaTwitter />
          </a>
        </div>
      </div>
    </section>
  );
};

export default Contact;