// User Types
export type UserRole = "afrigoals_admin" | "league" | "club_manager";

export interface User {
  id: number;
  uuid: string;
  email: string;
  role: UserRole;
  club_id?: number | null;
  club?: Club | null;
  league_id: number;
  league?: League;
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
}

export interface CreateUserRequest {
  email: string;
  password: string;
  role: UserRole;
  club_id?: number | null;
  league_id: number;
}

export interface UpdateUserRequest {
  email?: string;
  password?: string;
  role?: UserRole;
  club_id?: number | null;
  league_id?: number;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  message: string;
  token: string;
  user: User;
}

export interface RegisterRequest {
  email: string;
  password: string;
  role: UserRole;
  league_name?: string; // Only for league admins
  club_name?: string; // Only for club managers
  country?: string; // Only for league admins
}

export interface AuthResponse {
  success: boolean;
  data: {
    user: User;
    token: string;
  };
}

// League Types
export interface League {
  id: number;
  uuid: string;
  name: string;
  country: string;
  description: string;
  clubs?: Club[];
  users?: User[];
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
}

export interface CreateLeagueRequest {
  name: string;
  country: string;
  description: string;
}

export interface UpdateLeagueRequest {
  name?: string;
  country?: string;
  description?: string;
}

export interface LeagueStatistics {
  league_id: number;
  description: string;
  league_name: string;
  player_count: number;
  club_count: number;
  user_count: number;
  country: string;
}

// Club Types
export interface Club {
  id: number;
  uuid: string;
  name: string;
  players?: Player[];
  leagues?: League[];
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
}

export interface CreateClubRequest {
  name: string;
}

export interface UpdateClubRequest {
  name?: string;
}

export interface ClubStatistics {
  total_players: number;
  total_matches: number;
  total_wins: number;
  total_losses: number;
  total_draws: number;
  goals_scored: number;
  goals_conceded: number;
}

export interface AssignPlayerRequest {
  player_id: number;
  club_id: number;
}

export interface CreateAndAssignPlayerRequest {
  club_id: number;
  name: string;
  jersey_number: number;
  position: string;
  date_of_birth: string;
  nationality: string;
  photo_url?: string;
}

// Player Types
export interface Player {
  id: number;
  uuid: string;
  club_id: number;
  club?: Club;
  name: string;
  jersey_number: number;
  position: string;
  photo_url?: string | null;
  date_of_birth: string;
  nationality: string;
  stats?: PlayerStats;
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
}

export interface CreatePlayerRequest {
  club_id: number;
  name: string;
  jersey_number: number;
  position: string;
  date_of_birth: string;
  nationality: string;
  photo_url?: string;
}

export interface UpdatePlayerRequest {
  club_id?: number;
  name?: string;
  jersey_number?: number;
  position?: string;
  date_of_birth?: string;
  nationality?: string;
  photo_url?: string;
}

export interface TransferPlayerRequest {
  player_id: number;
  from_club_id: number;
  to_club_id: number;
}

// Player Stats Types
export interface PlayerStats {
  id: number;
  uuid: string;
  player_id: number;
  goals: number;
  assists: number;
  matches: number;
  minutes: number;
  yellow_cards: number;
  red_cards: number;
  shots: number;
  passes: number;
  tackles: number;
  saves?: number | null;
  clean_sheets?: number | null;
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
}

// Match Types
export interface Match {
  id: number;
  uuid: string;
  home_club_id: number;
  away_club_id: number;
  date: string;
  score_home?: number | null;
  score_away?: number | null;
  formations?: Formation[];
  events?: MatchEvent[];
  home_club?: Club;
  away_club?: Club;
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
}

export interface CreateMatchRequest {
  home_club_id: number;
  away_club_id: number;
  date: string;
}

export interface UpdateMatchRequest {
  home_club_id?: number;
  away_club_id?: number;
  date?: string;
  score_home?: number | null;
  score_away?: number | null;
}

export interface MatchSummary {
  match: Match;
  home_club: Club;
  away_club: Club;
  events: MatchEvent[];
  formations: Formation[];
}

// Formation Types
export interface Formation {
  id: number;
  uuid: string;
  match_id: number;
  club_id: number;
  formation: string;
  lineup?: LineupPlayer[];
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
}

export interface SetFormationRequest {
  match_id: number;
  club_id: number;
  formation: string;
  lineup: LineupPlayerInput[];
}

// Lineup Player Types
export interface LineupPlayer {
  id: number;
  uuid: string;
  formation_id: number;
  player_id: number;
  name: string;
  jersey_number: number;
  position: string;
  x: number;
  y: number;
  player?: Player;
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
}

export interface LineupPlayerInput {
  player_id: number;
  name: string;
  jersey_number: number;
  position: string;
  x: number;
  y: number;
}

// Match Event Types
export interface MatchEvent {
  id: number;
  uuid: string;
  match_id: number;
  minute: number;
  type: string;
  team?: string | null;
  description: string;
  player?: string | null;
  jersey_number?: number | null;
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
}

export interface CreateMatchEventRequest {
  match_id: number;
  minute: number;
  type: string;
  team?: string;
  description: string;
  player?: string;
  jersey_number?: number;
}

export interface UpdateMatchEventRequest {
  minute?: number;
  type?: string;
  team?: string;
  description?: string;
  player?: string;
  jersey_number?: number;
}

// Article Types
export interface Article {
  id: number;
  uuid: string;
  author_id: number;
  author_name: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  featured_image: string;
  category: string;
  published: boolean;
  published_at?: string | null;
  tags?: ArticleTag[];
  read_time: string;
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
}

export interface ArticleTag {
  id: number;
  uuid: string;
  article_id: number;
  tag: string;
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
}

export interface CreateArticleRequest {
  title: string;
  content: string;
  excerpt: string;
  featured_image: string;
  category: string;
  tags?: string[];
}

export interface UpdateArticleRequest {
  title?: string;
  content?: string;
  excerpt?: string;
  featured_image?: string;
  category?: string;
  published?: boolean;
  tags?: string[];
}

// Generic API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface ApiError {
  error: string;
  message: string;
  details?: any;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
}

// Club-League Association
export interface AddClubToLeagueRequest {
  club_id: number;
  league_id: number;
}

export interface RemoveClubFromLeagueRequest {
  club_id: number;
  league_id: number;
}
