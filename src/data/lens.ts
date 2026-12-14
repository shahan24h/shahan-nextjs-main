// Photos for the "Through My Lens" page (/lens).
//
// To add a photo: put the image in public/lens/ and add an entry below.
// Newest first. `story` is optional; leave place/date empty if unknown.

export type LensCategory = 'Nature' | 'Structure' | 'Historic' | 'Street';

export type LensPhoto = {
  src: string;
  width: number;
  height: number;
  title: string;
  category: LensCategory;
  place?: string;
  date?: string;
  story?: string;
};

export const lensCategories: LensCategory[] = ['Nature', 'Structure', 'Historic', 'Street'];

export const lensPhotos: LensPhoto[] = [
  {
    src: '/lens/church-at-night.jpg',
    width: 1351,
    height: 2400,
    title: 'Twin Towers After Dark',
    category: 'Historic',
  },
  {
    src: '/lens/mural-damien-mitchell.jpg',
    width: 2400,
    height: 2400,
    title: 'A Face on the Brick',
    category: 'Street',
    story: 'A mural by Damien Mitchell, photographed on a winter evening.',
  },
  {
    src: '/lens/stata-center-mit.jpg',
    width: 1512,
    height: 2016,
    title: 'Stata Center',
    category: 'Structure',
    place: 'MIT, Cambridge, Massachusetts',
  },
  {
    src: '/lens/harvard-yard-red-brick.jpg',
    width: 2016,
    height: 1512,
    title: 'Red Brick and Gables',
    category: 'Historic',
    place: 'Harvard University, Cambridge, Massachusetts',
  },
  {
    src: '/lens/chicago-lakefront-skyline.jpg',
    width: 2016,
    height: 1512,
    title: 'Skyline Across the Lake',
    category: 'Nature',
    place: 'Lake Michigan, Chicago, Illinois',
  },
  {
    src: '/lens/gary-welcome.jpg',
    width: 2016,
    height: 1512,
    title: 'Welcome to Gary',
    category: 'Historic',
    place: 'Gary, Indiana',
  },
  {
    src: '/lens/highway-sunset.jpg',
    width: 2016,
    height: 1512,
    title: 'Sunset on the Highway',
    category: 'Nature',
  },
  {
    src: '/lens/night-facades.jpg',
    width: 2016,
    height: 1512,
    title: 'Old Brick, New Glass',
    category: 'Structure',
  },
  {
    src: '/lens/tracks-under-the-building.jpg',
    width: 1512,
    height: 2016,
    title: 'Tracks Under the Building',
    category: 'Structure',
  },
  {
    src: '/lens/cambridge-rooftop-smokestack.jpg',
    width: 2016,
    height: 1512,
    title: 'Rooftops and a Smokestack',
    category: 'Structure',
  },
  {
    src: '/lens/monochrome-facade.jpg',
    width: 2400,
    height: 2400,
    title: 'Lines in Monochrome',
    category: 'Structure',
  },
  {
    src: '/lens/snowy-street.jpg',
    width: 2400,
    height: 1774,
    title: 'Snow Day',
    category: 'Street',
  },
  {
    src: '/lens/snowfall-backyard.jpg',
    width: 2016,
    height: 1512,
    title: 'After the Snowfall',
    category: 'Nature',
  },
  {
    src: '/lens/pumpkin-in-the-grass.jpg',
    width: 1512,
    height: 2016,
    title: 'Pumpkin in the Grass',
    category: 'Nature',
  },
];
