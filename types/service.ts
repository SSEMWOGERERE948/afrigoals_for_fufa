// User Types
export type UserRole = "afrigoals_admin" | "league" | "club_manager";

export interface User {
  id: number;
  UUID: string;
  email: string;
  role: UserRole;
  club_id?: number | null;
  club?: Club | null;
  league_id: number;
  league?: League;
  CreatedAt: string;
  UpdatedAt: string;
  DeletedAt?: string | null;
}

export interface CreateUserRequest {
  Email: string;
  Password: string;
  Role: UserRole;
  ClubID?: number | null;
  LeagueID: number;
}

export interface UpdateUserRequest {
  Email?: string;
  Password?: string;
  Role?: UserRole;
  ClubID?: number | null;
  LeagueID?: number;
}

export interface LoginRequest {
  Email: string;
  Password: string;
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
  ID: number;
  UUID: string;
  Name: string;
  Country: string;
  Description: string;
  Clubs?: Club[];
  Users?: User[];
  CreatedAt: string;
  UpdatedAt: string;
  DeletedAt?: string | null;
}

export interface CreateLeagueRequest {
  Name: string;
  Country: string;
  Description: string;
}

export interface UpdateLeagueRequest {
  Name?: string;
  Country?: string;
  Description?: string;
}

export interface LeagueStatistics {
  league_id: number;
  description: string;
  league_name: string;
  player_count: number;
  club_count: number;
  user_count: number;
  country: number;
}

// Club Types
export interface Club {
  id: number;
  UUID: string;
  name: string;
  players?: Player[];
  leagues?: League[];
  CreatedAt: string;
  UpdatedAt: string;
  DeletedAt?: string | null;
}

export interface CreateClubRequest {
  Name: string;
}

export interface UpdateClubRequest {
  Name?: string;
}

export interface ClubStatistics {
  TotalPlayers: number;
  TotalMatches: number;
  TotalWins: number;
  TotalLosses: number;
  TotalDraws: number;
  GoalsScored: number;
  GoalsConceded: number;
}

export interface AssignPlayerRequest {
  PlayerID: number;
  ClubID: number;
}

export interface CreateAndAssignPlayerRequest {
  ClubID: number;
  Name: string;
  JerseyNumber: number;
  Position: string;
  DateOfBirth: string;
  Nationality: string;
  PhotoURL?: string;
}

// Player Types
export interface Player {
  ID: number;
  UUID: string;
  ClubID: number;
  Club?: Club;
  Name: string;
  JerseyNumber: number;
  Position: string;
  PhotoURL?: string | null;
  DateOfBirth: string;
  Nationality: string;
  Stats?: PlayerStats;
  CreatedAt: string;
  UpdatedAt: string;
  DeletedAt?: string | null;
}

export interface CreatePlayerRequest {
  ClubID: number;
  Name: string;
  JerseyNumber: number;
  Position: string;
  DateOfBirth: string;
  Nationality: string;
  PhotoURL?: string;
}

export interface UpdatePlayerRequest {
  ClubID?: number;
  Name?: string;
  JerseyNumber?: number;
  Position?: string;
  DateOfBirth?: string;
  Nationality?: string;
  PhotoURL?: string;
}

export interface TransferPlayerRequest {
  PlayerID: number;
  FromClubID: number;
  ToClubID: number;
}

// Player Stats Types
export interface PlayerStats {
  ID: number;
  UUID: string;
  PlayerID: number;
  Goals: number;
  Assists: number;
  Matches: number;
  Minutes: number;
  YellowCards: number;
  RedCards: number;
  Shots: number;
  Passes: number;
  Tackles: number;
  Saves?: number | null;
  CleanSheets?: number | null;
  CreatedAt: string;
  UpdatedAt: string;
  DeletedAt?: string | null;
}

// Match Types
export interface Match {
  ID: number;
  UUID: string;
  HomeClubID: number;
  AwayClubID: number;
  Date: string;
  ScoreHome?: number | null;
  ScoreAway?: number | null;
  Formations?: Formation[];
  Events?: MatchEvent[];
  CreatedAt: string;
  UpdatedAt: string;
  DeletedAt?: string | null;
}

export interface CreateMatchRequest {
  HomeClubID: number;
  AwayClubID: number;
  Date: string;
}

export interface UpdateMatchRequest {
  HomeClubID?: number;
  AwayClubID?: number;
  Date?: string;
  ScoreHome?: number | null;
  ScoreAway?: number | null;
}

export interface MatchSummary {
  Match: Match;
  HomeClub: Club;
  AwayClub: Club;
  Events: MatchEvent[];
  Formations: Formation[];
}

// Formation Types
export interface Formation {
  ID: number;
  UUID: string;
  MatchID: number;
  ClubID: number;
  Formation: string;
  Lineup?: LineupPlayer[];
  CreatedAt: string;
  UpdatedAt: string;
  DeletedAt?: string | null;
}

export interface SetFormationRequest {
  MatchID: number;
  ClubID: number;
  Formation: string;
  Lineup: LineupPlayerInput[];
}

// Lineup Player Types
export interface LineupPlayer {
  ID: number;
  UUID: string;
  FormationID: number;
  PlayerID: number;
  Name: string;
  JerseyNumber: number;
  Position: string;
  X: number;
  Y: number;
  CreatedAt: string;
  UpdatedAt: string;
  DeletedAt?: string | null;
}

export interface LineupPlayerInput {
  PlayerID: number;
  Name: string;
  JerseyNumber: number;
  Position: string;
  X: number;
  Y: number;
}

// Match Event Types
export interface MatchEvent {
  ID: number;
  UUID: string;
  MatchID: number;
  Minute: number;
  Type: string;
  Team?: string | null;
  Description: string;
  Player?: string | null;
  JerseyNumber?: number | null;
  CreatedAt: string;
  UpdatedAt: string;
  DeletedAt?: string | null;
}

export interface CreateMatchEventRequest {
  MatchID: number;
  Minute: number;
  Type: string;
  Team?: string;
  Description: string;
  Player?: string;
  JerseyNumber?: number;
}

export interface UpdateMatchEventRequest {
  Minute?: number;
  Type?: string;
  Team?: string;
  Description?: string;
  Player?: string;
  JerseyNumber?: number;
}

// Article Types
export interface Article {
  ID: number;
  UUID: string;
  AuthorID: number;
  AuthorName: string;
  Title: string;
  Slug: string;
  Content: string;
  Excerpt: string;
  FeaturedImage: string;
  Category: string;
  Published: boolean;
  PublishedAt?: string | null;
  Tags?: ArticleTag[];
  ReadTime: string;
  CreatedAt: string;
  UpdatedAt: string;
  DeletedAt?: string | null;
}

export interface ArticleTag {
  ID: number;
  UUID: string;
  ArticleID: number;
  Tag: string;
  CreatedAt: string;
  UpdatedAt: string;
  DeletedAt?: string | null;
}

export interface CreateArticleRequest {
  Title: string;
  Content: string;
  Excerpt: string;
  FeaturedImage: string;
  Category: string;
  Tags?: string[];
}

export interface UpdateArticleRequest {
  Title?: string;
  Content?: string;
  Excerpt?: string;
  FeaturedImage?: string;
  Category?: string;
  Published?: boolean;
  Tags?: string[];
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
    totalPages: number;
  };
}

// Club-League Association
export interface AddClubToLeagueRequest {
  club_id: number;
  league_id: number;
}

export interface RemoveClubFromLeagueRequest {
  ClubID: number;
  LeagueID: number;
}
