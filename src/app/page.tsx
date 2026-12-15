import HomePage from '@/components/HomePage';
import { generateMetadata } from '@/lib/seo';
import { defaultSEO } from '@/lib/seo';

export const metadata = generateMetadata({
  title: 'Shahan Ahmed',
  description: 'Shahan Ahmed is a computational social scientist in New York, using NLP and network analysis to study healthcare, demography, and public policy.',
  keywords: [
    'Shahan Ahmed',
    'Shahan Ahmed Computational Social Science',
    'Computational Social Science',
    'Healthcare',
    'Demography',
    'Public Policy',
    'Social Network Analysis',
    'World Models',
    'Shahan Ahmed Data Scientist',
    'Shahan Ahmed ML Engineer',
    'Shahan Ahmed New York',
    'Shahan Ahmed Portfolio',
    'Shahan Ahmed Machine Learning',
    'Shahan Ahmed NLP',
    'Data Scientist',
    'Machine Learning Engineer',
    'ML Engineer',
    'Data Science Portfolio',
    'NLP',
    'Healthcare Analytics',
    'Adversarial ML',
    'New York Data Scientist',
    'USA ML Engineer',
    'Python',
    'Machine Learning',
    'Data Analysis',
    'Research Analyst',
    'BI Analyst',
    'Data Analyst',
  ],
  url: defaultSEO.baseUrl,
  type: 'profile',
});

export default function Home() {
  return (
    <HomePage />
  );
}
