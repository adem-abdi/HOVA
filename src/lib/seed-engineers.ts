import type { Engineer, EngineerProject } from "@/lib/domain";

const photo = "/images/engineer-placeholder.svg";
const houseProjectPhotos = [1,2,3,4,5,6,7,8,9,10,11,13,14,15,16,19,20,21,22,23,25,26].map((number) => `/images/properties/property-${String(number).padStart(2, "0")}.webp`);

function projectImage(engineerId: string, projectId: string, type: EngineerProject["type"]): string {
  const engineerNumber = Number(engineerId.match(/\d+/)?.[0] ?? 1);
  const projectNumber = Number(projectId.match(/-p(\d+)$/)?.[1] ?? 1);
  if (type === "commercial") return `/images/office/office-${String(((engineerNumber * 2 + projectNumber - 2) % 22) + 1).padStart(2, "0")}.webp`;
  return houseProjectPhotos[(engineerNumber * 2 + projectNumber - 2) % houseProjectPhotos.length]!;
}

function project(engineer_id: string, id: string, title: string, type: EngineerProject["type"], description: string, year: number, location: string): EngineerProject {
  return { id, engineer_id, title, type, description, year, location, images: [projectImage(engineer_id, id, type)] };
}

const initialEngineers: Engineer[] = [
  { id: "eng-001", name: "Ayaan Maxamed", photo, specialty: "structural", neighbourhood: "Jigjiga Yar", years_experience: 14, short_bio: "Structural engineer focused on safe, durable residential and commercial frames.", rating: 4.9, review_count: 38, verified: true, is_demo: true, projects: [project("eng-001", "eng-001-p1", "Jigjiga Yar Community Centre", "commercial", "Structural review and reinforcement design for a community facility.", 2023, "Jigjiga Yar"), project("eng-001", "eng-001-p2", "Shacabka Family Homes", "residential", "Structural calculations and site supervision for a family housing project.", 2022, "Shacabka"), project("eng-001", "eng-001-p3", "Ahmed Dhagah Clinic", "renovation", "Assessment and strengthening plan for a clinic renovation.", 2021, "Ahmed Dhagah")] },
  { id: "eng-002", name: "Cabdiraxmaan Cali", photo, specialty: "civil", neighbourhood: "Shacabka", years_experience: 18, short_bio: "Civil engineer experienced in site planning, roads, drainage, and construction delivery.", rating: 4.8, review_count: 51, verified: true, is_demo: true, projects: [project("eng-002", "eng-002-p1", "New Hargeisa Access Road", "infrastructure", "Road alignment, quantities, and construction supervision.", 2024, "New Hargeisa"), project("eng-002", "eng-002-p2", "Shacabka Drainage Upgrade", "infrastructure", "Stormwater drainage assessment and works coordination.", 2022, "Shacabka")] },
  { id: "eng-003", name: "Hodan Yuusuf", photo, specialty: "architectural", neighbourhood: "26 June", years_experience: 11, short_bio: "Architectural engineer creating practical, climate-aware homes and commercial spaces.", rating: 4.9, review_count: 29, verified: true, is_demo: true, projects: [project("eng-003", "eng-003-p1", "26 June Courtyard Homes", "residential", "Concept, planning drawings, and construction documentation for courtyard homes.", 2024, "26 June"), project("eng-003", "eng-003-p2", "Market Street Offices", "commercial", "Space planning and façade design for a small office block.", 2023, "26 June"), project("eng-003", "eng-003-p3", "Jigjiga Yar Villa Renovation", "renovation", "Interior layout and renovation coordination for a family villa.", 2021, "Jigjiga Yar")] },
  { id: "eng-004", name: "Ibrahim Nuur", photo, specialty: "electrical", neighbourhood: "Ahmed Dhagah", years_experience: 16, short_bio: "Electrical engineer specializing in reliable building systems and safe power distribution.", rating: 4.7, review_count: 44, verified: true, is_demo: true, projects: [project("eng-004", "eng-004-p1", "Ahmed Dhagah School Power", "commercial", "Electrical load design, distribution, and safety inspection.", 2023, "Ahmed Dhagah"), project("eng-004", "eng-004-p2", "Shacabka Solar Retrofit", "renovation", "Solar-ready electrical retrofit for a multi-unit residence.", 2022, "Shacabka")] },
  { id: "eng-005", name: "Nimco Xasan", photo, specialty: "water_plumbing", neighbourhood: "Ibrahim Koodbuur", years_experience: 13, short_bio: "Water and plumbing engineer focused on dependable supply, storage, and sanitation systems.", rating: 4.8, review_count: 33, verified: true, is_demo: true, projects: [project("eng-005", "eng-005-p1", "Koodbuur Water Storage", "water_plumbing", "Water storage sizing and distribution planning for a housing cluster.", 2024, "Ibrahim Koodbuur"), project("eng-005", "eng-005-p2", "New Hargeisa Sanitation Plan", "water_plumbing", "Plumbing and sanitation layouts for a new residential development.", 2022, "New Hargeisa"), project("eng-005", "eng-005-p3", "Shacabka Clinic Plumbing", "water_plumbing", "Medical plumbing upgrade and fixture coordination.", 2021, "Shacabka")] },
  { id: "eng-006", name: "Mahad Cabdi", photo, specialty: "civil", neighbourhood: "New Hargeisa", years_experience: 9, short_bio: "Civil engineer supporting residential construction, surveying, and site coordination.", rating: 4.6, review_count: 22, verified: true, is_demo: true, projects: [project("eng-006", "eng-006-p1", "New Hargeisa Housing Row", "residential", "Site grading, setting out, and construction coordination.", 2024, "New Hargeisa"), project("eng-006", "eng-006-p2", "26 June Parking Court", "infrastructure", "Paving and drainage plan for a shared parking court.", 2023, "26 June")] },
  { id: "eng-007", name: "Sahra Warsame", photo, specialty: "structural", neighbourhood: "New Hargeisa", years_experience: 10, short_bio: "Structural engineer providing inspections, detailing, and retrofit advice.", rating: 4.5, review_count: 19, verified: false, is_demo: true, projects: [project("eng-007", "eng-007-p1", "New Hargeisa Retail Shell", "commercial", "Structural detailing and construction-stage inspection for a retail shell.", 2023, "New Hargeisa"), project("eng-007", "eng-007-p2", "Shacabka Roof Retrofit", "renovation", "Roof strengthening and repair detailing.", 2021, "Shacabka")] },
  { id: "eng-008", name: "Yasir Ismaaciil", photo, specialty: "electrical", neighbourhood: "Jigjiga Yar", years_experience: 8, short_bio: "Electrical engineer delivering lighting, backup power, and wiring solutions.", rating: 4.4, review_count: 17, verified: true, is_demo: true, projects: [project("eng-008", "eng-008-p1", "Jigjiga Yar Retail Lighting", "commercial", "Lighting design and installation supervision for retail units.", 2024, "Jigjiga Yar"), project("eng-008", "eng-008-p2", "Ahmed Dhagah Backup Power", "renovation", "Backup generator and changeover system design.", 2022, "Ahmed Dhagah")] },
  { id: "eng-009", name: "Fartuun Cabdi", photo, specialty: "architectural", neighbourhood: "Shacabka", years_experience: 7, short_bio: "Architectural designer helping families plan efficient, welcoming spaces.", rating: 4.3, review_count: 14, verified: true, is_demo: true, projects: [project("eng-009", "eng-009-p1", "Shacabka Family Extension", "renovation", "Space planning and drawings for a family home extension.", 2023, "Shacabka"), project("eng-009", "eng-009-p2", "Jigjiga Yar Apartment Layout", "residential", "Apartment planning and daylight improvements.", 2022, "Jigjiga Yar")] },
  { id: "eng-010", name: "Maxamed Barre", photo, specialty: "water_plumbing", neighbourhood: "26 June", years_experience: 6, short_bio: "Water and plumbing engineer supporting building services and maintenance planning.", rating: 4.2, review_count: 12, verified: false, is_demo: true, projects: [project("eng-010", "eng-010-p1", "26 June Office Plumbing", "commercial", "Plumbing layout and maintenance schedule for offices.", 2024, "26 June"), project("eng-010", "eng-010-p2", "Ahmed Dhagah Rainwater Pilot", "water_plumbing", "Rainwater collection feasibility and storage plan.", 2023, "Ahmed Dhagah")] },
];

const additionalEngineerData: Array<[string, string, Engineer["specialty"], string, number, string, number, number, boolean]> = [
  ["eng-011", "Abdiqani Xasan", "civil", "Jigjiga Yar", 12, "Civil engineer supporting site planning, quantities, and practical residential delivery.", 4.5, 18, true],
  ["eng-012", "Maryan Axmed", "structural", "26 June", 15, "Structural engineer focused on inspections, detailing, and resilient building frames.", 4.6, 24, true],
  ["eng-013", "Khaalid Maxamed", "architectural", "Ahmed Dhagah", 9, "Architectural engineer designing efficient homes and small business spaces.", 4.4, 16, true],
  ["eng-014", "Deeqa Nuur", "electrical", "New Hargeisa", 10, "Electrical engineer delivering safe wiring, lighting, and backup-power systems.", 4.5, 21, true],
  ["eng-015", "Siciid Cabdi", "water_plumbing", "Shacabka", 14, "Water and plumbing engineer planning storage, sanitation, and dependable building services.", 4.7, 27, true],
  ["eng-016", "Ruqiya Warsame", "civil", "Ibrahim Koodbuur", 8, "Civil engineer specializing in surveys, drainage, and construction coordination.", 4.3, 13, false],
  ["eng-017", "Yoonis Cali", "structural", "Jigjiga Yar", 20, "Senior structural engineer providing safe design reviews and retrofit advice.", 4.7, 31, true],
  ["eng-018", "Asha Ismaaciil", "architectural", "New Hargeisa", 13, "Architectural engineer creating climate-aware layouts for homes and offices.", 4.6, 20, true],
  ["eng-019", "Najax Yuusuf", "electrical", "26 June", 7, "Electrical engineer focused on efficient lighting and reliable distribution systems.", 4.2, 11, false],
  ["eng-020", "Mustafe Barre", "water_plumbing", "Ahmed Dhagah", 11, "Water systems engineer supporting plumbing maintenance and storage upgrades.", 4.4, 19, true],
  ["eng-021", "Hibo Maxamed", "civil", "Shacabka", 16, "Civil engineer experienced in roads, grading, drainage, and site supervision.", 4.8, 36, true],
  ["eng-022", "Ismaaciil Cabdi", "structural", "Ibrahim Koodbuur", 6, "Structural engineer supporting residential detailing and construction inspections.", 4.1, 9, false],
  ["eng-023", "Samira Xasan", "architectural", "Jigjiga Yar", 18, "Architectural engineer leading practical residential and commercial design projects.", 4.8, 34, true],
  ["eng-024", "Cumar Nuur", "electrical", "Shacabka", 12, "Electrical engineer specializing in safe commercial power and solar-ready systems.", 4.6, 26, true],
  ["eng-025", "Fadumo Cali", "water_plumbing", "New Hargeisa", 9, "Water and plumbing engineer planning clean-water distribution and sanitation systems.", 4.3, 15, true],
  ["eng-026", "Aadan Warsame", "civil", "26 June", 5, "Civil engineer supporting small developments, setting out, and site records.", 4.0, 8, false],
  ["eng-027", "Khadra Nuur", "structural", "Ahmed Dhagah", 17, "Structural engineer focused on building assessments and strengthening plans.", 4.5, 23, true],
  ["eng-028", "Bashiir Yuusuf", "architectural", "Shacabka", 10, "Architectural engineer helping families plan welcoming, functional spaces.", 4.2, 12, true],
  ["eng-029", "Leyla Cabdi", "electrical", "Ibrahim Koodbuur", 14, "Electrical engineer delivering inspections, lighting layouts, and power upgrades.", 4.7, 29, true],
  ["eng-030", "Hamza Maxamed", "water_plumbing", "26 June", 7, "Water and plumbing engineer supporting efficient building services and repairs.", 4.1, 10, false],
];

const additionalEngineers: Engineer[] = additionalEngineerData.map(([id, name, specialty, neighbourhood, years_experience, short_bio, rating, review_count, verified]) => ({
  id, name, photo, specialty, neighbourhood, years_experience, short_bio, rating, review_count, verified, is_demo: true,
  projects: [
    project(id, `${id}-p1`, `${neighbourhood} ${specialty.replace("_", " ")} Project`, specialty === "water_plumbing" ? "water_plumbing" : "residential", `Demo ${specialty.replace("_", " ")} engineering delivery and site coordination.`, 2024, neighbourhood),
    project(id, `${id}-p2`, `${name.split(" ")[0]} Commercial Works`, "commercial", "Demo design review, documentation, and construction support.", 2022, neighbourhood),
  ],
}));

const portraitByEngineer: Record<string, string> = {
  "eng-001": "/images/engineers/engineer-02.webp",
  "eng-002": "/images/engineers/engineer-01.webp",
  "eng-003": "/images/engineers/engineer-07.webp",
  "eng-004": "/images/engineers/engineer-03.webp",
  "eng-005": "/images/engineers/engineer-09.webp",
  "eng-006": "/images/engineers/engineer-04.webp",
  "eng-007": "/images/engineers/engineer-11.webp",
  "eng-008": "/images/engineers/engineer-05.webp",
  "eng-009": "/images/engineers/engineer-12.webp",
  "eng-010": "/images/engineers/engineer-06.webp",
  "eng-011": "/images/engineers/engineer-08.webp",
  "eng-012": "/images/engineers/engineer-19.webp",
  "eng-013": "/images/engineers/engineer-10.webp",
  "eng-015": "/images/engineers/engineer-13.webp",
  "eng-017": "/images/engineers/engineer-14.webp",
  "eng-020": "/images/engineers/engineer-15.webp",
  "eng-022": "/images/engineers/engineer-16.webp",
  "eng-024": "/images/engineers/engineer-17.webp",
  "eng-026": "/images/engineers/engineer-18.webp",
};

export const seedEngineers: Engineer[] = [...initialEngineers, ...additionalEngineers].map((engineer) => ({
  ...engineer,
  photo: portraitByEngineer[engineer.id] ?? photo,
}));
