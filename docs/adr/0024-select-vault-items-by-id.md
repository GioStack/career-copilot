# 0024. Let the LLM select vault items by id

## Status

Accepted (2026-12-28).

## Context

A tailored CV shows the parts of the vault that match one job posting. The LLM is good at judging what matches, but it can also invent facts: a skill the user does not have, a different date, a better job title. A false fact in a CV can cost the user the job. An instruction such as "do not invent anything" makes this less likely, but does not guarantee it.

## Decision

The LLM chooses, and the facts come from the database.

- The prompt lists the vault items, each with a short reference such as `experience-1`. The app keeps the link between each reference and the item's UUID (ADR 0005).
- The LLM returns references, a short reason for each one, and the requirements that nothing in the vault covers. It does not return names, companies, titles or dates.
- Python checks that every reference exists. If one does not, the LLM is asked to correct its answer, as with any answer that does not match the schema (ADR 0019). An unknown reference never reaches the client.
- Names, companies, titles, dates and skills in the CV are read from the database.

## Alternatives considered

- **The LLM writes the whole CV as text**: one call and less code, but every fact would have to be checked against the vault afterwards.
- **The LLM returns copies of the vault items**: easy to use, but a changed date or title is hard to notice.
- **UUIDs in the prompt**: no link to keep, but they are long, cost more tokens and are easier to copy wrong.
- **Matching by keywords without an LLM**: always gives the same result, but misses matches written in different words.

## Consequences

- The LLM cannot add a job, a skill or a date that is not in the vault.
- It can still choose badly, for example leave out a relevant job. The tests cannot check this, so it needs evals.
- The reasons are text written by the LLM and can be wrong. They help the user review the selection and do not go into the CV.
- Text that the LLM writes later, such as the summary, is not covered by this decision and needs its own check.
- The whole vault is sent in the prompt. This is fine for one person's data; a much larger vault may need a search step first.
