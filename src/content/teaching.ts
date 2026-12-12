import type { TeachingInput } from '../schemas/teaching.ts';
import { todo } from '../lib/todo.ts';

/**
 * Courses as Chad listed them (2026-12-12). These replace the two course names
 * in spec Section 3 ("Engineering Physics", "Engineering Mechanics (Statics)").
 */
const tup = {
  institution: 'TUP Manila',
  unit: 'Physics Department, College of Science',
  learners: 'Engineering and technical students',
  experienceRef: 'tup-part-time-instructor',
  domains: ['teaching'],
} satisfies Omit<TeachingInput, 'id' | 'course' | 'materials'>;

export const teaching = [
  {
    id: 'statics-of-rigid-bodies',
    course: 'Statics of Rigid Bodies',
    ...tup,
    materials: todo('Statics of Rigid Bodies: lecture materials or student resources to publish'),
  },
  {
    id: 'dynamics-of-rigid-bodies',
    course: 'Dynamics of Rigid Bodies',
    ...tup,
    materials: todo('Dynamics of Rigid Bodies: lecture materials or student resources to publish'),
  },
  {
    id: 'mechanics-of-deformable-bodies',
    course: 'Mechanics of Deformable Bodies',
    ...tup,
    materials: todo('Mechanics of Deformable Bodies: lecture materials or student resources to publish'),
  },
  {
    id: 'university-physics',
    course: 'University Physics',
    ...tup,
    materials: todo('University Physics: lecture materials or student resources to publish'),
  },
  {
    id: 'science-technology-and-society',
    course: 'Science, Technology, and Society (STS)',
    ...tup,
    materials: todo('STS: lecture materials or student resources to publish'),
  },
] satisfies TeachingInput[];
