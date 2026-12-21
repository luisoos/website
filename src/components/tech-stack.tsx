
import React from 'react';
import HoverCard from './ui/hover-card';

type ConceptIcon = 'rag' | 'agents' | 'embeddings' | 'llm';

type Technology = {
    name: string;
    description: string;
    slug?: string;
    concept?: ConceptIcon;
};

type TechGroup = {
    title: string;
    technologies: Technology[];
};

const techGroups: TechGroup[] = [
    {
        title: 'AI Engineering',
        technologies: [
            {
                name: 'RAG',
                concept: 'rag',
                description:
                    'Retrieval-Augmented Generation: connecting LLMs to external knowledge sources through retrieval pipelines and contextual grounding.',
            },
            {
                name: 'AI Agents',
                concept: 'agents',
                description:
                    'Agentic workflows, tool calling, structured interactions and connecting LLMs to application functionality.',
            },
            {
                name: 'Embeddings & Vector Search',
                concept: 'embeddings',
                description:
                    'Embedding models, vector representations, semantic similarity and retrieval pipelines.',
            },
            {
                name: 'LLM APIs',
                concept: 'llm',
                description:
                    'LLM integration, structured outputs, tool calling, prompt engineering and provider-independent API architectures.',
            },
            {
                name: 'OpenAI',
                slug: 'openai',
                description:
                    'Integrating language models and embedding capabilities through API-based workflows.',
            },
            {
                name: 'Google Gemini',
                slug: 'googlegemini',
                description:
                    'Working with Gemini models for reasoning, structured generation and AI-powered applications.',
            },
        ],
    },
    {
        title: 'Frontend & UI',
        technologies: [
            {
                name: 'TypeScript',
                slug: 'typescript',
                description:
                    'Type-safe application development across frontend and backend.',
            },
            {
                name: 'React',
                slug: 'react',
                description:
                    'Component-based UI development and interactive user experiences.',
            },
            {
                name: 'Next.js',
                slug: 'nextdotjs',
                description:
                    'Full-stack React applications, server-side rendering and modern web architecture.',
            },
            {
                name: 'Astro',
                slug: 'astro',
                description:
                    'Content-focused websites and performant frontend experiences.',
            },
            {
                name: 'Tailwind CSS',
                slug: 'tailwindcss',
                description:
                    'Utility-first styling, responsive layouts and consistent design systems.',
            },
            {
                name: 'shadcn/ui',
                slug: 'shadcnui',
                description:
                    'Customizable UI components for polished, consistent and accessible application interfaces.',
            },
        ],
    },
    {
        title: 'Backend & Data',
        technologies: [
            {
                name: 'Node.js',
                slug: 'nodedotjs',
                description:
                    'Server-side JavaScript, backend services and API development.',
            },
            {
                name: 'PostgreSQL',
                slug: 'postgresql',
                description:
                    'Relational database design, SQL, data modeling and persistence.',
            },
            {
                name: 'Prisma',
                slug: 'prisma',
                description:
                    'Type-safe database access, schema modeling and migrations.',
            },
            {
                name: 'Neon',
                slug: 'neon',
                description:
                    'Serverless PostgreSQL infrastructure for modern applications.',
            },
            {
                name: 'pgvector',
                slug: 'postgresql',
                description:
                    'Vector storage and similarity search within PostgreSQL, particularly useful for semantic retrieval and RAG.',
            },
            {
                name: 'Supabase',
                slug: 'supabase',
                description:
                    'PostgreSQL-based backend infrastructure, authentication and application data management.',
            },
            {
                name: 'MongoDB',
                slug: 'mongodb',
                description:
                    'Document-oriented databases and flexible data modeling.',
            },
        ],
    },
    {
        title: 'Tools & Research',
        technologies: [
            {
                name: 'R',
                slug: 'r',
                description:
                    'Statistical computing, quantitative analysis and research-oriented data analysis.',
            },
            {
                name: 'Docker',
                slug: 'docker',
                description:
                    'Containerization and reproducible development environments.',
            },
            {
                name: 'Vercel',
                slug: 'vercel',
                description:
                    'Deployment and hosting of modern frontend and full-stack applications.',
            },
            {
                name: 'Railway',
                slug: 'railway',
                description:
                    'Application and backend infrastructure deployment.',
            },
            {
                name: 'Git',
                slug: 'git',
                description:
                    'Version control, branching and collaborative development workflows.',
            },
        ],
    },
];

// Custom SVG symbols for concepts without an official brand logo
function ConceptIcon({ type }: { type: ConceptIcon }) {
    return (
        <svg
            xmlns='http://www.w3.org/2000/svg'
            width='22'
            height='22'
            viewBox='0 0 24 24'
            fill='none'
            stroke='currentColor'
            strokeWidth='1.7'
            strokeLinecap='round'
            strokeLinejoin='round'
            aria-hidden='true'
        >
            {type === 'rag' && (
                <>
                    <path d='M5 3.5h9l5 5V20a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1Z' />
                    <path d='M14 3.5V9h5' />
                    <path d='M8 13h8M8 17h6' />
                    <path d='m17 14 2 2 2-2' />
                </>
            )}

            {type === 'agents' && (
                <>
                    <rect x='6' y='7' width='12' height='11' rx='3' />
                    <path d='M9 12h.01M15 12h.01' />
                    <path d='M10 15h4M12 4v3' />
                    <path d='M3 10v5M21 10v5M9 21h6' />
                    <path d='M3 12h3M18 12h3M12 18v3' />
                </>
            )}

            {type === 'embeddings' && (
                <>
                    <path d='M3 19 9 5l6 9 6-7' />
                    <path d='M3 19h18' />
                    <circle cx='3' cy='19' r='1.5' />
                    <circle cx='9' cy='5' r='1.5' />
                    <circle cx='15' cy='14' r='1.5' />
                    <circle cx='21' cy='7' r='1.5' />
                </>
            )}

            {type === 'llm' && (
                <>
                    <path d='M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v9a2.5 2.5 0 0 1-2.5 2.5H10l-5 4v-4.6a2.5 2.5 0 0 1-1-1.9Z' />
                    <path d='m10 8 2-2 2 2M12 6v6M9 12h6' />
                </>
            )}
        </svg>
    );
}

// Logo component with graceful fallback
function TechLogo({ tech }: { tech: Technology }) {
    const [failed, setFailed] = React.useState(false);

    if (tech.concept) {
        return (
            <span className='flex h-6 w-6 shrink-0 items-center justify-center'>
                <ConceptIcon type={tech.concept} />
            </span>
        );
    }

    if (failed || !tech.slug) {
        return (
            <span className='flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-current/15 text-xs font-semibold opacity-70'>
                {tech.name.slice(0, 2).toUpperCase()}
            </span>
        );
    }

    return (
        <img
            src={`https://cdn.simpleicons.org/${tech.slug}/64748B`}
            alt=''
            aria-hidden='true'
            loading='lazy'
            decoding='async'
            onError={() => setFailed(true)}
            className='h-6 w-6 shrink-0 object-contain opacity-90 dark:brightness-0 dark:invert'
        />
    );
}

function TechItem({ tech }: { tech: Technology }) {
    return (
        <HoverCard
            className='mx-0'
            trigger={
                <div className='inline-flex items-center gap-2 min-h-8 cursor-default'>
                    <TechLogo tech={tech} />
                    <span className='text-sm font-semibold'>
                        {tech.name}
                    </span>
                </div>
            }
            content={
                <p className='max-w-64 text-sm leading-relaxed opacity-80'>
                    {tech.description}
                </p>
            }
        />
    );
}

export default function TechStack() {
    return (
        <div className='space-y-6'>
            {techGroups.map((group) => (
                <section key={group.title}>
                    <h3 className='text-xs font-semibold uppercase tracking-wider opacity-45 mb-3'>
                        {group.title}
                    </h3>

                    <div className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-x-4 gap-y-3'>
                        {group.technologies.map((tech) => (
                            <TechItem
                                key={tech.name}
                                tech={tech}
                            />
                        ))}
                    </div>
                </section>
            ))}
        </div>
    );
}
