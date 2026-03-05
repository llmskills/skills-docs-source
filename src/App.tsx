import { useMemo, useState } from 'react'
import './App.css'

type Track = 'All' | 'Foundation' | 'Operations' | 'Delivery' | 'Governance'

type ContentBlock = {
  title: string
  points: string[]
}

type Section = {
  id: string
  title: string
  summary: string
  track: Exclude<Track, 'All'>
  goals: string[]
  blocks: ContentBlock[]
  checklist: string[]
}

const sections: Section[] = [
  {
    id: 'skill-architecture',
    title: 'Skill Architecture Blueprint',
    summary: 'Define skill boundaries, trigger signals, and context-loading rules before writing instructions.',
    track: 'Foundation',
    goals: ['Avoid context bloat', 'Make trigger intent explicit', 'Separate procedures from references'],
    blocks: [
      {
        title: 'Structure First',
        points: [
          'Start with a one-line objective, then identify 3-5 core user outcomes the skill must support.',
          'Draft metadata (`name`, `description`) to cover explicit mentions and implicit intent signals.',
          'Cap core workflow instructions in `SKILL.md` and push detailed policies/examples into `references/` files.',
        ],
      },
      {
        title: 'Progressive Disclosure',
        points: [
          'Place only execution-critical logic in `SKILL.md`; everything else should be linked as optional deep dives.',
          'Use direct references from `SKILL.md` to avoid multi-hop discovery and reduce missed resources.',
          'Document when to open each reference file with clear if/then routing language.',
        ],
      },
    ],
    checklist: [
      'Objective and non-goals are explicit',
      'Trigger description includes named and implied intents',
      'Reference files are one-click reachable from `SKILL.md`',
      'No duplicated instructions across skill files',
    ],
  },
  {
    id: 'authoring-standard',
    title: 'Authoring Standards',
    summary: 'Write operational instructions that are deterministic when needed and flexible where safe.',
    track: 'Foundation',
    goals: ['Consistency', 'Low ambiguity', 'Fast maintenance'],
    blocks: [
      {
        title: 'Instruction Quality Bar',
        points: [
          'Prefer short imperative steps over narrative paragraphs.',
          'State assumptions directly (repo layout, required tools, expected outputs).',
          'Include failure handling paths for each fragile step.',
        ],
      },
      {
        title: 'Resource Packaging',
        points: [
          'Use `scripts/` for repeatable or fragile actions (validation, generation, migrations).',
          'Use `assets/` for templates and static payloads consumed by downstream outputs.',
          'Version all reusable artifacts with semantic tags inside comments or headers.',
        ],
      },
    ],
    checklist: [
      'Each step has a measurable completion signal',
      'Error and retry guidance exists for high-risk operations',
      'Scripts are idempotent where possible',
      'Text is concise enough to stay under context budget',
    ],
  },
  {
    id: 'testing-validation',
    title: 'Testing and Validation Matrix',
    summary: 'Treat skills like software: verify trigger accuracy, execution reliability, and output correctness.',
    track: 'Operations',
    goals: ['Reliability', 'Regression safety', 'Auditability'],
    blocks: [
      {
        title: 'Test Layers',
        points: [
          'Prompt-based trigger tests: check whether representative user requests correctly activate the skill.',
          'Workflow tests: execute scripts and verify deterministic outputs match golden fixtures.',
          'Safety tests: inject invalid inputs and verify graceful fallback behavior.',
        ],
      },
      {
        title: 'Release Gates',
        points: [
          'Require a changelog note in commit messages for every behavioral update to instructions or scripts.',
          'Fail CI when critical reference links break or required files are missing.',
          'Track mean completion time and correction rate from real sessions to identify weak instructions.',
        ],
      },
    ],
    checklist: [
      'Representative prompt suite exists',
      'Negative-path tests are documented',
      'Golden fixtures are updated intentionally',
      'CI gate blocks incomplete skill bundles',
    ],
  },
  {
    id: 'catalog-management',
    title: 'Skill Catalog Management',
    summary: 'Run skills as a portfolio with ownership, lifecycle states, and deprecation policies.',
    track: 'Operations',
    goals: ['Discoverability', 'Ownership clarity', 'Operational hygiene'],
    blocks: [
      {
        title: 'Catalog Taxonomy',
        points: [
          'Tag each skill by domain, risk level, and maintenance owner.',
          'Use a single source-of-truth registry with status labels: draft, active, deprecated, archived.',
          'Record dependency edges when skills share scripts or references.',
        ],
      },
      {
        title: 'Lifecycle Controls',
        points: [
          'Define service-level expectations: response quality, update cadence, and support boundaries.',
          'Require owner review for inactivity thresholds before automatic deprecation.',
          'Archive retired skills with a migration path to replacement skills.',
        ],
      },
    ],
    checklist: [
      'Each skill has an explicit owner',
      'Status and last-reviewed date are visible',
      'Deprecation policy is documented',
      'Replacement mapping exists for archived skills',
    ],
  },
  {
    id: 'governance-security',
    title: 'Governance and Security',
    summary: 'Embed policy checks for data handling, permissions, and compliance in every skill workflow.',
    track: 'Governance',
    goals: ['Policy compliance', 'Least privilege', 'Trustworthy outputs'],
    blocks: [
      {
        title: 'Data Controls',
        points: [
          'Classify permitted data types and ban direct handling of restricted secrets unless explicitly approved.',
          'Add redaction steps before logging examples or test fixtures.',
          'Document retention windows for generated outputs and artifacts.',
        ],
      },
      {
        title: 'Execution Safety',
        points: [
          'Require explicit confirmation for destructive operations in instructions and scripts.',
          'Separate read-only inspection paths from mutating actions.',
          'Log critical actions with timestamp and rationale for audit readiness.',
        ],
      },
    ],
    checklist: [
      'Data classification table exists',
      'Risky operations have confirmation gates',
      'Audit logging expectations are documented',
      'Access scope follows least-privilege defaults',
    ],
  },
  {
    id: 'delivery-runbook',
    title: 'Delivery Runbook',
    summary: 'Ship skills with repeatable rollout, observability, and rollback procedures.',
    track: 'Delivery',
    goals: ['Safe rollout', 'Rapid rollback', 'Operational visibility'],
    blocks: [
      {
        title: 'Rollout Strategy',
        points: [
          'Use staged release cohorts: internal, pilot users, then general availability.',
          'Measure acceptance criteria before promoting stages (error rate, quality rating, correction frequency).',
          'Freeze non-critical changes during rollout windows to reduce confounding variables.',
        ],
      },
      {
        title: 'Incident Handling',
        points: [
          'Document rollback triggers and owner escalation tree in the skill package.',
          'Prepare fallback prompts that bypass unstable automations while preserving service continuity.',
          'Run post-incident reviews with concrete instruction or script corrections.',
        ],
      },
    ],
    checklist: [
      'Staged rollout path is written',
      'KPIs and thresholds are defined',
      'Rollback owner and process are explicit',
      'Incident review template is attached',
    ],
  },
]

const tracks: Track[] = ['All', 'Foundation', 'Operations', 'Delivery', 'Governance']

function App() {
  const [query, setQuery] = useState('')
  const [activeTrack, setActiveTrack] = useState<Track>('All')

  const filteredSections = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()

    return sections.filter((section) => {
      const trackMatch = activeTrack === 'All' || section.track === activeTrack
      const content = [
        section.title,
        section.summary,
        ...section.goals,
        ...section.blocks.flatMap((block) => [block.title, ...block.points]),
        ...section.checklist,
      ]
        .join(' ')
        .toLowerCase()

      const queryMatch = normalizedQuery.length === 0 || content.includes(normalizedQuery)
      return trackMatch && queryMatch
    })
  }, [activeTrack, query])

  const totalCheckpoints = sections.reduce((count, section) => count + section.checklist.length, 0)

  return (
    <div className="app-shell">
      <header className="hero">
        <p className="eyebrow">LLM Skills Documentation System</p>
        <h1>Create, Operate, and Scale Skills with Confidence</h1>
        <p className="hero-copy">
          This portal is the operating manual for building high-signal skills: architecture, authoring standards,
          testing, governance, delivery, and long-term maintenance.
        </p>
        <div className="hero-stats">
          <article>
            <h2>{sections.length}</h2>
            <p>Core playbooks</p>
          </article>
          <article>
            <h2>{totalCheckpoints}</h2>
            <p>Operational checkpoints</p>
          </article>
          <article>
            <h2>4</h2>
            <p>Lifecycle domains</p>
          </article>
        </div>
      </header>

      <section className="tooling-panel" aria-label="Filtering controls">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search topics, controls, or runbooks"
        />
        <div className="track-buttons">
          {tracks.map((track) => (
            <button
              key={track}
              className={track === activeTrack ? 'active' : ''}
              onClick={() => setActiveTrack(track)}
            >
              {track}
            </button>
          ))}
        </div>
      </section>

      <main className="docs-grid">
        {filteredSections.map((section) => (
          <article key={section.id} className="doc-card" id={section.id}>
            <div className="card-top">
              <span>{section.track}</span>
              <h3>{section.title}</h3>
              <p>{section.summary}</p>
            </div>

            <div className="goals">
              {section.goals.map((goal) => (
                <span key={goal}>{goal}</span>
              ))}
            </div>

            {section.blocks.map((block) => (
              <section key={block.title} className="block">
                <h4>{block.title}</h4>
                <ul>
                  {block.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </section>
            ))}

            <section className="checklist">
              <h4>Readiness Checklist</h4>
              <ul>
                {section.checklist.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          </article>
        ))}
      </main>

      {filteredSections.length === 0 && (
        <section className="no-results">
          <h3>No matching sections</h3>
          <p>Try a broader search term or switch to the `All` track.</p>
        </section>
      )}
    </div>
  )
}

export default App
