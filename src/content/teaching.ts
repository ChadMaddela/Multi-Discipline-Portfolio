import type { TeachingInput } from '../schemas/teaching.ts';
import { todo } from '../lib/todo.ts';

export const teaching = [
  {
    id: 'engineering-physics',
    course: 'Engineering Physics',
    institution: 'TUP Manila',
    unit: 'Physics Dept, College of Science',
    experienceRef: 'tup-part-time-instructor',
    materials: todo('Engineering Physics: lecture materials or student resources to publish'),
    domains: ['teaching'],
  },
  {
    id: 'engineering-mechanics-statics',
    course: 'Engineering Mechanics (Statics)',
    institution: 'TUP Manila',
    unit: 'Physics Dept, College of Science',
    experienceRef: 'tup-part-time-instructor',
    materials: todo('Engineering Mechanics (Statics): lecture materials or student resources to publish'),
    domains: ['teaching'],
  },
] satisfies TeachingInput[];
