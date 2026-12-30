// src/pages/Experience.jsx
import React from 'react';
import { FaBriefcase, FaUsers, FaTheaterMasks } from 'react-icons/fa';
import '../styles/Experience.css';

const experienceData = [
  {
    icon: <FaBriefcase />,
    role: 'IoT System Developer Intern',
    org: 'BlueCurrent Solution Pvt. Ltd.',
    period: 'May 2026 – Jul 2026',
    type: 'Internship',
    points: [
      'Engineered an IoT platform to configure, monitor and control connected devices through live dashboards.',
      'Built the React Native mobile app for linking devices, switching motors remotely, and setting run timers and recurring schedules.',
      'Developed the Node.js and Express backend with REST APIs, JWT authentication and Firestore, plus live gas-level streaming.',
      'Wrote a background scheduler that starts and stops motors at set times and flags runs missed while a device was offline.',
      'Programmed ESP32 field devices in C++ to sync state over HTTPS, plus a 433 MHz LoRa remote with a local methane safety lockout.',
      'Implemented remote transformer monitoring for Tata Power Delhi, tracking dissolved gas, current and voltage.',
      'Integrated real-time alerts and dashboards so field engineers spot abnormal readings without manual checks.',
    ],
  },
  {
    icon: <FaBriefcase />,
    role: 'Embedded Systems Developer',
    org: 'Elecson',
    period: 'May 2025 – Apr 2026',
    type: 'Part-time',
    points: [
      'Designed a low-cost touch-based switching system for electric bicycles that skips the microcontroller entirely.',
      'Engineered an anti-theft alert system and an RF-based wireless locking system for e-bike security and access control.',
      'Built a two-way NRF24L01 radio link for theft alerts and live status over a 100 m range, with MPU6050 tamper detection.',
      'Took a custom e-bike controller PCB from schematic to fabrication files, then assembled and tested the finished boards.',
      'Developed a Flutter app that controls the e-bike\'s ESP32 over Bluetooth LE, with lock, power, battery and GPS speed.',
      'Prototyped the Elecson Android app in React, TypeScript and Capacitor, with lock control, battery and telemetry screens.',
    ],
  },
  {
    icon: <FaUsers />,
    role: 'President (prev. Electronics Lead)',
    org: 'CYBORG, NIT Rourkela',
    period: 'May 2024 – Present',
    type: 'Leadership',
    points: [
      'Lead a 120+ member robotics club across technical and non-technical teams.',
      'Mentored 20+ students as Electronics Lead and organized a robotics workshop attended by 400+ participants.',
    ],
  },
  {
    icon: <FaTheaterMasks />,
    role: 'Member (Acting)',
    org: 'RITVIC, NIT Rourkela',
    period: 'May 2024 – Present',
    type: 'Extracurricular',
    points: [
      'Performed street plays (nukkad natak) promoting mental health awareness on campus.',
      'Collaborated with the team to develop socially relevant theatrical acts for campus events.',
    ],
  },
];

const Experience = () => {
  return (
    <section id="experience" className="section">
      <h2 className="section-heading">Experience</h2>
      <div className="timeline">
        {experienceData.map((item) => (
          <div className="timeline-item" key={item.role}>
            <div className="timeline-marker">
              <span className="timeline-icon">{item.icon}</span>
            </div>
            <div className="timeline-card">
              <div className="timeline-card-header">
                <h3 className="timeline-role">{item.role}</h3>
                <span className="timeline-type">{item.type}</span>
              </div>
              <p className="timeline-org">{item.org}</p>
              <p className="timeline-period">{item.period}</p>
              <ul className="timeline-points">
                {item.points.map((point, i) => (
                  <li key={i}>{point}</li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default Experience;
