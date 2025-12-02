// Enhanced mock data for match details, formations, and player statistics

export interface Formation {
  match_id: string;
  club_id: string;
  formation: string;
  lineup: {
    player_id: string;
    name: string;
    jersey_number: number;
    position: string;
    x: number; // Position on field (0-100%)
    y: number; // Position on field (0-100%)
  }[];
}

export interface PlayerEnhanced {
  id: string;
  club_id: string;
  name: string;
  jersey_number: number;
  position: string;
  photo_url?: string;
  date_of_birth: string;
  nationality: string;
  stats: {
    appearances: number;
    matches: number;
    goals: number;
    assists: number;
    yellow_cards: number;
    red_cards: number;
    minutes_played: number;
    minutes: number;
    shots: number;
    shots_on_target: number;
    pass_accuracy: number;
    passes: number;
    tackles: number;
    interceptions: number;
    saves?: number;
    clean_sheets?: number;
  };
}

export interface MatchEvent {
  match_id: string;
  events: {
    minute: number;
    type: "goal" | "yellow_card" | "red_card" | "substitution" | "penalty";
    team: "home" | "away";
    player_name: string;
    description: string;
  }[];
}

// Formations for Match 1: Vipers SC vs UPDF FC
export const mockFormations: Formation[] = [
  {
    match_id: "1",
    club_id: "1", // Vipers SC
    formation: "4-3-3",
    lineup: [
      {
        player_id: "1",
        name: "Mudekereza",
        jersey_number: 1,
        position: "GK",
        x: 50,
        y: 90,
      },
      {
        player_id: "2",
        name: "Dasyilva",
        jersey_number: 5,
        position: "RB",
        x: 75,
        y: 75,
      },
      {
        player_id: "3",
        name: "Luyima",
        jersey_number: 15,
        position: "CB",
        x: 60,
        y: 75,
      },
      {
        player_id: "4",
        name: "Torach",
        jersey_number: 30,
        position: "CB",
        x: 40,
        y: 75,
      },
      {
        player_id: "5",
        name: "Mukondane",
        jersey_number: 16,
        position: "LB",
        x: 25,
        y: 75,
      },
      {
        player_id: "6",
        name: "Youngman",
        jersey_number: 22,
        position: "CDM",
        x: 50,
        y: 55,
      },
      {
        player_id: "7",
        name: "Ssebaggala",
        jersey_number: 8,
        position: "CM",
        x: 35,
        y: 50,
      },
      {
        player_id: "8",
        name: "Watambala",
        jersey_number: 25,
        position: "CM",
        x: 65,
        y: 50,
      },
      {
        player_id: "9",
        name: "Usama",
        jersey_number: 27,
        position: "RW",
        x: 75,
        y: 30,
      },
      {
        player_id: "10",
        name: "Okello",
        jersey_number: 10,
        position: "ST",
        x: 50,
        y: 20,
      },
      {
        player_id: "11",
        name: "Yunus",
        jersey_number: 12,
        position: "LW",
        x: 25,
        y: 30,
      },
    ],
  },
  {
    match_id: "1",
    club_id: "6", // UPDF FC
    formation: "4-4-2",
    lineup: [
      {
        player_id: "52",
        name: "Goalkeeper",
        jersey_number: 1,
        position: "GK",
        x: 50,
        y: 10,
      },
      {
        player_id: "53",
        name: "Right Back",
        jersey_number: 2,
        position: "RB",
        x: 75,
        y: 25,
      },
      {
        player_id: "54",
        name: "Center Back",
        jersey_number: 5,
        position: "CB",
        x: 60,
        y: 25,
      },
      {
        player_id: "55",
        name: "Center Back",
        jersey_number: 4,
        position: "CB",
        x: 40,
        y: 25,
      },
      {
        player_id: "56",
        name: "Left Back",
        jersey_number: 3,
        position: "LB",
        x: 25,
        y: 25,
      },
      {
        player_id: "57",
        name: "Right Mid",
        jersey_number: 7,
        position: "RM",
        x: 75,
        y: 50,
      },
      {
        player_id: "58",
        name: "Center Mid",
        jersey_number: 6,
        position: "CM",
        x: 60,
        y: 50,
      },
      {
        player_id: "59",
        name: "Center Mid",
        jersey_number: 8,
        position: "CM",
        x: 40,
        y: 50,
      },
      {
        player_id: "60",
        name: "Left Mid",
        jersey_number: 11,
        position: "LM",
        x: 25,
        y: 50,
      },
      {
        player_id: "61",
        name: "Striker",
        jersey_number: 9,
        position: "ST",
        x: 40,
        y: 75,
      },
      {
        player_id: "62",
        name: "Striker",
        jersey_number: 10,
        position: "ST",
        x: 60,
        y: 75,
      },
    ],
  },
  // Match 2: NEC FC vs Vipers SC
  {
    match_id: "2",
    club_id: "5", // NEC FC
    formation: "4-2-3-1",
    lineup: [
      {
        player_id: "41",
        name: "Ssebwalunyo",
        jersey_number: 19,
        position: "GK",
        x: 50,
        y: 90,
      },
      {
        player_id: "42",
        name: "Kiyemba",
        jersey_number: 6,
        position: "RB",
        x: 75,
        y: 75,
      },
      {
        player_id: "43",
        name: "Kizza",
        jersey_number: 12,
        position: "CB",
        x: 60,
        y: 75,
      },
      {
        player_id: "44",
        name: "Buule",
        jersey_number: 3,
        position: "CB",
        x: 40,
        y: 75,
      },
      {
        player_id: "47",
        name: "Shabene",
        jersey_number: 5,
        position: "LB",
        x: 25,
        y: 75,
      },
      {
        player_id: "45",
        name: "Odongo",
        jersey_number: 17,
        position: "CDM",
        x: 60,
        y: 60,
      },
      {
        player_id: "46",
        name: "Ssentamu",
        jersey_number: 31,
        position: "CDM",
        x: 40,
        y: 60,
      },
      {
        player_id: "49",
        name: "Waibi",
        jersey_number: 11,
        position: "RAM",
        x: 70,
        y: 45,
      },
      {
        player_id: "48",
        name: "Dhata",
        jersey_number: 20,
        position: "CAM",
        x: 50,
        y: 40,
      },
      {
        player_id: "50",
        name: "Mugalu",
        jersey_number: 10,
        position: "LAM",
        x: 30,
        y: 45,
      },
      {
        player_id: "51",
        name: "Rwothomio",
        jersey_number: 9,
        position: "ST",
        x: 50,
        y: 20,
      },
    ],
  },
  {
    match_id: "2",
    club_id: "1", // Vipers SC
    formation: "4-3-3",
    lineup: [
      {
        player_id: "1",
        name: "Mudekereza",
        jersey_number: 1,
        position: "GK",
        x: 50,
        y: 10,
      },
      {
        player_id: "2",
        name: "Dasyilva",
        jersey_number: 5,
        position: "RB",
        x: 75,
        y: 25,
      },
      {
        player_id: "3",
        name: "Luyima",
        jersey_number: 15,
        position: "CB",
        x: 60,
        y: 25,
      },
      {
        player_id: "4",
        name: "Torach",
        jersey_number: 30,
        position: "CB",
        x: 40,
        y: 25,
      },
      {
        player_id: "5",
        name: "Mukondane",
        jersey_number: 16,
        position: "LB",
        x: 25,
        y: 25,
      },
      {
        player_id: "6",
        name: "Youngman",
        jersey_number: 22,
        position: "CDM",
        x: 50,
        y: 45,
      },
      {
        player_id: "7",
        name: "Ssebaggala",
        jersey_number: 8,
        position: "CM",
        x: 35,
        y: 50,
      },
      {
        player_id: "8",
        name: "Watambala",
        jersey_number: 25,
        position: "CM",
        x: 65,
        y: 50,
      },
      {
        player_id: "9",
        name: "Usama",
        jersey_number: 27,
        position: "RW",
        x: 75,
        y: 70,
      },
      {
        player_id: "10",
        name: "Okello",
        jersey_number: 10,
        position: "ST",
        x: 50,
        y: 80,
      },
      {
        player_id: "11",
        name: "Yunus",
        jersey_number: 12,
        position: "LW",
        x: 25,
        y: 70,
      },
    ],
  },
  // Match 4: KCCA FC vs SC Villa (completed)
  {
    match_id: "4",
    club_id: "2", // KCCA FC
    formation: "4-3-3",
    lineup: [
      {
        player_id: "63",
        name: "Goalkeeper",
        jersey_number: 1,
        position: "GK",
        x: 50,
        y: 90,
      },
      {
        player_id: "25",
        name: "Abdu",
        jersey_number: 2,
        position: "RB",
        x: 75,
        y: 75,
      },
      {
        player_id: "28",
        name: "Natayala",
        jersey_number: 4,
        position: "CB",
        x: 60,
        y: 75,
      },
      {
        player_id: "26",
        name: "Joel",
        jersey_number: 23,
        position: "CB",
        x: 40,
        y: 75,
      },
      {
        player_id: "64",
        name: "Left Back",
        jersey_number: 3,
        position: "LB",
        x: 25,
        y: 75,
      },
      {
        player_id: "23",
        name: "Lazaro",
        jersey_number: 12,
        position: "CM",
        x: 50,
        y: 55,
      },
      {
        player_id: "24",
        name: "Mugume",
        jersey_number: 10,
        position: "CM",
        x: 35,
        y: 50,
      },
      {
        player_id: "27",
        name: "Muronbane",
        jersey_number: 17,
        position: "CM",
        x: 65,
        y: 50,
      },
      {
        player_id: "29",
        name: "Ssebadduka",
        jersey_number: 11,
        position: "RW",
        x: 75,
        y: 30,
      },
      {
        player_id: "65",
        name: "Striker",
        jersey_number: 9,
        position: "ST",
        x: 50,
        y: 20,
      },
      {
        player_id: "66",
        name: "Left Wing",
        jersey_number: 7,
        position: "LW",
        x: 25,
        y: 30,
      },
    ],
  },
  {
    match_id: "4",
    club_id: "3", // SC Villa
    formation: "4-2-3-1",
    lineup: [
      {
        player_id: "67",
        name: "Goalkeeper",
        jersey_number: 1,
        position: "GK",
        x: 50,
        y: 10,
      },
      {
        player_id: "20",
        name: "Mpande",
        jersey_number: 5,
        position: "RB",
        x: 75,
        y: 25,
      },
      {
        player_id: "14",
        name: "Baraga",
        jersey_number: 27,
        position: "CB",
        x: 60,
        y: 25,
      },
      {
        player_id: "17",
        name: "Gemugera",
        jersey_number: 19,
        position: "CB",
        x: 40,
        y: 25,
      },
      {
        player_id: "68",
        name: "Left Back",
        jersey_number: 3,
        position: "LB",
        x: 25,
        y: 25,
      },
      {
        player_id: "21",
        name: "Ssemayange",
        jersey_number: 6,
        position: "CDM",
        x: 60,
        y: 40,
      },
      {
        player_id: "22",
        name: "Lwangabene",
        jersey_number: 8,
        position: "CDM",
        x: 40,
        y: 40,
      },
      {
        player_id: "13",
        name: "Mugisha",
        jersey_number: 26,
        position: "RAM",
        x: 70,
        y: 55,
      },
      {
        player_id: "15",
        name: "Musiru",
        jersey_number: 26,
        position: "CAM",
        x: 50,
        y: 60,
      },
      {
        player_id: "16",
        name: "Gemakulia",
        jersey_number: 22,
        position: "LAM",
        x: 30,
        y: 55,
      },
      {
        player_id: "12",
        name: "Luwagga",
        jersey_number: 23,
        position: "ST",
        x: 50,
        y: 75,
      },
    ],
  },
];

// Enhanced player statistics
export const mockPlayersEnhanced: PlayerEnhanced[] = [
  // Vipers SC Players
  {
    id: "1",
    club_id: "1",
    name: "Mudekereza",
    jersey_number: 1,
    position: "Goalkeeper",
    date_of_birth: "1995-05-10",
    nationality: "Uganda",
    stats: {
      appearances: 28,
      matches: 28,
      goals: 0,
      assists: 0,
      yellow_cards: 2,
      red_cards: 0,
      minutes_played: 2520,
      minutes: 2520,
      shots: 0,
      shots_on_target: 0,
      pass_accuracy: 72,
      passes: 680,
      tackles: 0,
      interceptions: 8,
      saves: 82,
      clean_sheets: 14,
    },
  },
  {
    id: "2",
    club_id: "1",
    name: "Dasyilva",
    jersey_number: 5,
    position: "Defender",
    date_of_birth: "1996-03-15",
    nationality: "Uganda",
    stats: {
      appearances: 26,
      matches: 26,
      goals: 2,
      assists: 3,
      yellow_cards: 5,
      red_cards: 0,
      minutes_played: 2340,
      minutes: 2340,
      shots: 8,
      shots_on_target: 3,
      pass_accuracy: 84,
      passes: 1560,
      tackles: 52,
      interceptions: 38,
    },
  },
  {
    id: "10",
    club_id: "1",
    name: "Okello",
    jersey_number: 10,
    position: "Forward",
    date_of_birth: "1997-07-25",
    nationality: "Uganda",
    stats: {
      appearances: 27,
      matches: 27,
      goals: 12,
      assists: 7,
      yellow_cards: 3,
      red_cards: 0,
      minutes_played: 2430,
      minutes: 2430,
      shots: 68,
      shots_on_target: 32,
      pass_accuracy: 78,
      passes: 945,
      tackles: 18,
      interceptions: 12,
    },
  },
  {
    id: "11",
    club_id: "1",
    name: "Yunus",
    jersey_number: 12,
    position: "Forward",
    date_of_birth: "1998-12-08",
    nationality: "Uganda",
    stats: {
      appearances: 25,
      matches: 25,
      goals: 9,
      assists: 5,
      yellow_cards: 2,
      red_cards: 0,
      minutes_played: 2100,
      minutes: 2100,
      shots: 52,
      shots_on_target: 24,
      pass_accuracy: 76,
      passes: 780,
      tackles: 15,
      interceptions: 10,
    },
  },
  {
    id: "7",
    club_id: "1",
    name: "Ssebaggala",
    jersey_number: 8,
    position: "Midfielder",
    date_of_birth: "1997-04-12",
    nationality: "Uganda",
    stats: {
      appearances: 28,
      matches: 28,
      goals: 4,
      assists: 8,
      yellow_cards: 4,
      red_cards: 0,
      minutes_played: 2520,
      minutes: 2520,
      shots: 28,
      shots_on_target: 12,
      pass_accuracy: 86,
      passes: 2160,
      tackles: 42,
      interceptions: 35,
    },
  },
  // NEC FC Players
  {
    id: "51",
    club_id: "5",
    name: "Cromwell Rwothomio",
    jersey_number: 9,
    position: "Forward",
    date_of_birth: "1998-05-18",
    nationality: "Uganda",
    stats: {
      appearances: 26,
      matches: 26,
      goals: 10,
      assists: 5,
      yellow_cards: 2,
      red_cards: 0,
      minutes_played: 2280,
      minutes: 2280,
      shots: 58,
      shots_on_target: 28,
      pass_accuracy: 74,
      passes: 820,
      tackles: 16,
      interceptions: 8,
    },
  },
  {
    id: "50",
    club_id: "5",
    name: "Allan Mugalu",
    jersey_number: 10,
    position: "Forward",
    date_of_birth: "1996-10-22",
    nationality: "Uganda",
    stats: {
      appearances: 27,
      matches: 27,
      goals: 10,
      assists: 5,
      yellow_cards: 3,
      red_cards: 0,
      minutes_played: 2430,
      minutes: 2430,
      shots: 62,
      shots_on_target: 30,
      pass_accuracy: 76,
      passes: 890,
      tackles: 14,
      interceptions: 10,
    },
  },
  {
    id: "41",
    club_id: "5",
    name: "Hannington Ssebwalunyo",
    jersey_number: 19,
    position: "Goalkeeper",
    date_of_birth: "1994-06-15",
    nationality: "Uganda",
    stats: {
      appearances: 25,
      matches: 25,
      goals: 0,
      assists: 0,
      yellow_cards: 1,
      red_cards: 0,
      minutes_played: 2250,
      minutes: 2250,
      shots: 0,
      shots_on_target: 0,
      pass_accuracy: 68,
      passes: 620,
      tackles: 0,
      interceptions: 6,
      saves: 76,
      clean_sheets: 11,
    },
  },
  // KCCA FC Players
  {
    id: "24",
    club_id: "2",
    name: "Ashraf Mugume",
    jersey_number: 10,
    position: "Midfielder",
    date_of_birth: "1996-04-20",
    nationality: "Uganda",
    stats: {
      appearances: 26,
      matches: 26,
      goals: 8,
      assists: 9,
      yellow_cards: 3,
      red_cards: 0,
      minutes_played: 2340,
      minutes: 2340,
      shots: 45,
      shots_on_target: 20,
      pass_accuracy: 85,
      passes: 1980,
      tackles: 38,
      interceptions: 28,
    },
  },
  {
    id: "27",
    club_id: "2",
    name: "Muronbane",
    jersey_number: 17,
    position: "Forward",
    date_of_birth: "1999-06-25",
    nationality: "Uganda",
    stats: {
      appearances: 24,
      matches: 24,
      goals: 7,
      assists: 4,
      yellow_cards: 2,
      red_cards: 0,
      minutes_played: 2040,
      minutes: 2040,
      shots: 38,
      shots_on_target: 18,
      pass_accuracy: 73,
      passes: 680,
      tackles: 12,
      interceptions: 8,
    },
  },
  // SC Villa Players
  {
    id: "12",
    club_id: "3",
    name: "David Luwagga",
    jersey_number: 23,
    position: "Forward",
    date_of_birth: "1996-04-15",
    nationality: "Uganda",
    stats: {
      appearances: 25,
      matches: 25,
      goals: 9,
      assists: 4,
      yellow_cards: 3,
      red_cards: 0,
      minutes_played: 2180,
      minutes: 2180,
      shots: 48,
      shots_on_target: 22,
      pass_accuracy: 72,
      passes: 720,
      tackles: 14,
      interceptions: 9,
    },
  },
];

export interface ArticleDetailed {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  author: string;
  author_id: string;
  featured_image?: string;
  category: string;
  published_at: string;
  read_time: string;
  tags: string[];
}

// Detailed Articles with player mentions
export const mockArticlesDetailed: ArticleDetailed[] = [
  {
    id: "1",
    slug: "kcca-fc-victory-sc-villa",
    title: "KCCA FC Secure Crucial Victory Over SC Villa",
    excerpt:
      "KCCA FC defeated SC Villa 2-1 at MTN Omondi Stadium in a thrilling encounter.",
    content:
      "KCCA FC maintained their impressive form with a hard-fought 2-1 victory over rivals SC Villa at MTN Omondi Stadium. The Kasasiro Boys dominated possession throughout the match, with goals from Ashraf Mugume and Muronbane securing all three points. SC Villa pulled one back through David Luwagga but couldn't find an equalizer despite late pressure. Mugume was particularly impressive, controlling the midfield and scoring a stunning goal from outside the box. The win keeps KCCA FC in contention for the league title as the season enters its crucial phase. Muronbane's winning goal came from a well-worked corner routine, showcasing the team's tactical preparation.",
    author: "James Mukasa",
    author_id: "1",
    featured_image:
      "https://images.pexels.com/photos/1618200/pexels-photo-1618200.jpeg?auto=compress&cs=tinysrgb&w=800",
    category: "match_report",
    published_at: "2024-11-28T19:00:00Z",
    read_time: "5 min read",
    tags: [
      "KCCA FC",
      "SC Villa",
      "Match Report",
      "Ashraf Mugume",
      "David Luwagga",
    ],
  },
  {
    id: "2",
    slug: "vipers-squad-nec-fc",
    title: "Vipers SC Announce Squad for NEC FC Showdown",
    excerpt: "Vipers SC name strong squad ahead of crucial NEC FC fixture.",
    content:
      "Vipers SC head coach has named a strong 18-man squad for Thursday's crucial StarTimes Uganda Premier League clash against NEC FC at MTN Omondi Stadium. The Venoms will be looking to maintain their winning streak with key players Okello, Yunus, and Ssebaggala all included in the matchday squad. The starting XI features goalkeeper Mudekereza, with a solid defensive line and a creative midfield. Okello has been in exceptional form this season, scoring 12 goals and providing 7 assists, making him one of the league's top performers. Yunus has also contributed significantly with 9 goals. Coach expressed confidence in the team's preparation and expects a tough battle against a resurgent NEC side led by dangerous forward Cromwell Rwothomio.",
    author: "Sarah Namukasa",
    author_id: "2",
    featured_image:
      "https://images.pexels.com/photos/3621104/pexels-photo-3621104.jpeg?auto=compress&cs=tinysrgb&w=800",
    category: "news",
    published_at: "2025-12-04T12:00:00Z",
    read_time: "4 min read",
    tags: ["Vipers SC", "Team News", "Okello", "Yunus", "Ssebaggala"],
  },
  {
    id: "3",
    slug: "cromwell-rwothomio-profile",
    title: "Cromwell Rwothomio: NEC's Rising Star",
    excerpt:
      "Profile on NEC FC's young forward making waves in Ugandan football.",
    content:
      "At just 26 years old, Cromwell Rwothomio has become one of the most exciting prospects in the StarTimes Uganda Premier League. The NEC FC forward has scored 10 goals this season, showcasing exceptional pace, technical ability, and clinical finishing. His performances have caught the attention of scouts from bigger clubs, but Rwothomio remains focused on helping NEC achieve their objectives this season. Playing alongside Allan Mugalu, who has also scored 10 goals, Rwothomio forms one of the league's most lethal attacking partnerships. Coach praises his work ethic and dedication, calling him a role model for young players across Uganda. His ability to create chances and score crucial goals has been instrumental in NEC's strong campaign this season.",
    author: "Peter Ssemwanga",
    author_id: "3",
    featured_image:
      "https://images.pexels.com/photos/3621104/pexels-photo-3621104.jpeg?auto=compress&cs=tinysrgb&w=800",
    category: "player_profile",
    published_at: "2025-11-29T09:00:00Z",
    read_time: "6 min read",
    tags: ["NEC FC", "Player Profile", "Cromwell Rwothomio", "Allan Mugalu"],
  },
  {
    id: "4",
    slug: "okello-vipers-star-performer",
    title: "Okello: The Engine Behind Vipers' Success",
    excerpt:
      "How Vipers SC's number 10 has become the league's most influential player.",
    content:
      "With 12 goals and 7 assists this season, Okello has established himself as the heartbeat of Vipers SC's attacking play. The talented forward combines technical brilliance with tactical intelligence, making him nearly impossible to defend against. His partnership with Yunus and Ssebaggala in the Vipers attack has been devastating for opposition defenses. Okello's ability to drop deep, link play, and then burst into the box has added a new dimension to Vipers' game. At 27 years old, he's in the prime of his career and showing no signs of slowing down. His performance against UPDF FC, where he scored the opening goal, was another example of his importance to the team. With 68 shots this season and a pass accuracy of 78%, Okello's statistics speak for themselves.",
    author: "James Mukasa",
    author_id: "1",
    featured_image:
      "https://images.pexels.com/photos/274422/pexels-photo-274422.jpeg?auto=compress&cs=tinysrgb&w=800",
    category: "analysis",
    published_at: "2025-11-30T14:00:00Z",
    read_time: "7 min read",
    tags: ["Vipers SC", "Okello", "Analysis", "Top Scorer"],
  },
  {
    id: "5",
    slug: "mugume-kcca-midfield-maestro",
    title: "Ashraf Mugume: KCCA's Midfield Maestro",
    excerpt:
      "The KCCA midfielder who's pulling the strings in Uganda's top league.",
    content:
      "Ashraf Mugume has been the creative force behind KCCA FC's impressive season, combining 8 goals with 9 assists to become one of the league's most complete midfielders. His vision, passing range, and ability to arrive late in the box make him a constant threat. Against SC Villa, Mugume showcased all these qualities, scoring a spectacular long-range goal and controlling the tempo of the match. With a pass accuracy of 85%, he's also one of the most reliable distributors in the league. At 28 years old, Mugume has developed into a true leader for KCCA, and his performances alongside Muronbane and Lazaro have given the team a solid midfield foundation. His 38 tackles and 28 interceptions also highlight his defensive contribution.",
    author: "Sarah Namukasa",
    author_id: "2",
    featured_image:
      "https://images.pexels.com/photos/1618200/pexels-photo-1618200.jpeg?auto=compress&cs=tinysrgb&w=800",
    category: "player_profile",
    published_at: "2025-11-27T10:00:00Z",
    read_time: "5 min read",
    tags: ["KCCA FC", "Ashraf Mugume", "Midfield", "Player Profile"],
  },
  {
    id: "6",
    slug: "yunus-vipers-versatile-forward",
    title: "Yunus: The Versatile Forward Lighting Up the UPL",
    excerpt:
      "How Vipers' number 12 has become an indispensable part of their attack.",
    content:
      "Yunus has been a revelation for Vipers SC this season, scoring 9 goals and providing 5 assists while operating across the forward line. His versatility allows him to play on either wing or through the center, giving coach tactical flexibility. The 26-year-old's movement off the ball and ability to find space in crowded areas has made him a nightmare for defenders. Playing alongside Okello and supported by Ssebaggala's creative passing, Yunus has flourished in Vipers' fluid attacking system. His 52 shots this season demonstrate his willingness to get into scoring positions, and with 24 shots on target, his accuracy is impressive. Beyond the numbers, Yunus' work rate and pressing from the front have been crucial to Vipers' high-energy style.",
    author: "Peter Ssemwanga",
    author_id: "3",
    featured_image:
      "https://images.pexels.com/photos/3621104/pexels-photo-3621104.jpeg?auto=compress&cs=tinysrgb&w=800",
    category: "player_profile",
    published_at: "2025-11-26T11:00:00Z",
    read_time: "5 min read",
    tags: ["Vipers SC", "Yunus", "Forward", "Player Profile"],
  },
  {
    id: "7",
    slug: "luwagga-sc-villa-talisman",
    title: "David Luwagga: SC Villa's Goal Machine",
    excerpt:
      "The forward keeping SC Villa's title hopes alive with crucial goals.",
    content:
      "David Luwagga has been SC Villa's most reliable source of goals this season, finding the net 9 times and adding 4 assists. The 28-year-old striker's physical presence and clinical finishing make him a constant threat in the box. Despite SC Villa's 2-1 loss to KCCA FC, Luwagga's goal showcased his predatory instincts, pouncing on a defensive error to score. Playing in a 4-2-3-1 formation with Ibrahim Mugisha, Hassan Musiru, and Aslam Gemakulia providing support, Luwagga has the quality service to maximize his scoring potential. His 48 shots and 22 shots on target demonstrate his positioning and decision-making in the final third. With the season entering its crucial phase, SC Villa will be relying heavily on Luwagga to fire them towards silverware.",
    author: "James Mukasa",
    author_id: "1",
    featured_image:
      "https://images.pexels.com/photos/274422/pexels-photo-274422.jpeg?auto=compress&cs=tinysrgb&w=800",
    category: "player_profile",
    published_at: "2025-11-25T13:00:00Z",
    read_time: "5 min read",
    tags: ["SC Villa", "David Luwagga", "Striker", "Player Profile"],
  },
  {
    id: "8",
    slug: "ssebaggala-vipers-creative-force",
    title: "Ssebaggala: The Unsung Hero of Vipers' Midfield",
    excerpt:
      "How Vipers' number 8 has become the team's most important playmaker.",
    content:
      "While Okello and Yunus grab the headlines with their goals, Ssebaggala quietly orchestrates Vipers SC's attacks from midfield. With 4 goals and 8 assists this season, the 27-year-old midfielder has been instrumental in Vipers' success. His pass accuracy of 86% is among the best in the league, and his ability to control tempo and find key passes has elevated Vipers' entire team. Ssebaggala's 42 tackles and 35 interceptions also highlight his defensive work, making him a complete midfielder. Playing alongside Watambala and Youngman, Ssebaggala provides the perfect balance of creativity and industry. His vision and technical ability allow Vipers to transition quickly from defense to attack, and his set-piece delivery has created numerous scoring opportunities.",
    author: "Sarah Namukasa",
    author_id: "2",
    featured_image:
      "https://images.pexels.com/photos/1618200/pexels-photo-1618200.jpeg?auto=compress&cs=tinysrgb&w=800",
    category: "analysis",
    published_at: "2025-11-24T15:00:00Z",
    read_time: "6 min read",
    tags: ["Vipers SC", "Ssebaggala", "Midfield", "Playmaker"],
  },
  {
    id: "9",
    slug: "mugalu-nec-clinical-finisher",
    title: "Allan Mugalu: NEC's Clinical Finisher",
    excerpt:
      "The forward who's been quietly matching the league's top scorers.",
    content:
      "Allan Mugalu has been a revelation for NEC FC this season, matching Cromwell Rwothomio's goal tally with 10 strikes of his own. The 28-year-old's intelligent movement and composure in front of goal have made him one of the league's most reliable finishers. With 62 shots and 30 on target, Mugalu's conversion rate is impressive. Playing in a 4-2-3-1 formation that sees him as the focal point of attack, Mugalu benefits from the creative support of Charles Moses Waibi and Joseph Dhata. His partnership with Rwothomio has given NEC one of the most feared attacks in the league. At 2430 minutes played across 27 appearances, Mugalu has been remarkably consistent, and his 5 assists show he's not just a goalscorer but also a team player who can create for others.",
    author: "Peter Ssemwanga",
    author_id: "3",
    featured_image:
      "https://images.pexels.com/photos/3621104/pexels-photo-3621104.jpeg?auto=compress&cs=tinysrgb&w=800",
    category: "player_profile",
    published_at: "2025-11-23T12:00:00Z",
    read_time: "5 min read",
    tags: ["NEC FC", "Allan Mugalu", "Striker", "Top Scorer"],
  },
  {
    id: "10",
    slug: "mudekereza-vipers-reliable-guardian",
    title: "Mudekereza: The Guardian of Vipers' Goal",
    excerpt:
      "How Vipers' number 1 has become the league's most dependable keeper.",
    content:
      "While Vipers SC's attacking prowess gets most of the attention, goalkeeper Mudekereza has been equally crucial to their success. The 29-year-old has started all 28 matches this season, playing every single minute (2520 total) and demonstrating remarkable consistency. His positioning, shot-stopping ability, and command of the penalty area have given Vipers a solid foundation. With a pass accuracy of 72%, Mudekereza is also comfortable with the ball at his feet, helping Vipers play out from the back. His 8 interceptions show his ability to read the game and sweep behind the defensive line. Protected by Dasyilva, Luyima, Torach, and Mukondane, Mudekereza forms the last line of a well-organized defensive unit. His experience and leadership have been invaluable in pressure situations.",
    author: "James Mukasa",
    author_id: "1",
    featured_image:
      "https://images.pexels.com/photos/274422/pexels-photo-274422.jpeg?auto=compress&cs=tinysrgb&w=800",
    category: "player_profile",
    published_at: "2025-11-22T14:00:00Z",
    read_time: "5 min read",
    tags: ["Vipers SC", "Mudekereza", "Goalkeeper", "Defense"],
  },
];

// Match Events
export const mockMatchEvents: MatchEvent[] = [
  {
    match_id: "1",
    events: [
      {
        minute: 1,
        type: "goal",
        team: "home",
        player_name: "Okello",
        description: "Okello scores the opening goal with a brilliant finish!",
      },
      {
        minute: 23,
        type: "yellow_card",
        team: "away",
        player_name: "Defender",
        description: "Yellow card for a tactical foul",
      },
      {
        minute: 45,
        type: "substitution",
        team: "away",
        player_name: "Striker → Forward",
        description: "Tactical substitution at halftime",
      },
      {
        minute: 67,
        type: "yellow_card",
        team: "home",
        player_name: "Watambala",
        description: "Booked for dissent",
      },
    ],
  },
  {
    match_id: "2",
    events: [],
  },
  {
    match_id: "4",
    events: [
      {
        minute: 15,
        type: "goal",
        team: "home",
        player_name: "Ashraf Mugume",
        description:
          "Mugume opens the scoring with a powerful shot from outside the box!",
      },
      {
        minute: 28,
        type: "yellow_card",
        team: "away",
        player_name: "Baraga",
        description: "Yellow card for a late challenge",
      },
      {
        minute: 42,
        type: "goal",
        team: "away",
        player_name: "David Luwagga",
        description: "Luwagga equalizes with a close-range finish!",
      },
      {
        minute: 55,
        type: "substitution",
        team: "home",
        player_name: "Lazaro → Midfielder",
        description: "Fresh legs in midfield",
      },
      {
        minute: 72,
        type: "goal",
        team: "home",
        player_name: "Muronbane",
        description: "Muronbane scores the winner with a header!",
      },
      {
        minute: 85,
        type: "yellow_card",
        team: "away",
        player_name: "Mpande",
        description: "Cynical foul to stop a counter-attack",
      },
    ],
  },
];
