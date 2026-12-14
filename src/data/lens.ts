// Photos for the "Through My Lens" page (/lens).
//
// To add a photo: put the image in public/lens/ and add an entry below.
// Newest first. `story` is optional; leave place/date empty if unknown.

export type LensCategory = 'Nature' | 'Structure' | 'Historic' | 'Street' | 'Art';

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

export const lensCategories: LensCategory[] = ['Nature', 'Structure', 'Historic', 'Street', 'Art'];

export const lensPhotos: LensPhoto[] = [
  {
    src: '/lens/mural-live-like-lisa.jpg',
    width: 2016,
    height: 1512,
    title: 'Live Like Lisa',
    category: 'Art',
    story: 'A mural signed by Damien Mitchell, 2021.',
  },
  {
    src: '/lens/night-facades.jpg',
    width: 2016,
    height: 1512,
    title: 'Old Brick, New Glass',
    category: 'Structure',
  },
  {
    src: '/lens/pumpkin-in-the-grass.jpg',
    width: 1512,
    height: 2016,
    title: 'Pumpkin in the Grass',
    category: 'Nature',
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
    src: '/lens/harvard-yard-red-brick.jpg',
    width: 2016,
    height: 1512,
    title: 'Red Brick and Gables',
    category: 'Historic',
    place: 'Harvard University, Cambridge, Massachusetts',
  },
  {
    src: '/lens/tracks-under-the-building.jpg',
    width: 1512,
    height: 2016,
    title: 'Tracks Under the Building',
    category: 'Structure',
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
    src: '/lens/cambridge-rooftop-smokestack.jpg',
    width: 2016,
    height: 1512,
    title: 'Rooftops and a Smokestack',
    category: 'Structure',
  },
  {
    src: '/lens/snowfall-backyard.jpg',
    width: 2016,
    height: 1512,
    title: 'After the Snowfall',
    category: 'Nature',
  },
  {
    src: '/lens/paper-lamp.jpg',
    width: 1601,
    height: 2400,
    title: 'Paper Lamp',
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
    src: '/lens/monochrome-facade.jpg',
    width: 2400,
    height: 2400,
    title: 'Lines in Monochrome',
    category: 'Structure',
  },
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
    category: 'Art',
    story: 'A mural by Damien Mitchell, photographed on a winter evening.',
  },
  {
    src: '/lens/street-sunset-wires.jpg',
    width: 2400,
    height: 1350,
    title: 'Red Sky Over Main Street',
    category: 'Street',
  },
  {
    src: '/lens/summit-panorama.jpg',
    width: 2576,
    height: 966,
    title: 'From the Summit',
    category: 'Nature',
    place: 'Whiteface Mountain, Adirondacks, New York',
  },
  {
    src: '/lens/summit-castle.jpg',
    width: 2400,
    height: 1350,
    title: 'The Castle on the Ridge',
    category: 'Historic',
    place: 'Whiteface Mountain, Adirondacks, New York',
  },
  {
    src: '/lens/peak-through-the-pines.jpg',
    width: 2400,
    height: 1350,
    title: 'A Peak Through the Pines',
    category: 'Nature',
  },
  {
    src: '/lens/autumn-hillside.jpg',
    width: 2016,
    height: 1512,
    title: 'Autumn Hillside',
    category: 'Nature',
  },
  {
    src: '/lens/mosaic-portrait-painting.jpg',
    width: 2016,
    height: 1512,
    title: 'Mosaic Portrait',
    category: 'Art',
  },
  {
    src: '/lens/autumn-lake.jpg',
    width: 2400,
    height: 1350,
    title: 'Lake in Autumn',
    category: 'Nature',
  },
  {
    src: '/lens/evening-on-the-beach.jpg',
    width: 2016,
    height: 1512,
    title: 'Evening on the Beach',
    category: 'Nature',
  },
  {
    src: '/lens/projection-mapping-facade.jpg',
    width: 2016,
    height: 1512,
    title: 'Flowers on Stone',
    category: 'Art',
  },
  {
    src: '/lens/fog-and-factory.jpg',
    width: 2016,
    height: 1512,
    title: 'Morning Fog',
    category: 'Street',
  },
  {
    src: '/lens/suspension-bridge.jpg',
    width: 2016,
    height: 1512,
    title: 'Under the Cables',
    category: 'Structure',
  },
  {
    src: '/lens/golden-hour-skyline.jpg',
    width: 2016,
    height: 1512,
    title: 'Golden Hour Over the City',
    category: 'Nature',
  },
  {
    src: '/lens/lion-fighter-statue.jpg',
    width: 2400,
    height: 1350,
    title: 'The Lion Fighter',
    category: 'Historic',
    place: 'Philadelphia Museum of Art, Philadelphia, Pennsylvania',
  },
  {
    src: '/lens/philadelphia-museum-of-art.jpg',
    width: 2016,
    height: 1512,
    title: 'Philadelphia Museum of Art',
    category: 'Historic',
    place: 'Philadelphia, Pennsylvania',
  },
  {
    src: '/lens/schuylkill-navy-boathouse.jpg',
    width: 2016,
    height: 1512,
    title: 'Schuylkill Navy Boathouse',
    category: 'Historic',
    place: 'Boathouse Row, Philadelphia, Pennsylvania',
  },
  {
    src: '/lens/clock-dome-at-night.jpg',
    width: 2016,
    height: 1512,
    title: 'Clock Dome at Night',
    category: 'Historic',
  },
];
