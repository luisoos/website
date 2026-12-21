
import React from 'react';
import type { IconType } from 'react-icons';
import HoverCard from './ui/hover-card';

// Brand icons: Simple Icons
import {
    SiTypescript,
    SiReact,
    SiNextdotjs,
    SiAstro,
    SiTailwindcss,
    SiShadcnui,
    SiNodedotjs,
    SiPostgresql,
    SiPrisma,
    SiNeon,
    SiSupabase,
    SiMongodb,
    SiR,
    SiDocker,
    SiVercel,
    SiRailway,
    SiGit,
    SiGooglegemini,
} from 'react-icons/si';

// Concept icons: Lucide
import {
    LuBookOpen,
    LuBot,
    LuNetwork,
    LuBrainCircuit,
    LuDatabase,
} from 'react-icons/lu';

type Technology = {
    name: string;
    icon: IconType;
    description: string;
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
                icon: LuBookOpen,
                description:
                    'Retrieval-Augmented Generation, combining document retrieval, semantic search and LLMs to produce context-aware, source-grounded answers.',
            },
            {
                name: 'AI Agents',
                icon: LuBot,
                description:
                    'Agentic workflows, tool calling, structured outputs and connecting LLMs with external tools and application functionality.',
            },
            {
                name: 'Embeddings & Vector Search',
                icon: LuNetwork,
                description:
                    'Embedding models, vector representations, semantic similarity and retrieval pipelines.',
            },
            {
                name: 'LLM APIs',
                icon: LuBrainCircuit,
                description:
                    'Integrating OpenAI and Google Gemini models, structured generation, tool calling and provider-independent AI architectures.',
            },
            {
                name: 'Google Gemini',
                icon: SiGooglegemini,
                description:
                    'Google Gemini models for reasoning, structured generation and AI-powered application workflows.',
            },
        ],
    },
    {
        title: 'Frontend & UI',
        technologies: [
            {
                name: 'TypeScript',
                icon: SiTypescript,
                description:
                    'Type-safe application development across frontend and backend.',
            },
            {
                name: 'React',
                icon: SiReact,
                description:
                    'Component-based UI development and interactive user experiences.',
            },
            {
                name: 'Next.js',
                icon: SiNextdotjs,
                description:
                    'Full-stack React applications, server-side rendering and modern web architecture.',
            },
            {
                name: 'Astro',
                icon: SiAstro,
                description:
                    'Content-focused websites and performant frontend experiences.',
            },
            {
                name: 'Tailwind CSS',
                icon: SiTailwindcss,
                description:
                    'Utility-first styling, responsive layouts and consistent design systems.',
            },
            {
                name: 'shadcn/ui',
                icon: SiShadcnui,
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
                icon: SiNodedotjs,
                description:
                    'Server-side JavaScript, backend services and API development.',
            },
            {
                name: 'PostgreSQL',
                icon: SiPostgresql,
                description:
                    'Relational database design, SQL, data modeling and persistence.',
            },
            {
                name: 'Prisma',
                icon: SiPrisma,
                description:
                    'Type-safe database access, schema modeling and migrations.',
            },
            {
                name: 'Neon',
                icon: SiNeon,
                description:
                    'Serverless PostgreSQL infrastructure for modern full-stack applications.',
            },
            {
                name: 'pgvector',
                icon: LuDatabase,
                description:
                    'PostgreSQL extension for storing embeddings and performing vector similarity search.',
            },
            {
                name: 'Supabase',
                icon: SiSupabase,
                description:
                    'PostgreSQL-based backend infrastructure, authentication and application data management.',
            },
            {
                name: 'MongoDB',
                icon: SiMongodb,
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
                icon: SiR,
                description:
                    'Statistical computing, quantitative methods and research-oriented data analysis.',
            },
            {
                name: 'Docker',
                icon: SiDocker,
                description:
                    'Containerization and reproducible development environments.',
            },
            {
                name: 'Vercel',
                icon: SiVercel,
                description:
                    'Deployment and hosting of modern frontend and full-stack applications.',
            },
            {
                name: 'Railway',
                icon: SiRailway,
                description:
                    'Application and backend infrastructure deployment.',
            },
            {
                name: 'Git',
                icon: SiGit,
                description:
                    'Version control, branching and collaborative development workflows.',
            },
        ],
    },
];

function TechItem({ tech }: { tech: Technology }) {
    const Icon = tech.icon;

    return (
        <HoverCard
            className='w-full'
            trigger={
                <div className='group flex min-w-0 items-center gap-2.5 rounded-lg py-2 transition-opacity hover:opacity-65 cursor-default'>
                    <Icon
                        size={21}
                        className='shrink-0 text-current'
                        aria-hidden='true'
                    />
                    <span className='font-sans text-sm font-medium text-current truncate'>
                        {tech.name}
                    </span>
                </div>
            }
            content={
                <p className='max-w-64 font-sans text-sm leading-relaxed'>
                    {tech.description}
                </p>
            }
        />
    );
}

export default function TechStack() {
    return (
        <div className='space-y-7 w-full'>
            {techGroups.map((group) => (
                <section key={group.title} className='w-full'>
                    {/* Use a paragraph instead of a heading to avoid
                        global serif heading styles. */}
                    <p className='mb-3 font-sans text-sm font-semibold normal-case tracking-normal text-current'>
                        {group.title}
                    </p>

                    <div className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-x-5 gap-y-1'>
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
