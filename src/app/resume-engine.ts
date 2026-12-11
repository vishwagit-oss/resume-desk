export interface TextPart {
  text: string;
  url?: string;
}

export interface SkillGroup {
  label: string;
  items: string[];
}

export interface Project {
  title: string;
  url: string;
  body: TextPart[];
}

export interface Job {
  title: string;
  dates: string;
  org: string;
  location: string;
  bullets: TextPart[][];
}

export interface School {
  school: string;
  dates: string;
  degree: string;
  location: string;
}

export interface Resume {
  name: string;
  location: string;
  links: { label: string; url: string }[];
  objective: string;
  skills: SkillGroup[];
  projects: Project[];
  jobs: Job[];
  schools: School[];
  role: string;
  company: string;
  kind: string;
}

export const MASTER_RESUME_TEXT = `Vishwa Gohil
Concord, ON | Canada
LinkedIn | https://www.linkedin.com/in/vishwa-gohil
GitHub | https://github.com/vishwagit-oss

OBJECTIVE
Seeking TD's Associate Software Engineer role to design, develop, and deploy applications across Python, React, Angular, REST APIs, cloud services, and Generative AI. Built a live LLM assistant for banking-style operations and used Angular on the EVCare console at Volterra.

SKILLS
App development: Python, React, Angular, REST APIs, Next.js, TypeScript, JavaScript, PHP, SQL, FastAPI, Node.js, Git
Cloud and Generative AI: Azure, AWS (EC2, RDS, Cognito), Docker, Terraform, Ansible, Large Language Models, retrieval-augmented generation

PROJECTS
Canada United | https://canada-united.ca
Built from scratch and still in use by Canadians. Storefront for personalized shirts, each with a unique United Number. Laravel API and JavaScript frontend for the cart, checkout, and payment. Admin tracking covers orders, carts, returns, and sales. [GitHub](https://github.com/vishwagit-oss/laravel-ecommerce-app)

FinPilot | https://github.com/vishwagit-oss/FinPilot_LLM
Built from scratch. Generative-AI assistant for operations analysts, with a Next.js/React frontend, Node.js API routes, and a Python FastAPI service. LLM chat uses retrieval over accounts, transactions, and operating policies. Admin tracking covers alerts, account risk, and analyst decisions. [Live app](https://fin-pilot-llm.vercel.app/)

Azure infrastructure | https://github.com/vishwagit-oss/terraform-project
Built from scratch. Terraform modules for an Azure resource group, virtual network, Linux and Windows virtual machines, load balancer, data disks, and PostgreSQL. [Ansible](https://github.com/vishwagit-oss/Ansible)

EXPERIENCE
Level 1 Programmer | January 2026 - Present
iMatr Canada Inc. | Burlington, ON
- Build and support the production web platform in PHP, JavaScript, and SQL, and keep a change on the development environment until it matches the reported behavior
- Built the RMWW dashboard used to review municipal records, follow the current workflow, and track a citizen request from intake through status
- Set up ArcGIS Online (AGOL) as the working tool for that process; staff use it in daily work rather than a side file
- Check the figure on the screen against the stored record before release, and explain the data change in plain language to the people who rely on the report

Assistant Bookkeeper | Present
Food Basics | Ontario
- Promoted from Cashier to Front End Supervisor, then to Assistant Bookkeeper, while keeping daily store figures and produce invoices aligned
- Turn a department question about a product or an invoice into a specific breakdown the store can use the same day

Software Engineer Intern | July 2025 - September 2025
Araw General Trading LLC (SYS Oil and Petroleums) | Ajman, UAE
- Gathered requirements with the business team, wrote down the manual steps, and replaced them with a web application they could run themselves ([GitHub](https://github.com/vishwagit-oss/Araw-SYS))
- Adjusted the tool from follow-up questions in the same week, then carried it through testing and deployment as one shared process

Cloud Software Engineer | December 2024 - April 2025
Volterra Technologies Inc. | Remote
- Built the EVCare administration console with Angular, React, and Next.js: user accounts, fleet management, and live battery dashboards fed by REST APIs ([GitHub](https://github.com/vishwagit-oss/evcareadmin))
- Hosted the app on AWS EC2, stored operational data in RDS, and handled sign-in with Cognito
- Tested the screens against client requirements and fixed defects before handoff so the figure on screen matched the stored record

EDUCATION
Humber Polytechnic | 2024 - 2025
Graduate Certificate, Cloud Computing (AWS, Azure, Terraform, Ansible) | Toronto, ON
Humber College | 2023 - 2024
Graduate Certificate, Wireless Telecommunication | Toronto, ON
Sardar Patel University | 2019 - 2022
Bachelor of Science, Physics | Vallabh Vidyanagar, India
`;

const SECTION_NAMES = ['OBJECTIVE', 'SKILLS', 'PROJECTS', 'EXPERIENCE', 'EDUCATION'];

export function parseResume(source: string): Resume {
  const sections = splitSections(source);
  const headerLines = (sections['HEADER'] || '').split('\n').map((line) => line.trim()).filter(Boolean);
  const links: Resume['links'] = [];
  const location: string[] = [];
  for (const line of headerLines.slice(1)) {
    const link = line.match(/^(.*?)\s*\|\s*(https?:\/\/\S+)\s*$/);
    if (link) {
      links.push({ label: link[1].trim(), url: link[2].trim() });
    } else {
      location.push(line);
    }
  }

  return {
    name: headerLines[0] || '',
    location: location.join(' | '),
    links,
    objective: (sections['OBJECTIVE'] || '').replace(/\s+/g, ' ').trim(),
    skills: parseSkills(sections['SKILLS'] || ''),
    projects: parseProjects(sections['PROJECTS'] || ''),
    jobs: parseJobs(sections['EXPERIENCE'] || ''),
    schools: parseSchools(sections['EDUCATION'] || ''),
    role: '',
    company: '',
    kind: '',
  };
}

const BASE_SKILLS = [
  'Python', 'React', 'Angular', 'REST APIs', 'Next.js', 'TypeScript', 'JavaScript', 'PHP', 'SQL', 'FastAPI', 'Node.js', 'Git',
  'Azure', 'AWS (EC2, RDS, Cognito)', 'Docker', 'Terraform', 'Ansible', 'Large Language Models', 'retrieval-augmented generation',
];

export function resumeTextIsUsable(source: string): boolean {
  const parsed = parseResume(source);
  if (!parsed.name || /logo|qualifications|^\s*apply\s*$/i.test(parsed.name)) return false;
  if (!parsed.jobs.length && !parsed.projects.length && !parsed.schools.length) return false;
  if (parsed.location.length > 180) return false;
  return true;
}

export interface ChangeResult {
  resume: Resume;
  applied: string[];
  skipped: string[];
}

export function applyChangeNotes(resume: Resume, notes: string): ChangeResult {
  const next = JSON.parse(JSON.stringify(resume)) as Resume;
  const applied: string[] = [];
  const skipped: string[] = [];
  for (const line of notes.split('\n').map((item) => item.trim()).filter(Boolean)) {
    const company = line.match(/^(?:company|employer)\s*(?:is|:)\s*(.+)$/i);
    if (company) {
      next.company = company[1].trim();
      next.objective = replaceCompany(next.objective, next.company);
      applied.push(`Company set to ${next.company}.`);
      continue;
    }
    const objective = line.match(/^(?:objective|opening)\s*:\s*(.+)$/i);
    if (objective) {
      next.objective = objective[1].trim();
      applied.push('Used your objective line.');
      continue;
    }
    const remove = line.match(/^(?:remove|hide|drop|leave off|don'?t include|do not include)\s+(.+?)\.?$/i);
    if (remove) {
      if (removeMatching(next, remove[1].trim())) applied.push(`Removed ${remove[1].trim()}.`);
      else skipped.push(`Could not find “${remove[1].trim()}”.`);
      continue;
    }
    const lead = line.match(/^(?:lead with|put first|start with)\s+(.+?)\.?$/i);
    if (lead) {
      if (leadWith(next, lead[1].trim())) applied.push(`Moved “${lead[1].trim()}” first.`);
      else skipped.push(`Could not find “${lead[1].trim()}” to move first.`);
      continue;
    }
    const addBullet = line.match(/^add(?:\s+a)?\s+bullet(?:\s+(?:to|under))?\s+(.+?)\s*:\s*(.+)$/i);
    if (addBullet) {
      const job = next.jobs.find((item) => `${item.title} ${item.org}`.toLowerCase().includes(addBullet[1].trim().toLowerCase()));
      if (!job) skipped.push(`Could not find a job matching “${addBullet[1].trim()}”.`);
      else {
        job.bullets.unshift([{ text: addBullet[2].trim() }]);
        applied.push(`Added a bullet under ${job.org}.`);
      }
      continue;
    }
    if (/^shorter\b/i.test(line)) {
      const sentences = next.objective.split(/(?<=\.)\s+/).filter(Boolean);
      next.objective = sentences.slice(0, 2).join(' ');
      applied.push('Kept the objective to two sentences.');
      continue;
    }
    skipped.push(`Left unused: ${line}`);
  }
  return { resume: next, applied, skipped };
}

export function toolsNamedInJobButNotResume(resume: Resume, jobText: string): string[] {
  const blob = JSON.stringify(resume).toLowerCase();
  const gaps: { label: string; pattern: RegExp }[] = [
    { label: 'Power BI', pattern: /power\s?bi/i },
    { label: 'Databricks', pattern: /\bdatabricks\b/i },
    { label: 'Excel VBA', pattern: /\bvba\b/i },
    { label: 'SQL Server', pattern: /sql server/i },
    { label: 'R', pattern: /\bR\b/ },
  ];
  return gaps.filter((gap) => gap.pattern.test(jobText) && gap.label !== 'R' && !blob.includes(gap.label.toLowerCase()) || (gap.label === 'R' && gap.pattern.test(jobText))).map((gap) => gap.label);
}

export function tailorResume(resume: Resume, jobText: string): Resume {
  const job = jobText.trim();
  if (!job) {
    return { ...resume, role: '', company: '' };
  }
  const company = detectCompany(job);
  const role = detectRole(job);
  const read = readPosting(job, role);
  const skills = skillsForPosting(resume.skills, job, read);
  const projects = resume.projects.filter((project) => projectFitsPosting(project, read));
  const next: Resume = {
    ...resume,
    skills,
    company,
    role,
    kind: read.kind,
    projects: (projects.length ? projects : resume.projects).sort((a, b) => projectRank(a, read) - projectRank(b, read)),
    jobs: rankJobBullets(resume.jobs, read),
  };
  next.objective = buildObjective(resume, next, job, read);
  return next;
}

export function serializeResume(resume: Resume): string {
  const lines: string[] = [resume.name, resume.location];
  for (const link of resume.links) {
    lines.push(`${link.label} | ${link.url}`);
  }
  lines.push('', 'OBJECTIVE', resume.objective, '', 'SKILLS');
  for (const group of resume.skills) {
    lines.push(`${group.label}: ${group.items.join(', ')}`);
  }
  lines.push('', 'PROJECTS');
  resume.projects.forEach((project, index) => {
    if (index) lines.push('');
    lines.push(project.url ? `${project.title} | ${project.url}` : project.title);
    lines.push(serializeRich(project.body));
  });
  lines.push('', 'EXPERIENCE');
  resume.jobs.forEach((job, index) => {
    if (index) lines.push('');
    lines.push(`${job.title} | ${job.dates}`);
    lines.push(`${job.org} | ${job.location}`);
    for (const bullet of job.bullets) {
      lines.push(`- ${serializeRich(bullet)}`);
    }
  });
  lines.push('', 'EDUCATION');
  for (const school of resume.schools) {
    lines.push(`${school.school} | ${school.dates}`);
    lines.push(`${school.degree} | ${school.location}`);
  }
  return lines.join('\n').trim() + '\n';
}

export function parseRich(input: string): TextPart[] {
  const pattern = /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g;
  const parts: TextPart[] = [];
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(input))) {
    if (match.index > last) parts.push({ text: input.slice(last, match.index) });
    parts.push({ text: match[1], url: match[2] });
    last = match.index + match[0].length;
  }
  if (last < input.length) parts.push({ text: input.slice(last) });
  return parts.filter((part) => part.text.length > 0);
}

function serializeRich(parts: TextPart[]): string {
  return parts.map((part) => (part.url ? `[${part.text}](${part.url})` : part.text)).join('');
}

function splitSections(source: string): Record<string, string> {
  const buckets: Record<string, string[]> = { HEADER: [] };
  let current = 'HEADER';
  for (const line of source.replace(/\r\n/g, '\n').split('\n')) {
    const heading = line.trim().toUpperCase();
    if (SECTION_NAMES.includes(heading)) {
      current = heading;
      buckets[current] = [];
    } else {
      (buckets[current] ??= []).push(line);
    }
  }
  return Object.fromEntries(Object.entries(buckets).map(([key, value]) => [key, value.join('\n').trim()]));
}

function parseSkills(section: string): SkillGroup[] {
  return section.split('\n').map((line) => line.trim()).filter(Boolean).map((line) => {
    const splitAt = line.indexOf(':');
    if (splitAt === -1) return { label: 'Skills', items: splitSkills(line) };
    return { label: line.slice(0, splitAt).trim(), items: splitSkills(line.slice(splitAt + 1)) };
  });
}

function splitSkills(value: string): string[] {
  const items: string[] = [];
  let current = '';
  let depth = 0;
  for (const char of value) {
    if (char === '(') depth += 1;
    if (char === ')') depth = Math.max(0, depth - 1);
    if (char === ',' && depth === 0) {
      if (current.trim()) items.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  if (current.trim()) items.push(current.trim());
  return items;
}

function parseProjects(section: string): Project[] {
  return blocks(section).map((lines) => {
    const [first, ...rest] = lines;
    const pipe = first.lastIndexOf('|');
    const maybeUrl = pipe === -1 ? '' : first.slice(pipe + 1).trim();
    const url = /^https?:\/\//.test(maybeUrl) ? maybeUrl : '';
    const title = url ? first.slice(0, pipe).trim() : first;
    return { title, url, body: parseRich(rest.join(' ')) };
  });
}

function parseJobs(section: string): Job[] {
  return blocks(section).map((lines) => {
    const [titleLine, orgLine, ...bulletLines] = lines;
    const [title, dates] = splitPipe(titleLine || '');
    const [org, location] = splitPipe(orgLine || '');
    return {
      title,
      dates,
      org,
      location,
      bullets: bulletLines.filter((line) => /^[-•]/.test(line)).map((line) => parseRich(line.replace(/^[-•]\s*/, ''))),
    };
  });
}

function parseSchools(section: string): School[] {
  const lines = section.split('\n').map((line) => line.trim()).filter(Boolean);
  const schools: School[] = [];
  for (let index = 0; index < lines.length; index += 2) {
    const [school, dates] = splitPipe(lines[index]);
    const [degree, location] = splitPipe(lines[index + 1] || '');
    schools.push({ school, dates, degree, location });
  }
  return schools;
}

function blocks(section: string): string[][] {
  return section.split(/\n\s*\n/).map((block) => block.split('\n').map((line) => line.trim()).filter(Boolean)).filter((block) => block.length > 0);
}

function splitPipe(line: string): [string, string] {
  const index = line.indexOf('|');
  if (index === -1) return [line.trim(), ''];
  return [line.slice(0, index).trim(), line.slice(index + 1).trim()];
}

function detectCompany(job: string): string {
  const explicit = job.match(/^\s*company\s*:\s*(.+)$/im);
  if (explicit) return explicit[1].trim();
  const logo = job.match(/company logo for,?\s*([^\n.|]+)/i);
  if (logo) return logo[1].trim();
  if (/\bkids help phone\b/i.test(job)) return 'Kids Help Phone';
  if (/\btd bank\b/i.test(job) || /\btd's\b/i.test(job) || /\bat td\b/i.test(job)) return 'TD';
  const named = job.match(/\b([A-Z][A-Za-z]+(?: [A-Z][A-Za-z]+){0,4}) \([A-Z]{2,6}\) is\b/);
  return named ? named[1].trim() : '';
}

function detectRole(job: string): string {
  const positionTitle = job.match(/position title:\s*([^\n]+)/i);
  if (positionTitle && positionTitle[1].trim().length < 90) return positionTitle[1].trim();
  const block = job.match(/(?:^|\n)\s*(?:role|job title|position)\s*\n+\s*([^\n]+)/i);
  if (block && /engineer|developer|programmer|analyst/i.test(block[1]) && block[1].trim().length < 80) {
    return block[1].trim();
  }
  const explicit = job.match(/^\s*(?:role|job title|position)\s*:\s*(.+)$/im);
  if (explicit) return explicit[1].trim();
  const head = job.slice(0, 1500);
  const structured = head.match(/\b(?:(?:Senior|Junior|Associate|Staff|Lead|Principal)\s+)?(?:(?:Software|Cloud|Full[- ]Stack|Front[- ]End|Back[- ]End|Data|AI|Machine Learning|DevOps|Product)\s+)?(?:Engineer|Developer|Programmer|Analyst)\b/gi) || [];
  const titled = head.match(/\b(?:[A-Z][A-Za-z]+[ \t]+){1,4}(?:Engineer|Developer|Programmer|Analyst)\b/g) || [];
  const matches = [...structured, ...titled];
  if (!matches.length) return 'Software Engineer';
  return matches.sort((a, b) => b.length - a.length)[0].replace(/\s+/g, ' ');
}

function orderSkills(items: string[], job: string): string[] {
  const matched = items.filter((item) => skillHit(job, item));
  const rest = items.filter((item) => !skillHit(job, item));
  matched.sort((a, b) => skillIndex(job, a) - skillIndex(job, b));
  rest.sort((a, b) => baseSkillIndex(a) - baseSkillIndex(b));
  return [...matched, ...rest];
}

function baseSkillIndex(skill: string): number {
  const index = BASE_SKILLS.findIndex((item) => item.toLowerCase() === skill.toLowerCase());
  return index === -1 ? BASE_SKILLS.length : index;
}

type Focus = 'analyst' | 'fullstack' | 'cloud' | 'ai' | 'software';

interface PostingRead {
  focus: Focus;
  reporting: boolean;
  ai: boolean;
  cloud: boolean;
  kind: string;
}

function readPosting(job: string, role: string): PostingRead {
  const title = role.toLowerCase();
  const text = `${title}\n${job}`.toLowerCase();
  const reporting = /analyst|analytics|business intelligence|dashboard|\breports?\b/.test(text);
  const ai = wantsAiWork(text);
  const cloud = /\b(azure|aws|amazon web services|terraform|docker|ansible|kubernetes|cloud)\b/.test(text);
  let focus: Focus = 'software';
  if (/full[\s-]?stack|web developer/.test(title)) focus = 'fullstack';
  else if (/\banalyst\b/.test(title)) focus = 'analyst';
  else if (/\b(cloud|devops|infrastructure)\b/.test(title)) focus = 'cloud';
  else if (ai && /engineer|developer|specialist/.test(title)) focus = 'ai';
  else if (ai) focus = 'ai';
  else if (cloud && /\b(cloud|devops|terraform|azure)\b/.test(title)) focus = 'cloud';
  else if (reporting && !/engineer|developer|programmer/.test(title)) focus = 'analyst';
  const names: string[] = [];
  if (focus === 'fullstack') names.push('full stack');
  else if (focus === 'analyst') names.push('data analyst');
  else if (focus === 'cloud') names.push('cloud');
  else if (focus === 'ai') names.push('AI');
  else names.push('software');
  if (reporting && focus !== 'analyst') names.push('analytics');
  if (ai && focus !== 'ai') names.push('AI');
  if (cloud && focus !== 'cloud') names.push('cloud');
  return { focus, reporting, ai, cloud, kind: names.join(' and ') };
}

function skillsForPosting(groups: SkillGroup[], job: string, read: PostingRead): SkillGroup[] {
  const wantsCloud = read.cloud;
  const wantsAi = read.ai;
  const cloudTools = new Set(['azure', 'aws (ec2, rds, cognito)', 'docker', 'terraform', 'ansible']);
  const aiTools = new Set(['large language models', 'retrieval-augmented generation', 'generative ai']);
  const result: SkillGroup[] = [];
  for (const group of groups) {
    const cloudGroup = /cloud|generative|language model/i.test(group.label);
    const items = orderSkills(group.items.filter((item) => {
      const key = item.toLowerCase();
      if (aiTools.has(key)) return wantsAi;
      if (cloudTools.has(key)) return wantsCloud && (skillHit(job, item) || /\bcloud\b/i.test(job));
      return skillHit(job, item);
    }), job);
    if (!items.length) continue;
    const label = cloudGroup
      ? wantsCloud && wantsAi ? 'Cloud and Generative AI' : wantsAi ? 'Generative AI' : 'Cloud'
      : skillLabel(group.label, read.focus);
    result.push({ label, items });
  }
  const owned = new Set(groups.flatMap((group) => group.items.map((item) => item.toLowerCase())));
  const filled = result.map((group) => {
    if (/cloud|generative/i.test(group.label)) return group;
    return { ...group, items: fillSkills(group.items, owned, read.focus) };
  });
  if (filled.some((group) => !/cloud|generative/i.test(group.label))) return filled;
  const appItems = groups.find((group) => !/cloud|generative|language model/i.test(group.label))?.items ?? [];
  const items = fillSkills(appItems.filter((item) => skillHit(job, item)), owned, read.focus);
  return items.length ? [{ label: skillLabel('App development', read.focus), items }] : filled;
}

function fillSkills(matched: string[], owned: Set<string>, focus: Focus): string[] {
  const related: Record<Focus, string[]> = {
    fullstack: ['JavaScript', 'PHP', 'SQL', 'Python', 'TypeScript', 'REST APIs', 'Node.js', 'Git', 'Next.js', 'React', 'FastAPI'],
    software: ['Python', 'JavaScript', 'TypeScript', 'PHP', 'SQL', 'REST APIs', 'Node.js', 'Git', 'React', 'Angular', 'Next.js'],
    analyst: ['SQL', 'Python', 'JavaScript', 'PHP', 'Git', 'REST APIs', 'TypeScript'],
    ai: ['Python', 'React', 'Angular', 'REST APIs', 'TypeScript', 'Next.js', 'Node.js', 'FastAPI', 'JavaScript', 'SQL'],
    cloud: ['Python', 'SQL', 'JavaScript', 'REST APIs', 'Git', 'Node.js'],
  };
  const items = [...matched];
  const seen = new Set(items.map((item) => item.toLowerCase()));
  for (const skill of related[focus]) {
    if (items.length >= 8) break;
    if (!owned.has(skill.toLowerCase()) || seen.has(skill.toLowerCase())) continue;
    items.push(skill);
    seen.add(skill.toLowerCase());
  }
  return items;
}

function projectFitsPosting(project: Project, read: PostingRead): boolean {
  const title = project.title.toLowerCase();
  const body = partsText(project.body).toLowerCase();
  if (title.includes('azure') || title.includes('terraform') || body.includes('terraform')) return read.cloud;
  if (title.includes('finpilot') || body.includes('generative')) return read.ai;
  return true;
}

function skillLabel(label: string, focus: Focus): string {
  if (!/app development|data and reporting|web development/i.test(label)) return label;
  if (focus === 'analyst') return 'Data and reporting';
  if (focus === 'fullstack') return 'Web development';
  return 'App development';
}

function projectRank(project: Project, read: PostingRead): number {
  const title = project.title.toLowerCase();
  if (read.ai && title.includes('finpilot')) return 0;
  if (read.cloud && (title.includes('azure') || title.includes('terraform'))) return read.ai ? 1 : 0;
  if (title.includes('canada')) return 1;
  return 2;
}

function rankJobBullets(jobs: Job[], read: PostingRead): Job[] {
  return jobs.map((job) => ({
    ...job,
    bullets: [...job.bullets].sort((a, b) => bulletScore(b, read) - bulletScore(a, read)),
  }));
}

function bulletScore(parts: TextPart[], read: PostingRead): number {
  const text = partsText(parts).toLowerCase();
  let score = 0;
  const hit = (word: string, weight: number) => {
    if (text.includes(word)) score += weight;
  };
  if (read.focus === 'analyst' || read.reporting) {
    hit('dashboard', 5);
    hit('plain language', 4);
    hit('figure', 4);
    hit('invoice', 4);
    hit('sql', 3);
  }
  if (read.focus === 'fullstack' || read.focus === 'software' || read.focus === 'ai') {
    hit('php', 5);
    hit('javascript', 5);
    hit('sql', 4);
    hit('web application', 4);
    hit('rest', 3);
  }
  if (read.ai) {
    hit('angular', 4);
    hit('react', 4);
    hit('python', 4);
  }
  if (read.cloud) {
    hit('aws', 5);
    hit('azure', 5);
    hit('docker', 4);
    hit('rds', 4);
  }
  return score;
}

function buildObjective(original: Resume, tailored: Resume, job: string, read: PostingRead): string {
  const company = tailored.company;
  const role = tailored.role || 'Software Engineer';
  const across = objectiveSkills(tailored, job);
  const lead = company
    ? `Seeking ${possessive(company)} ${role} role`
    : `Seeking the ${role} role`;
  if (read.focus === 'analyst') return analystObjective(original, lead);
  const proof = read.ai ? proofSentence(original, job.toLowerCase()) : '';
  if (read.focus === 'fullstack') {
    const first = `${lead} to design and build web applications across ${across}.`;
    const second = read.reporting
      ? 'Built web reporting and a municipal dashboard, and checked that the figure on screen matches the stored record.'
      : '';
    return [first, second, proof].filter(Boolean).join(' ');
  }
  if (read.focus === 'cloud') return `${lead} to build cloud infrastructure and the applications that run on it across ${across}.`;
  const first = `${lead} to design, develop, and deploy applications across ${across}.`;
  return proof ? `${first} ${proof}` : first;
}

function analystObjective(resume: Resume, lead: string): string {
  const blob = JSON.stringify(resume).toLowerCase();
  const skills = ['SQL', 'Python'].filter((skill) => blob.includes(skill.toLowerCase()));
  const skillLine = skills.length ? ` Relevant skills include ${joinAnd(skills)}.` : '';
  const hasDashboard = blob.includes('dashboard');
  const hasFigures = blob.includes('invoice') || blob.includes('figures');
  if (hasDashboard && hasFigures) {
    return `${lead} to review records, reconcile figures, and explain the result in plain language. Built a municipal dashboard for records and requests, and kept daily store figures and invoices aligned.${skillLine}`;
  }
  if (hasDashboard) {
    return `${lead} to review records and explain the result in plain language. Built a municipal dashboard for records and requests.${skillLine}`;
  }
  if (hasFigures) {
    return `${lead} to reconcile figures and explain the numbers in plain language.${skillLine}`;
  }
  return `${lead}.${skillLine}`;
}

function objectiveSkills(resume: Resume, job: string): string {
  const jobLower = job.toLowerCase();
  const cloudTools = new Set(['azure', 'aws (ec2, rds, cognito)', 'docker', 'terraform', 'ansible']);
  const ownsCloud = resume.skills.some((group) => group.items.some((item) => cloudTools.has(item.toLowerCase())));
  const hits: { label: string; index: number }[] = [];
  for (const skill of resume.skills.flatMap((group) => group.items)) {
    if (!skillHit(job, skill)) continue;
    const key = skill.toLowerCase();
    if (cloudTools.has(key) && /\bcloud\b/.test(jobLower)) continue;
    const label = key.includes('large language') || key.includes('retrieval-augmented') ? 'Generative AI' : key.startsWith('aws') ? 'AWS' : skill;
    hits.push({ label, index: skillIndex(job, skill) });
  }
  if (ownsCloud && /\bcloud\b/.test(jobLower)) {
    hits.push({ label: 'cloud services', index: jobLower.indexOf('cloud') });
  }
  hits.sort((a, b) => a.index - b.index);
  const labels: string[] = [];
  for (const hit of hits) {
    if (!labels.includes(hit.label)) labels.push(hit.label);
    if (labels.length === 4) break;
  }
  if (!labels.length) {
    return resume.skills[0]?.items.slice(0, 4).join(', ') || 'the work described in the posting';
  }
  return joinAnd(labels);
}

function wantsAiWork(text: string): boolean {
  const withoutDenial = text
    .replace(/do not use artificial intelligence[\s\S]{0,120}/g, ' ')
    .replace(/don't use artificial intelligence[\s\S]{0,120}/g, ' ')
    .replace(/not use ai tools[\s\S]{0,80}/g, ' ');
  return /generative ai|\bllm\b|machine learning|artificial intelligence|\bai\b/.test(withoutDenial);
}

function proofSentence(resume: Resume, jobLower: string): string {
  const blob = JSON.stringify(resume).toLowerCase();
  const wantsAi = wantsAiWork(jobLower);
  const wantsAngular = jobLower.includes('angular');
  const hasLlm = blob.includes('finpilot') || blob.includes('llm assistant');
  const hasAngular = blob.includes('evcare') && blob.includes('angular');
  if (wantsAi && hasLlm && wantsAngular && hasAngular) {
    return 'Built a live LLM assistant for banking-style operations and used Angular on the EVCare console at Volterra.';
  }
  if (wantsAi && hasLlm) return 'Built a live LLM assistant for banking-style operations.';
  if (wantsAngular && hasAngular) return 'Used Angular on the EVCare console at Volterra.';
  return '';
}

function replaceCompany(objective: string, company: string): string {
  const owner = possessive(company);
  if (/^Seeking the /.test(objective)) return objective.replace(/^Seeking the /, `Seeking ${owner} `);
  if (/^Seeking .+?'s /.test(objective)) return objective.replace(/^Seeking .+?'s /, `Seeking ${owner} `);
  return objective;
}

function removeMatching(resume: Resume, target: string): boolean {
  const needle = target.toLowerCase();
  const jobs = resume.jobs.filter((job) => !job.org.toLowerCase().includes(needle) && !job.title.toLowerCase().includes(needle));
  const projects = resume.projects.filter((project) => !project.title.toLowerCase().includes(needle));
  const schools = resume.schools.filter((school) => !school.school.toLowerCase().includes(needle) && !school.degree.toLowerCase().includes(needle));
  if (jobs.length !== resume.jobs.length || projects.length !== resume.projects.length || schools.length !== resume.schools.length) {
    resume.jobs = jobs;
    resume.projects = projects;
    resume.schools = schools;
    return true;
  }
  let removed = false;
  for (const job of resume.jobs) {
    const kept = job.bullets.filter((bullet) => !partsText(bullet).toLowerCase().includes(needle));
    if (kept.length !== job.bullets.length) removed = true;
    job.bullets = kept;
  }
  const skillCount = resume.skills.reduce((count, group) => count + group.items.length, 0);
  resume.skills = resume.skills.map((group) => ({
    ...group,
    items: group.items.filter((item) => !item.toLowerCase().includes(needle)),
  })).filter((group) => group.items.length > 0);
  const nextSkillCount = resume.skills.reduce((count, group) => count + group.items.length, 0);
  return removed || nextSkillCount !== skillCount;
}

function leadWith(resume: Resume, phrase: string): boolean {
  const needle = phrase.toLowerCase();
  let moved = false;
  for (const job of resume.jobs) {
    const index = job.bullets.findIndex((bullet) => partsText(bullet).toLowerCase().includes(needle));
    if (index === 0) moved = true;
    if (index > 0) {
      const [bullet] = job.bullets.splice(index, 1);
      job.bullets.unshift(bullet);
      moved = true;
    }
  }
  const projectIndex = resume.projects.findIndex((project) => project.title.toLowerCase().includes(needle) || partsText(project.body).toLowerCase().includes(needle));
  if (projectIndex > 0) {
    const [project] = resume.projects.splice(projectIndex, 1);
    resume.projects.unshift(project);
    moved = true;
  }
  return moved;
}

function partsText(parts: TextPart[]): string {
  return parts.map((part) => part.text).join('');
}

function possessive(company: string): string {
  return /s$/i.test(company) ? `${company}'` : `${company}'s`;
}

function joinAnd(items: string[]): string {
  if (items.length < 2) return items[0] || '';
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(', ')}, and ${items[items.length - 1]}`;
}

function skillHit(job: string, skill: string): boolean {
  return skillIndex(job, skill) < Number.MAX_SAFE_INTEGER;
}

function skillIndex(job: string, skill: string): number {
  const haystack = job.toLowerCase();
  const indexes: number[] = [];
  for (const alias of aliases(skill)) {
    if (alias.includes(' ')) {
      const index = haystack.indexOf(alias);
      if (index >= 0) indexes.push(index);
      continue;
    }
    const match = new RegExp(`(?:^|[^a-z0-9])${escapeRegExp(alias)}(?:[^a-z0-9]|$)`, 'i').exec(haystack);
    if (match) indexes.push(match.index);
  }
  return indexes.length ? Math.min(...indexes) : Number.MAX_SAFE_INTEGER;
}

function aliases(skill: string): string[] {
  const key = skill.toLowerCase();
  const table: Record<string, string[]> = {
    'rest apis': ['rest api', 'restful'],
    'next.js': ['next.js', 'nextjs', 'next js'],
    'node.js': ['node.js', 'nodejs', 'node js'],
    'fastapi': ['fastapi', 'fast api'],
    'aws (ec2, rds, cognito)': ['aws', 'amazon web services'],
    'large language models': ['large language model', 'llm', 'generative ai'],
    'retrieval-augmented generation': ['retrieval-augmented', 'rag'],
    'generative ai': ['generative ai', 'gen ai'],
  };
  return table[key] || [key];
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
