import type { ResearchInput } from '../schemas/research.ts';

export const research = [
  {
    id: 'rcmed',
    title: 'Road Condition Monitoring and Evaluation Dashboard (RCMED)',
    // From the experience entry for the same project.
    role: 'Technical Assistant II',
    status: 'completed',
    // Chad, 2026-12-13: reuse the project summary.
    description: 'Dashboard mapping AI-detected road damage across the national road network.',
    // D6: public through its co-authored IEEE publications.
    listable: { status: 'cleared', clearedBy: 'Chad Maddela', clearedOn: '2026-12-12' },
    projectRef: 'rcmed',
    // From Chad's EDAS author pages (screenshots supplied 2026-12-13), author
    // order as EDAS lists it. He appears as "Charles Darwin Maddela". DOIs are
    // optional and get added once IEEE Xplore indexes each paper.
    publications: [
      {
        title:
          'AI-Based Road Pavement Damage Detection and Severity Classification Using Edge Computing',
        venue: '2026 IEEE 18th International Conference on Computational Intelligence and Communication Networks (CICN)',
        year: '2026',
        status: 'published',
        authors: [
          'Ryan Reyes',
          'Julius Nikolai D. Bernardo',
          'Victor Sebastian De Guzman Bondoc',
          'Joseph Den T. Amores',
          'Charles Darwin Maddela',
          'Mark P. Melegrito',
          'Lean Karlo S. Tolentino',
          'Jessica S. Velasco',
          'Maria Kristinna V. Alina',
          'Bonifacio D. Salces Jr',
          'Reynaldo P. Ramos',
          'Immanuel Jose C. Valencia',
          'Ira Valenzuela Estropia',
        ],
      },
      {
        title:
          'Road Damage Detection Using Instance Segmentation: A Comparative Study of YOLOv8m-Seg and RF-DETR in Philippine Road Conditions',
        venue: '2026 IEEE 18th International Conference on Computational Intelligence and Communication Networks (CICN)',
        year: '2026',
        status: 'published',
        authors: [
          'Joseph Den T. Amores',
          'Julius Nikolai D. Bernardo',
          'Victor Sebastian De Guzman Bondoc',
          'Charles Darwin Maddela',
          'Mark P. Melegrito',
          'Lean Karlo S. Tolentino',
          'Jessica S. Velasco',
          'Maria Kristinna V. Alina',
          'Bonifacio D. Salces Jr',
          'Reynaldo P. Ramos',
          'Ryan Reyes',
          'Immanuel Jose C. Valencia',
          'Ira Valenzuela Estropia',
        ],
      },
      {
        title:
          'Design and Implementation of RCMED: A Web-Based, AI-Assisted Road Condition Monitoring and Evaluation Dashboard',
        venue: '2026 IEEE International Conference on Artificial Intelligence in Engineering and Technology (IICAIET)',
        year: '2026',
        status: 'accepted',
        authors: [
          'Ryan Reyes',
          'Charles Darwin Maddela',
          'Julius Nikolai D. Bernardo',
          'Victor Sebastian De Guzman Bondoc',
          'Joseph Den T. Amores',
          'Mark P. Melegrito',
          'Lean Karlo S. Tolentino',
          'Jessica S. Velasco',
          'Maria Kristinna V. Alina',
          'Bonifacio D. Salces Jr',
          'Reynaldo P. Ramos',
          'Immanuel Jose C. Valencia',
          'Ira Valenzuela Estropia',
        ],
      },
      {
        title:
          'A Web-Based Road Damage Detection System Using Deep Learning and Streamlit',
        venue: 'TENCON 2026',
        year: '2026',
        status: 'accepted',
        authors: [
          'Ryan Reyes',
          'Christopher Cunanan',
          'Immanuel Jose C. Valencia',
          'Ira Valenzuela Estropia',
          'Julius Nikolai D. Bernardo',
          'Victor Sebastian De Guzman Bondoc',
          'Joseph Den T. Amores',
          'Charles Darwin Maddela',
          'Maria Kristinna V. Alina',
          'Mark P. Melegrito',
          'Jessica S. Velasco',
          'Lean Karlo S. Tolentino',
          'Bonifacio D. Salces Jr',
          'Reynaldo P. Ramos',
        ],
      },
      {
        title:
          'Road Damage Severity Classification Using Discriminative Features and Machine Learning',
        venue: '2026 IEEE International Conference on Artificial Intelligence in Engineering and Technology (IICAIET)',
        year: '2026',
        status: 'accepted',
        authors: [
          'Ryan Reyes',
          'Joseph Den T. Amores',
          'Julius Nikolai D. Bernardo',
          'Victor Sebastian De Guzman Bondoc',
          'Charles Darwin Maddela',
          'Mark P. Melegrito',
          'Lean Karlo S. Tolentino',
          'Jessica S. Velasco',
          'Maria Kristinna V. Alina',
          'Bonifacio D. Salces Jr',
          'Reynaldo P. Ramos',
          'Immanuel Jose C. Valencia',
          'Ira Valenzuela Estropia',
        ],
      },
      {
        title:
          'E-Survway: Portable Quantitative Road Damage Severity Assessment Device Using Depth Imaging and Edge Computing with CNN-Based Classification',
        venue: '2026 IEEE International Conference on Artificial Intelligence in Engineering and Technology (IICAIET)',
        year: '2026',
        status: 'accepted',
        authors: [
          'John Uriel Budayao',
          'Carl Daniel Hermosura',
          'Julia Ysabel Mosquito',
          'Russ Halley Equipado',
          'Julius Nikolai D. Bernardo',
          'Victor Sebastian De Guzman Bondoc',
          'Joseph Den T. Amores',
          'Charles Darwin Maddela',
          'Maria Kristinna V. Alina',
          'Immanuel Jose C. Valencia',
          'Ira Valenzuela Estropia',
          'Mark P. Melegrito',
          'Jessica S. Velasco',
          'Lean Karlo S. Tolentino',
          'Bonifacio D. Salces Jr',
          'Reynaldo P. Ramos',
          'Ryan Reyes',
        ],
      },
    ],
  },
  {
    id: 'project-rose',
    // Name and description from the MS project study (Chapters I–III, PI Engr.
    // Victor Sebastian D. Bondoc, TUP Manila) and the ROSE-X CHED RPAG
    // proposal built on it. Neither is funded or complete, so "proposal".
    title: 'Project ROSE: Roadway Observation, Sensing, and Evaluation',
    role: 'RA4, Research Governance, Ethics & Risk Management, on the RPAG proposal application',
    status: 'proposal',
    // Approved by Chad, 2026-12-13.
    description:
      'Vehicle-mounted road assessment system that combines camera, inertial and GNSS data to detect and characterise pavement damage; the ROSE-X grant proposal extends it to calibration across vehicle types.',
    listable: { status: 'cleared', clearedBy: 'Chad Maddela', clearedOn: '2026-12-13' },
    publications: [],
  },
] satisfies ResearchInput[];
