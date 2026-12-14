import { generateMetadata, defaultSEO } from '@/lib/seo';

export const metadata = generateMetadata({
  title: 'Through My Lens | Shahan Ahmed',
  description:
    'Photographs by Shahan Ahmed: nature, architecture, historic places, and street scenes, with the stories behind them.',
  keywords: ['Photography', 'Architecture', 'Nature', 'Historic Places', 'Street Photography'],
  url: `${defaultSEO.baseUrl}/lens`,
  type: 'website',
});

export default function LensLayout({ children }: { children: React.ReactNode }) {
  return children;
}
