import { AfterViewInit, Component, ElementRef, ViewChild } from '@angular/core';
import { MASTER_RESUME_TEXT, Resume, applyChangeNotes, parseResume, resumeTextIsUsable, tailorResume, toolsNamedInJobButNotResume } from './resume-engine';

const STORAGE_KEY = 'resume-builder-v2';

@Component({
  selector: 'app-root',
  imports: [],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent implements AfterViewInit {
  @ViewChild('sheet') sheet?: ElementRef<HTMLElement>;

  jobText = '';
  resumeText = MASTER_RESUME_TEXT;
  changesText = '';
  matchJob = true;
  resume: Resume = parseResume(MASTER_RESUME_TEXT);
  notice = 'Paste a job posting. Your checked history stays in the box below. Add any changes you want for this application, then create the resume.';
  overflow = false;

  ngAfterViewInit(): void {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const data = JSON.parse(saved) as { jobText?: string; factsText?: string; changesText?: string };
        if (data.factsText && resumeTextIsUsable(data.factsText)) this.resumeText = data.factsText;
        if (data.jobText) this.jobText = data.jobText;
        if (data.changesText) this.changesText = data.changesText;
        this.resume = parseResume(this.resumeText);
      } catch {
        localStorage.removeItem(STORAGE_KEY);
      }
    }
    setTimeout(() => this.measure());
  }

  create(): void {
    let restored = false;
    if (!resumeTextIsUsable(this.resumeText)) {
      if (!this.jobText.trim()) this.jobText = this.resumeText;
      this.resumeText = MASTER_RESUME_TEXT;
      restored = true;
    }
    const parsed = parseResume(this.resumeText);
    if (!parsed.name) {
      this.notice = 'Put your name on the first line of the resume box.';
      return;
    }
    const tailored = this.matchJob && this.jobText.trim() ? tailorResume(parsed, this.jobText) : { ...parsed, role: '', company: '' };
    const changes = applyChangeNotes(tailored, this.changesText);
    this.resume = changes.resume;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      jobText: this.jobText,
      factsText: this.resumeText,
      changesText: this.changesText,
    }));
    const missing = this.jobText.trim() ? toolsNamedInJobButNotResume(parsed, this.jobText) : [];
    const missingNote = missing.length
      ? ` ${missing.join(' and ')} ${missing.length > 1 ? 'are' : 'is'} in the posting and not in your history, so ${missing.length > 1 ? 'they stay' : 'it stays'} off unless you add a line yourself.`
      : '';
    const changeNote = [...changes.applied, ...changes.skipped].join(' ');
    if (restored) {
      this.notice = `The history box had a job posting in it, so your checked history was put back.${missingNote} ${changeNote}`.trim();
    } else if (!this.jobText.trim()) {
      this.notice = `Paste a job posting to aim the resume at a role. ${changeNote}`.trim();
    } else if (!this.matchJob) {
      this.notice = `Showing your history with the changes below. ${changeNote}`.trim();
    } else if (this.resume.company) {
      this.notice = `Read this as a ${this.resume.kind || 'software'} posting. Aimed at ${this.resume.company}, ${this.resume.role}.${missingNote} ${changeNote}`.trim();
    } else {
      this.notice = `Read this as a ${this.resume.kind || 'software'} posting. Aimed at the ${this.resume.role} role. Add a line in Changes such as "Company is Kids Help Phone" if the company was missed.${missingNote} ${changeNote}`.trim();
    }
    setTimeout(() => this.measure());
  }

  reset(): void {
    this.resumeText = MASTER_RESUME_TEXT;
    this.jobText = '';
    this.changesText = '';
    this.resume = parseResume(MASTER_RESUME_TEXT);
    this.notice = 'Restored the checked history from GitHub, LinkedIn, and the jobs you confirmed.';
    localStorage.removeItem(STORAGE_KEY);
    setTimeout(() => this.measure());
  }

  download(): void {
    window.print();
  }

  asText(event: Event): string {
    return (event.target as HTMLTextAreaElement).value;
  }

  asChecked(event: Event): boolean {
    return (event.target as HTMLInputElement).checked;
  }

  private measure(): void {
    const page = this.sheet?.nativeElement;
    this.overflow = !!page && page.scrollHeight > page.clientHeight + 1;
  }
}
