// src/pages/About.jsx
import React from 'react';
import { FaUsers, FaMicrochip, FaCode, FaGithub } from 'react-icons/fa';
import '../styles/About.css'; // Import the CSS for styling

const facts = [
  { icon: <FaMicrochip />, label: 'Embedded + Robotics', detail: 'C/C++, ESP32, PCB design' },
  { icon: <FaCode />, label: 'Full-Stack + AI', detail: 'React, Node, Python' },
  { icon: <FaUsers />, label: 'CYBORG President', detail: '120+ member robotics club' },
  { icon: <FaGithub />, label: 'Open Source', detail: '40+ repos on GitHub' },
];

const About = () => {
  return (
    <section id="about" className="section">
      <h2 className="section-heading">About Me</h2>
      <div className="about-content">
        <p>
          I built my first circuit in Class 8: an infrared proximity sensor,
          soldered by hand. It failed four or five times before it worked, and I've
          been hooked on electronics ever since. Today I design PCBs, write embedded
          C++ for ESP32 and build robots.
        </p>
        <p>
          I'm also a Computer Science undergrad at NIT Rourkela, so I build the
          software around the hardware too: IoT dashboards, full-stack apps and AI
          features. My favorite projects are where the two meet, like using a small
          neural network to help a robot keep its balance.
        </p>
        <p>
          Beyond the code, I lead CYBORG, our 120+ member robotics club, where I
          mentor students and run hands-on workshops. I love seeing people laugh
          around me. Building things that delight is kind of the point.
        </p>
        <p className="about-current">
          Currently in my final year at NIT Rourkela and looking for a full-time
          embedded systems or robotics role from June 2027. Also open to software
          engineering roles, and to relocating to Europe.
        </p>

        <div className="about-facts">
          {facts.map((fact) => (
            <div className="about-fact" key={fact.label}>
              <span className="about-fact-icon">{fact.icon}</span>
              <span className="about-fact-label">{fact.label}</span>
              <span className="about-fact-detail">{fact.detail}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default About;
