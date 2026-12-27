# CV research

What makes a CV easy to read for an ATS and convincing for a person, and what
that means for Career Copilot. It applies to any job and any country. Written
for people. The LLM gets short guidelines that are based on this file.

Read in December 2026.

## How strong the sources are

| Source | Type |
|---|---|
| Greenhouse, Workday, Lever | Primary: help pages of ATS vendors |
| Textkernel | Primary: docs of a CV parser that other products build on |
| Workable | Article by an ATS vendor |
| Sovren (2017) | Advice by a parser vendor, old |
| Enhancv | Interviews with 25 US recruiters, by a company that sells CV software |
| MIT and Harvard career guides | University advice, for students, US style |

## 1. How an ATS works

1. **Parsing.** It reads the file and fills in fields: contact details, jobs,
   education, skills.
2. **Search.** The recruiter searches and filters the candidates. [Lever][lever]
   searches the text of the CV, and fields such as job title and company.
3. **A person decides.** Usually. See "Automatic rejection" below.

## 2. What the parser needs

| Rule | Sources |
|---|---|
| One column | [Greenhouse][gh-parse], [Workable][workable], [Textkernel][tk], [Sovren][sovren] |
| No tables | [Greenhouse][gh-parse], [Workable][workable], [Sovren][sovren] |
| Nothing important in headers or footers | [Greenhouse][gh-parse], [Workable][workable], [Sovren][sovren] |
| No text boxes | [Greenhouse][gh-parse] |
| No photos, graphics or scanned pages | [Greenhouse][gh-parse], [Workday][workday] |
| Contact details at the top | [Textkernel][tk] |
| Common section titles, such as "Experience" | [Workable][workable], [Sovren][sovren] |
| One standard font | [Workable][workable] |
| Dates with the month as a word: "March 2024" | [Sovren][sovren] |
| File under 2.5 MB | [Greenhouse][gh-parse] |

**PDF or Word?** The sources disagree. Sovren said never to use PDF in 2017.
Workable prefers Word but accepts a PDF that was exported, not scanned.
Greenhouse tells candidates to [upload a PDF for best results][gh-faq]. We
choose PDF with real text.

## 3. Keywords, scores and rejection

**Keywords.** Recruiters search the text, so the words of the posting matter.
Textkernel says it groups synonyms, but not every system uses it. The safe
choice is to use the posting's own term, when it is true, and to write both
forms of an abbreviation: "Amazon Web Services (AWS)".

**Automatic rejection.** Greenhouse documents [auto-reject][gh-reject] for
answers to application questions, such as "Do you have a work permit?". In the
[Enhancv interviews][enhancv], 23 of 25 recruiters said their system does not
reject on format or content. The sample is small and not representative.

**Match scores.** Some employers turn on AI matching. Greenhouse says its
version [does not advance or reject candidates automatically][gh-faq]. There is
no universal "ATS score", so the app will not show one.

## 4. Choosing what goes in

From the [MIT][mit] and [Harvard][harvard] guides:

- Keep one full master version, and cut it down for each job. The vault is the
  master version.
- What comes first in a posting usually matters most.
- Put the most relevant experience near the top. Inside a section, newest first.
- Unpaid work and projects count.
- Skills from another field can carry over to the new one.
- One page, two at most.

What counts as proof depends on the job: systems built for a developer, people
led and budget for a manager. This is our own conclusion. The app reads it from
the posting and has no fixed list of professions.

## 5. Writing the lines

- Action verb + what you did + result ([MIT][mit]).
- Accomplishments, not a list of responsibilities.
- Use numbers when they exist. Exact figures are not required. Never invent one.
- No "I" or "we". Short phrases, active voice ([Harvard][harvard]).

## What this means for the app

| Rule | Who guarantees it |
|---|---|
| Everything in section 2 | PDF template |
| At most two pages | PDF template and Python |
| Newest first inside a section | Python |
| Only facts that are in the vault | Python: the LLM returns ids |
| Pick what matches, most important requirements first | LLM |
| Say what the vault does not cover | LLM, shown to the user |
| Use the posting's term only when it is true | LLM, then the user approves |
| Verb + action + result, no invented numbers | LLM, then a check |
| Is the selection good? | Evals |

## Not known

- Vendors publish little. Workday's and Lever's pages are short.
- We found no primary source on how recruiter search treats synonyms.
- Customs differ by country, for example for photos. The user decides.

[gh-parse]: https://support.greenhouse.io/hc/en-us/articles/200989175-Unsuccessful-resume-parse
[gh-faq]: https://support.greenhouse.io/hc/en-us/articles/43418495049499-MyGreenhouse-FAQ-for-Candidates
[gh-reject]: https://support.greenhouse.io/hc/en-us/articles/360000653472-Auto-reject
[workday]: https://doc.workday.com/admin-guide/en-us/human-capital-management/recruiting/candidates/set-up-prospects-and-candidates/hdc1552497830785.html
[lever]: https://help.lever.co/hc/en-us/articles/115005707943-Searching-the-database-for-candidates
[tk]: https://developer.textkernel.com/tx-platform/v9/resume-parser/overview/parser-output/
[workable]: https://resources.workable.com/stories-and-insights/how-ATS-reads-resumes
[sovren]: https://assets.ctfassets.net/u8jdxbed12ax/47PwcozRU4sqAUYAUu2Ga4/28deb18981fb4b73cb8532d0a2769ae6/TipsForElectronicResumes.pdf
[enhancv]: https://enhancv.com/blog/does-ats-reject-resumes/
[mit]: https://capd.mit.edu/resources/career-toolkit-crafting-an-effective-resume/
[harvard]: https://gws.wisc.edu/wp-content/uploads/sites/606/2023/10/College-resume-and-cover-letter-4.pdf
