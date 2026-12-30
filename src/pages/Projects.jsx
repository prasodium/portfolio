// src/pages/Projects.jsx
import React, { Suspense, lazy } from 'react';
import { FaGithub, FaExternalLinkAlt, FaGoogleDrive, FaMicrochip } from 'react-icons/fa';
import { useInView } from 'react-intersection-observer';
import '../styles/Projects.css';

const PcbViewer = lazy(() => import('../components/PcbViewer'));

const projectsData = [
  {
    title: 'ESP32 F450 Flight Controller',
    model: `${import.meta.env.BASE_URL}pcb/esp32-f450-fc`,
    design: 'https://oshwlab.com/harprosad3369/project_dcrhtelb',
    description:
      'A 60 × 60 mm quadcopter flight controller I designed in EasyEDA to mount straight onto an F450 frame: ESP32 brain, four ESC outputs, a CRSF receiver port, 3S LiPo input with on-board 5 V / 3.3 V regulation, battery voltage and current sensing, USB flashing with BOOT/RST, and a buzzer. Now on Rev D. Rendered from its Gerbers: drag to spin it.',
    pipeline: 'CRSF receiver → ESP32 flight loop → 4× ESC signals → Motors (3S LiPo, V/I sensing)',
    techStack: ['EasyEDA', 'PCB Design', 'ESP32', 'Drones', 'Embedded Systems'],
    initials: 'FC',
    artClass: 'art-8',
  },
  {
    title: 'MicroMouse PCB',
    model: `${import.meta.env.BASE_URL}pcb/micromouse`,
    design: 'https://oshwlab.com/harprosad3369/micromouse_copy_copy',
    description:
      'A two-layer PCB I designed in EasyEDA for a micromouse maze-solving robot: ESP32 module, five IR wall-sensor inputs, a motor driver with connectors for two encoder motors, battery input with on-board power regulation, buzzer and buttons. Now on v2, shown with its full 3D model: components, motors and wheels on the board rendered from its Gerbers. Drag to spin it.',
    pipeline: 'Schematic → Placement → 2-layer routing → Gerbers → Fabrication',
    techStack: ['EasyEDA', 'PCB Design', 'ESP32', 'Embedded Systems'],
    initials: 'MM',
    artClass: 'art-8',
  },
  {
    title: '2mi, the Balancing Robot',
    repo: 'prasodium/balance-bot',
    url: 'https://prasodium.github.io/balance-bot-site/',
    image: `${import.meta.env.BASE_URL}projects/2mi.webp`,
    description:
      'An open-source two-wheeled robot designed around an ESP32-S3: 3D-printable body, wiring, firmware and a simulator that runs the same control code. A small neural network adds corrections on top of a PID controller. After a hard knock in simulation, 291 of 300 robots stayed balanced with it, against 174 with PID alone. Tested in simulation so far; the physical build is next.',
    pipeline: 'IMU + encoders → PID + CNN correction → Motor driver → Balance',
    techStack: ['C++', 'ESP32-S3', 'PID Control', 'CNN', 'Python', '3D Design'],
    initials: '2mi',
    artClass: 'art-8',
  },
  {
    title: 'nova-bot',
    repo: 'prasodium/nova-bot',
    description:
      'An ESP32 robot car with a cloud LLM brain: sees with a camera, navigates with encoder PID + IMU, obeys voice commands by name, and talks back.',
    pipeline: 'Camera → Vision LLM planner → FastAPI backend → Encoder PID + IMU → Voice',
    techStack: ['C++', 'ESP32', 'FastAPI', 'Vision LLM'],
    initials: 'NB',
    artClass: 'art-5',
  },
  {
    title: 'Edge Fire Detection',
    description:
      'Real-time edge AI fire and smoke detection for Raspberry Pi 5: lightweight YOLO models on CPU-only ONNX Runtime with temporal verification to cut false alarms.',
    pipeline: 'Camera → Lightweight YOLO → ONNX Runtime → Temporal verification → Alert',
    techStack: ['Python', 'YOLO', 'ONNX Runtime', 'Raspberry Pi'],
    initials: 'EF',
    artClass: 'art-6',
  },
  {
    title: 'Docs ChatBot',
    repo: 'prasodium/docs-chatbot',
    description:
      'A RAG chatbot that answers questions only from an organization\'s own documents. Every answer is checked against the passages it cites, unsupported answers are refused, and repeat questions are served from a saved-answer cache without another API call.',
    pipeline: 'Question → Answer cache → Chroma search → OpenAI API → Citation check → Streamed answer',
    techStack: ['Python', 'FastAPI', 'React', 'Chroma', 'OpenAI API'],
    initials: 'DC',
    artClass: 'art-4',
  },
  {
    title: 'PhotoShort',
    repo: 'prasodium/PhotoShort',
    description:
      'An offline desktop app that sorts thousands of mixed photos into trip and event folders by time, GPS and what they show. It finds duplicates, lets you review and undo every change, and never moves or edits the originals. Runs on macOS, Windows and Linux.',
    pipeline: 'Scan → Duplicates → Time + GPS + image embeddings → Named folders → Review → Export',
    techStack: ['Python', 'PyTorch', 'SigLIP', 'PySide6', 'GitHub Actions'],
    initials: 'PS',
    artClass: 'art-2',
  },
  {
    title: 'ResumeForge',
    repo: 'prasodium/ResumeForge',
    description:
      'A local-first desktop app that reads a job description and generates a tailored, ATS-friendly LaTeX resume: semantic retrieval, job-skill matching, automated LaTeX compilation with error repair.',
    pipeline: 'Job description → Skill matching → LaTeX draft → Auto-compile + error repair',
    techStack: ['Electron', 'React', 'TypeScript', 'OpenAI API', 'LaTeX'],
    initials: 'RF',
    artClass: 'art-3',
  },
  {
    title: 'MacGuard',
    repo: 'prasodium/MacGuard',
    url: 'https://prasodium.github.io/macguard-website/',
    description:
      'A native macOS anti-theft utility: while armed it watches the charger, and if unplugged it sounds an alarm, locks the screen, grabs the Mac\'s location and emails you instantly, then guides recovery with Find My.',
    pipeline: 'Armed → Charger unplugged → Alarm + screen lock → Location → Email alert → Find My recovery',
    techStack: ['Swift', 'SwiftUI', 'macOS', 'Brevo API'],
    initials: 'MG',
    artClass: 'art-7',
  },
];

const ModelArt = ({ project }) => {
  // Mount the WebGL viewer (and download three.js) only once the card is near the viewport.
  const { ref, inView } = useInView({ triggerOnce: true, rootMargin: '200px' });
  return (
    <div ref={ref} className={`project-art project-art-3d ${project.artClass}`}>
      {inView ? (
        <Suspense fallback={<span className="project-art-initials">{project.initials}</span>}>
          <PcbViewer src={project.model} label={`Rotating 3D model of the ${project.title}`} />
        </Suspense>
      ) : (
        <span className="project-art-initials">{project.initials}</span>
      )}
    </div>
  );
};

const ProjectArt = ({ project }) => {
  if (project.model) return <ModelArt project={project} />;
  if (!project.repo) {
    return (
      <div className={`project-art ${project.artClass}`} aria-hidden="true">
        <span className="project-art-initials">{project.initials}</span>
      </div>
    );
  }
  return (
    <a
      className={`project-art ${project.artClass}`}
      href={`https://github.com/${project.repo}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${project.title} on GitHub`}
    >
      {project.image ? (
        <img className="project-art-image" src={project.image} alt="" loading="lazy" />
      ) : (
        <span className="project-art-initials">{project.initials}</span>
      )}
      <span className="project-art-repo">{project.repo}</span>
    </a>
  );
};

const Projects = () => {
  return (
    <section id="projects" className="section">
      <h2 className="section-heading">Featured Projects</h2>
      <p className="section-subheading">
        Hardware and robotics first, then software.
      </p>
      <div className="projects-grid">
        {projectsData.map((project) => (
          <div className="project-card" key={project.title}>
            <ProjectArt project={project} />
            <div className="project-content">
              <h3 className="project-title">{project.title}</h3>
              <p className="project-description">{project.description}</p>
              <p className="project-pipeline">
                <span className="pipeline-label">$ how it works</span>
                <span className="pipeline-flow">{project.pipeline}</span>
              </p>
              <ul className="project-tech-stack">
                {project.techStack.map((tech) => (
                  <li key={tech}>{tech}</li>
                ))}
              </ul>
              <div className="project-links">
                {project.repo && (
                  <a
                    href={`https://github.com/${project.repo}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Source Code"
                  >
                    <FaGithub />
                  </a>
                )}
                {project.files && (
                  <a
                    href={project.files}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Design files"
                    title="Design files (Google Drive)"
                  >
                    <FaGoogleDrive />
                  </a>
                )}
                {project.design && (
                  <a
                    href={project.design}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Design files"
                    title="Design files (OSHWLab)"
                  >
                    <FaMicrochip />
                  </a>
                )}
                {project.url && (
                  <a
                    href={project.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Live Site"
                  >
                    <FaExternalLinkAlt />
                  </a>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="projects-more">
        <a
          href="https://github.com/prasodium?tab=repositories"
          target="_blank"
          rel="noopener noreferrer"
          className="projects-more-link"
        >
          See all 40+ repositories on GitHub →
        </a>
      </div>
    </section>
  );
};

export default Projects;
