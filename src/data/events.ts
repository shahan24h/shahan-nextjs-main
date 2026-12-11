// Photo data for academic events, community engagement and hackathons.

export type EventItem = {
  image: string;
  title: string;
  activity: string;
  location?: string;
  date?: string;
};

export const academicEvents: EventItem[] = [
  {
    image: "/some-events/academic/sicss-chicago-2026.jpg",
    title: "SICSS-Chicago 2026",
    activity: "Summer Institute in Computational Social Science",
    location: "Chicago State University",
    date: "July 13–23, 2026",
  },
  {
    image:
      "/some-events/academic/mit-sdscon-2026.jpg",
    title: "SDSCon 2026 at MIT",
    activity: "Conference participation",
    location: "MIT, Cambridge, Massachusetts",
    date: "April 13, 2026",
  },
  {
    image:
      "/some-events/academic/montclair-student-research-symposium-2024.jpg",
    title: "2024 Student Research Symposium",
    activity:
      "Poster presentation on infant vaccination in Bangladesh and Pakistan",
    location: "Montclair State University",
    date: "2024",
  },
  {
    image:
      "/some-events/academic/cmu-ideas-paper-presentation-2026.jpg",
    title: "IDeaS Conference 2026",
    activity:
      "Paper presentation: Community Interventions and Cross-Platform Response",
    location: "Carnegie Mellon University",
    date: "October 12, 2026",
  },
  {
    image:
      "/some-events/academic/cmu-ideas-best-paper-award-2026.jpeg",
    title: "IDeaS Conference 2026",
    activity: "Best Paper Award",
    location: "Carnegie Mellon University",
    date: "October 14, 2026",
  },
];

export const communityEvents: EventItem[] = [
  {
    image:
      "/some-events/social/cornell-without-fear-book-event-2026.jpg",
    title: "Without Fear Book Event",
    activity:
      "Book discussion featuring Dr. Keisha N. Blain",
    location: "Cornell University",
    date: "February 11, 2026",
  },
  {
    image:
      "/some-events/social/ma-graduation-montclair-2024.jpg",
    title: "M.A. Graduation",
    activity:
      "Master of Arts in Social Research and Analysis",
    location: "Montclair State University",
    date: "May 13, 2024",
  },
  {
    image:
      "/some-events/social/sylhet-agricultural-university-program-2019.jpg",
    title: "Sylhet Agricultural University Program",
    activity: "Program introduction and organization",
    location: "Sylhet, Bangladesh",
    date: "November 7, 2019",
  },
  {
    image:
      "/some-events/social/school-python-scratch-program-2019.jpg",
    title: "Programming Education for School Students",
    activity:
      "Introduction to Python and Scratch programming",
    location: "Bangladesh",
    date: "June 16, 2019",
  },
  {
    image:
      "/some-events/social/student-to-startup-sust-2019.jpg",
    title: "Student to Startup",
    activity:
      "Program introduction and organization",
    location:
      "Shahjalal University of Science and Technology",
    date: "April 24, 2019",
  },
  {
    image:
      "/some-events/social/graphic-novel-talk-for-children-2019.jpg",
    title: "Graphic Novel Program for Children",
    activity: "Educational talk",
    location: "Bangladesh",
    date: "January 10, 2019",
  },
  {
    image:
      "/some-events/social/srdl-lab-youth-coordination-2018.jpg",
    title: "SRDL Lab Initiative",
    activity: "Youth coordination meeting",
    location: "Bangladesh",
    date: "November 3, 2018",
  },
  {
    image:
      "/some-events/social/teachers-programming-training-2018.jpg",
    title: "Basic Programming Training for Teachers",
    activity: "Training and instruction",
    location: "Bangladesh",
    date: "April 16, 2018",
  },
  {
    image:
      "/some-events/social/rural-schools-graphic-novel-program-2018.jpg",
    title: "Rural School Education Program",
    activity:
      "Graphic novels and introductory programming",
    location: "Bangladesh",
    date: "January 15, 2018",
  },
  {
    image:
      "/some-events/social/youth-award-organizational-meeting-2017.jpg",
    title: "Youth Award 2017",
    activity: "Organizational meeting",
    location: "Bangladesh",
    date: "June 17, 2017",
  },
  {
    image:
      "/some-events/social/youth-award-coordination-speech-2017.jpg",
    title: "Youth Award 2017",
    activity: "Divisional coordination speech",
    location: "Bangladesh",
    date: "June 13, 2017",
  },
  {
    image:
      "/some-events/social/national-childrens-programming-contest-2017.jpg",
    title: "National Children’s Programming Contest",
    activity: "Initiative presentation",
    location: "Bangladesh",
    date: "November 28, 2017",
  },
  {
    image:
      "/some-events/social/divisional-commissioner-lab-progress-2017.jpg",
    title: "Technology Lab Development",
    activity:
      "Progress report presented to the Divisional Commissioner",
    location: "Bangladesh",
    date: "August 8, 2017",
  },
  {
    image:
      "/some-events/social/student-association-opening-2017.jpg",
    title: "Student Association Program",
    activity: "Opening remarks",
    location: "Bangladesh",
    date: "July 21, 2017",
  },
  {
    image:
      "/some-events/social/cri-youth-coordination-meeting-2016.jpg",
    title: "CRI Youth Coordination Meeting",
    activity:
      "Program organization and coordination",
    location: "Bangladesh",
    date: "December 18, 2016",
  },
  {
    image:
      "/some-events/social/student-association-opening-2016.jpg",
    title: "Student Association Program",
    activity: "Opening remarks",
    location: "Bangladesh",
    date: "July 16, 2016",
  },
  {
    image:
      "/some-events/social/microsoft-service-engineering-training-2016.jpg",
    title: "Microsoft Service Engineering Training",
    activity:
      "Opening remarks and program organization",
    location: "Bangladesh",
    date: "April 23, 2016",
  },
  {
    image:
      "/some-events/social/bangladesh-ict-policy-presentation-2015.jpg",
    title: "ICT Policy Presentation",
    activity:
      "Presentation on Bangladesh’s early digital infrastructure",
    location: "Bangladesh",
    date: "November 9, 2015",
  },
  {
    image:
      "/some-events/social/national-math-olympiad-2015.jpg",
    title: "National Math Olympiad",
    activity: "Event organization",
    location: "Bangladesh",
    date: "August 28, 2015",
  },
  {
    image:
      "/some-events/social/meeting-with-dr-zafar-iqbal.jpg",
    title: "Meeting with Dr. Muhammad Zafar Iqbal",
    activity:
      "Discussion on collaboration with the Computer Society",
    location: "Bangladesh",
  },
  {
    image:
      "/some-events/social/mofa-bangladesh-talk.jpg",
    title: "Ministry of Foreign Affairs, Bangladesh",
    activity: "Talk and institutional engagement",
    location: "Bangladesh",
  },
];

export const featuredCommunityImages = new Set([
  "/some-events/social/cornell-without-fear-book-event-2026.jpg",
  "/some-events/social/ma-graduation-montclair-2024.jpg",
  "/some-events/social/teachers-programming-training-2018.jpg",
]);

export const featuredCommunityEvents = communityEvents.filter(
  (event) => featuredCommunityImages.has(event.image)
);

export const remainingCommunityEvents = communityEvents.filter(
  (event) => !featuredCommunityImages.has(event.image)
);

export type HackathonItem = EventItem & { position?: string };

export const hackathonPhotos: HackathonItem[] = [
  {
    image: "/hackathons/mit-policy-hackathon-2026-presenting.jpg",
    title: "MIT Policy Hackathon 2026",
    activity:
      "Team First Draft · F.L.T.R. (Farmers Linked To Research): Humanitarian Crisis Response",
    location: "Institute for Data, Systems, and Society (IDSS), MIT",
    date: "November 20–22, 2026",
  },
  {
    image: "/hackathons/mit-policy-hackathon-2026-team.jpg",
    title: "MIT Policy Hackathon 2026",
    activity: "Team First Draft working on the F.L.T.R. proposal",
    location: "Institute for Data, Systems, and Society (IDSS), MIT",
    date: "November 20–22, 2026",
  },
  {
    image: "/hackathons/mit-policy-hackathon-2026-group.jpg",
    title: "MIT Policy Hackathon 2026",
    activity: "Team First Draft at the MIT Policy Hackathon",
    location: "Institute for Data, Systems, and Society (IDSS), MIT",
    date: "November 20–22, 2026",
    position: "object-[center_35%]",
  },
];

// Photos shown in the home page timeline for now (strongest for PhD applications).
// Everything else stays above so it can be added back by listing its image here.
export const timelinePhotoSet = new Set([
  "/some-events/academic/cmu-ideas-best-paper-award-2026.jpeg",
  "/some-events/academic/cmu-ideas-paper-presentation-2026.jpg",
  "/some-events/academic/sicss-chicago-2026.jpg",
  "/hackathons/mit-policy-hackathon-2026-presenting.jpg",
  "/some-events/academic/montclair-student-research-symposium-2024.jpg",
  "/some-events/social/bangladesh-ict-policy-presentation-2015.jpg",
  "/some-events/social/teachers-programming-training-2018.jpg",
  "/some-events/social/school-python-scratch-program-2019.jpg",
]);

// Events listed first within their year, regardless of date.
export const pinnedEventTitles = new Set(["IDeaS Conference 2026"]);
