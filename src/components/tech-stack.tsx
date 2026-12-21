
import React from 'react';
import { type TechStack } from '../types/techStack';
import { ReactIcon } from './ui/icon';
import HoverCard from './ui/hover-card';

// Generic icons for concepts without a dedicated technology logo
const databaseSvg = `
    <ellipse cx="12" cy="5" rx="8" ry="3"/>
    <path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/>
    <path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>
`;

const agentSvg = `
    <circle cx="12" cy="5" r="3"/>
    <circle cx="5" cy="19" r="3"/>
    <circle cx="19" cy="19" r="3"/>
    <path d="M12 8v4"/>
    <path d="m9.5 14-2.5 2"/>
    <path d="m14.5 14 2.5 2"/>
`;

const vectorSvg = `
    <circle cx="10" cy="10" r="6"/>
    <path d="m14.5 14.5 5 5"/>
    <path d="M10 7v6"/>
    <path d="M7 10h6"/>
`;

const aiSvg = `
    <path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z"/>
    <path d="m19 14 1.2 2.8L23 18l-2.8 1.2L19 22l-1.2-2.8L15 18l2.8-1.2L19 14Z"/>
`;

// Selected technologies and concepts
const techStack: TechStack[] = [
    {
        name: 'TypeScript',
        icon: 'typescript',
        description:
            'My primary language for full-stack application development, APIs and type-safe application architectures.',
        relatedProjects: [
            { author: 'luisoos', name: 'sales' },
            { author: 'luisoos', name: 'learnlab' },
            { author: 'luisoos', name: 'better-github-api' },
            { author: 'luisoos', name: 'lib' },
            { author: 'luisoos', name: 'food-tracker' },
            { author: 'luisoos', name: 'untis-ical' },
            { author: 'luisoos', name: 'github-pinned-repo-sdk' },
        ],
    },
    {
        name: 'React',
        icon: 'react',
        description:
            'Component-based frontend development with reusable UI architecture and interactive experiences.',
        relatedProjects: [
            { author: 'luisoos', name: 'sales' },
            { author: 'luisoos', name: 'lib' },
            { author: 'luisoos', name: 'food-tracker' },
        ],
    },
    {
        name: 'Next.js',
        icon: 'nextdotjs',
        description:
            'Full-stack React applications, server-side rendering, API routes and modern application architecture.',
        relatedProjects: [
            { author: 'luisoos', name: 'sales' },
            { author: 'luisoos', name: 'lib' },
            { author: 'luisoos', name: 'food-tracker' },
        ],
    },
    {
        name: 'Astro',
        icon: 'astro',
        description:
            'Content-focused websites and performant frontend experiences.',
        relatedProjects: [
            { author: 'luisoos', name: 'astro-template' },
            { author: 'luisoos', name: 'blog' },
        ],
    },
    {
        name: 'Tailwind CSS',
        icon: 'tailwindcss',
        description:
            'Utility-first styling, responsive layouts and consistent design systems.',
        relatedProjects: [
            { author: 'luisoos', name: 'sales' },
            { author: 'luisoos', name: 'learnlab' },
            { author: 'luisoos', name: 'lib' },
            { author: 'luisoos', name: 'food-tracker' },
        ],
    },
    {
        name: 'shadcn/ui',
        icon: 'shadcnui',
        description:
            'Customizable UI components for building polished, consistent and accessible application interfaces.',
        relatedProjects: false,
    },
    {
        name: 'PostgreSQL',
        icon: 'postgresql',
        description:
            'Relational database design, SQL queries, data modeling and application persistence.',
        relatedProjects: [
            { author: 'luisoos', name: 'sales' },
            { author: 'luisoos', name: 'lib' },
        ],
    },
    {
        name: 'Prisma',
        icon: 'prisma',
        description:
            'Type-safe database access, schema modeling, migrations and ORM-based application development.',
        relatedProjects: false,
    },
    {
        name: 'Neon',
        icon: 'neon',
        description:
            'Serverless PostgreSQL infrastructure for modern full-stack applications.',
        relatedProjects: false,
    },
    {
        name: 'pgvector',
        icon: 'postgresql',
        description:
            'Vector storage and similarity search directly inside PostgreSQL, particularly useful for RAG and semantic retrieval.',
        relatedProjects: false,
    },
    {
        name: 'Supabase',
        icon: 'supabase',
        description:
            'PostgreSQL-based backend infrastructure, authentication and application data management.',
        relatedProjects: [
            { author: 'luisoos', name: 'sales' },
            { author: 'luisoos', name: 'lib' },
        ],
    },
    {
        name: 'MongoDB',
        icon: 'mongodb',
        description:
            'Document-oriented databases and flexible data modeling.',
        relatedProjects: [
            { author: 'luisoos', name: 'learnlab' },
        ],
    },
    {
        name: 'RAG',
        icon: databaseSvg,
        iconViewBox: '0 0 24 24',
        iconFill: 'none',
        description:
            'Retrieval-Augmented Generation: combining semantic retrieval, external knowledge sources and LLMs to produce context-aware, source-grounded responses.',
        relatedProjects: false,
    },
    {
        name: 'AI Agents',
        icon: agentSvg,
        iconViewBox: '0 0 24 24',
        iconFill: 'none',
        description:
            'Agentic workflows, tool calling, structured interactions and connecting LLMs to application functionality and external context.',
        relatedProjects: false,
    },
    {
        name: 'Embeddings & Vector Search',
        icon: vectorSvg,
        iconViewBox: '0 0 24 24',
        iconFill: 'none',
        description:
            'Embedding models, semantic similarity, vector representations and retrieval pipelines for knowledge-intensive applications.',
        relatedProjects: false,
    },
    {
        name: 'LLM APIs',
        icon: aiSvg,
        iconViewBox: '0 0 24 24',
        iconFill: 'none',
        description:
            'Integrating models through APIs, including OpenAI and Google Gemini. Working with structured outputs, tool calling and provider-independent integration patterns.',
        relatedProjects: false,
    },
    {
        name: 'R',
        icon: 'r-project',
        description:
            'Statistical computing, data analysis and quantitative methods.',
        relatedProjects: false,
    },
    {
        name: 'Node.js',
        icon: 'nodedotjs',
        description:
            'JavaScript runtime for backend services, APIs and server-side application logic.',
        relatedProjects: [
            { author: 'luisoos', name: 'learnlab' },
            { author: 'luisoos', name: 'untis-ical' },
            { author: 'luisoos', name: 'better-github-api' },
            { author: 'luisoos', name: 'github-pinned-repo-sdk' },
        ],
    },
    {
        name: 'Docker',
        icon: 'docker',
        description:
            'Containerization and reproducible development environments.',
        relatedProjects: false,
    },
    {
        name: 'Vercel',
        icon: 'vercel',
        description:
            'Deployment and hosting of modern frontend and full-stack applications.',
        relatedProjects: false,
    },
    {
        name: 'Git',
        icon: 'git',
        description:
            'Version control, branching workflows and collaborative software development.',
        relatedProjects: false,
    },
];

export default function TechStack() {
    return techStack.map((tech) => (
        <HoverCard
            key={tech.name}
            className='mx-2'
            trigger={
                <div className='flex items-center'>
                    <ReactIcon
                        name={tech.icon}
                        iconViewBox={tech.iconViewBox}
                        color={tech.iconFill}
                        size={16}
                        className='mr-1 mt-1 shrink-0'
                    />
                    <p className='font-semibold'>{tech.name}</p>
                </div>
            }
            content={
                <div className='max-w-64'>
                    {tech.description && (
                        <p className='text-sm opacity-80 mb-2'>
                            {tech.description}
                        </p>
                    )}

                    {tech.relatedProjects &&
                        tech.relatedProjects.length > 0 && (
                            <div>
                                <p className='text-xs font-semibold opacity-50 mb-1'>
                                    Public examples
                                </p>

                                {tech.relatedProjects.map((project) => (
                                    <a
                                        key={`${project.author}/${project.name}`}
                                        href={`https://github.com/${project.author}/${project.name}`}
                                        target='_blank'
                                        rel='noopener noreferrer'
                                        className='flex text-sm hover:underline opacity-80 hover:opacity-100 transition-opacity py-0.5'
                                    >
                                        <svg
                                            xmlns='http://www.w3.org/2000/svg'
                                            width='12'
                                            height='12'
                                            viewBox='0 0 24 24'
                                            fill='none'
                                            stroke='currentColor'
                                            strokeWidth='3'
                                            strokeLinecap='round'
                                            strokeLinejoin='round'
                                            className='my-auto'
                                        >
                                            <path d='M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71' />
                                            <path d='M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71' />
                                        </svg>

                                        <ReactIcon
                                            name='github'
                                            size={12}
                                            className='my-auto ml-0.5 mr-1'
                                        />

                                        {project.author}/{project.name}
                                    </a>
                                ))}
                            </div>
                        )}
                </div>
            }
        />
    ));
}
