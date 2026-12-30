// src/pages/Skills.jsx
import React from 'react';
import { SiTypescript, SiJavascript, SiPython, SiCplusplus, SiReact, SiElectron, SiNodedotjs, SiExpress, SiFastapi, SiPostgresql, SiSqlite, SiPrisma, SiOpenai, SiLangchain, SiGit, SiGithub, SiArduino, SiRaspberrypi, SiVitest, SiEspressif, SiPlatformio, SiEasyeda, SiAutodesk } from 'react-icons/si';
import { FaRobot } from 'react-icons/fa';
import { MdSensors, MdCable } from 'react-icons/md';
import '../styles/Skills.css';

const skills = {
  'Embedded Systems': [
    { name: 'ESP32', icon: <SiEspressif /> },
    { name: 'Arduino', icon: <SiArduino /> },
    { name: 'PlatformIO', icon: <SiPlatformio /> },
    { name: 'Raspberry Pi', icon: <SiRaspberrypi /> },
    { name: 'I2C / SPI / UART', icon: <MdCable /> },
    { name: 'Sensors & IMU', icon: <MdSensors /> },
    { name: 'FreeRTOS', icon: null },
    { name: 'LoRa', icon: null },
    { name: 'PID Control', icon: null },
    { name: 'Robotics', icon: <FaRobot /> },
  ],
  'PCB Design': [
    { name: 'EasyEDA', icon: <SiEasyeda /> },
    { name: 'Fusion 360', icon: <SiAutodesk /> },
    { name: 'Schematic Capture', icon: null },
    { name: 'PCB Layout & Routing', icon: null },
    { name: 'Soldering & Prototyping', icon: null },
  ],
  Languages: [
    { name: 'C / C++', icon: <SiCplusplus /> },
    { name: 'TypeScript', icon: <SiTypescript /> },
    { name: 'JavaScript', icon: <SiJavascript /> },
    { name: 'Python', icon: <SiPython /> },
    { name: 'SQL', icon: null },
  ],
  'AI & ML': [
    { name: 'OpenAI API', icon: <SiOpenai /> },
    { name: 'LangChain', icon: <SiLangchain /> },
    { name: 'RAG', icon: null },
    { name: 'TensorFlow', icon: null },
    { name: 'Prompt Engineering', icon: null },
  ],
  'Backend & Data': [
    { name: 'Node.js', icon: <SiNodedotjs /> },
    { name: 'Express', icon: <SiExpress /> },
    { name: 'FastAPI', icon: <SiFastapi /> },
    { name: 'REST APIs', icon: null },
    { name: 'PostgreSQL', icon: <SiPostgresql /> },
    { name: 'SQLite', icon: <SiSqlite /> },
    { name: 'Prisma', icon: <SiPrisma /> },
  ],
  'Frontend & Desktop': [
    { name: 'React', icon: <SiReact /> },
    { name: 'Electron', icon: <SiElectron /> },
  ],
  'Tools & Testing': [
    { name: 'Git', icon: <SiGit /> },
    { name: 'GitHub', icon: <SiGithub /> },
    { name: 'VS Code', icon: null },
    { name: 'Vitest', icon: <SiVitest /> },
    { name: 'Pytest', icon: null },
  ],
};

const Skills = () => {
  return (
    <section id="skills" className="section">
      <h2 className="section-heading">Tech Stack</h2>
      <div className="skills-grid">
        {Object.keys(skills).map((category) => (
          <div className="skill-category" key={category}>
            <h3>{category}</h3>
            <ul>
              {skills[category].map((skill) => (
                <li key={skill.name}>
                  {skill.icon && <span className="skill-icon">{skill.icon}</span>}
                  <span>{skill.name}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
};

export default Skills;
