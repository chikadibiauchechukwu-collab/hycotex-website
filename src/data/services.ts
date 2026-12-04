import type { Service } from '@/types';

/**
 * Service areas drawn from the company's supplied branding material.
 * The owner is still confirming the complete list, so descriptions stay
 * deliberately general and make no claims about certifications, capacity
 * or past work.
 */
export const services: Service[] = [
  { slug: 'engineering-services', name: 'Engineering services', summary: 'Engineering works and technical support for industrial operations.' },
  { slug: 'construction-project-execution', name: 'Construction and project execution', summary: 'Construction works and project delivery.' },
  { slug: 'engineering-planning-design', name: 'Engineering planning and design', summary: 'Project planning and engineering design.' },
  { slug: 'equipment-supply-installation', name: 'Equipment supply and installation', summary: 'Supply of industrial equipment, with installation.' },
  { slug: 'pumps-centrifugal-machines', name: 'Pumps and centrifugal machines', summary: 'Pump and centrifugal machinery supply and support.' },
  { slug: 'maintenance-technical-support', name: 'Maintenance and technical support', summary: 'Maintenance and technical support for equipment.' },
  { slug: 'waterproofing-protective-works', name: 'Waterproofing and protective works', summary: 'Waterproofing, surface protection and coating works on concrete decks, slabs and structures.' },
  { slug: 'consultancy', name: 'Consultancy services', summary: 'Engineering and equipment consultancy.' },
];
