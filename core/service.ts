import { AxiosInstance } from "./baseURL";
import type {
  // Auth types
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  AuthResponse,
  User,

  // User types
  CreateUserRequest,
  UpdateUserRequest,
  UserRole,

  // League types
  League,
  CreateLeagueRequest,
  UpdateLeagueRequest,
  LeagueStatistics,
  AddClubToLeagueRequest,
  RemoveClubFromLeagueRequest,

  // Club types
  Club,
  CreateClubRequest,
  UpdateClubRequest,
  ClubStatistics,
  AssignPlayerRequest,
  CreateAndAssignPlayerRequest,

  // Player types
  Player,
  CreatePlayerRequest,
  UpdatePlayerRequest,
  TransferPlayerRequest,
  PlayerStats,

  // Match types
  Match,
  CreateMatchRequest,
  UpdateMatchRequest,
  MatchSummary,

  // Formation types
  Formation,
  SetFormationRequest,

  // Event types
  MatchEvent,
  CreateMatchEventRequest,
  UpdateMatchEventRequest,

  // Generic types
  ApiResponse,
  ApiError,
  PaginatedResponse,
  LineupPlayer,
  LineupPlayerInput,
} from "@/types/service";

export const register = async (
  data: RegisterRequest,
): Promise<AuthResponse> => {
  try {
    const response = await AxiosInstance.post<AuthResponse>(
      "/api/v1/auth/register",
      data,
    );
    return response.data;
  } catch (error: any) {
    console.error("Registration failed:", error);
    throw error;
  }
};

export const login = async (data: LoginRequest): Promise<LoginResponse> => {
  try {
    const response = await AxiosInstance.post<LoginResponse>(
      "/api/v1/auth/login",
      data,
    );
    return response.data;
  } catch (error: any) {
    console.error("Login failed:", error);
    throw error;
  }
};

export const resetPasswordRequest = async (
  email: string,
): Promise<ApiResponse<string>> => {
  try {
    const response = await AxiosInstance.post<ApiResponse<string>>(
      "/api/v1/auth/reset-password",
      { email },
    );
    return response.data;
  } catch (error: any) {
    console.error("Password reset request failed:", error);
    throw error;
  }
};

export const verifyEmail = async (
  token: string,
): Promise<ApiResponse<string>> => {
  try {
    const response = await AxiosInstance.get<ApiResponse<string>>(
      `/api/v1/auth/verify/${token}`,
    );
    return response.data;
  } catch (error: any) {
    console.error("Email verification failed:", error);
    throw error;
  }
};

// Protected auth endpoints
export const getCurrentUser = async (): Promise<User> => {
  try {
    const response = await AxiosInstance.get<{ user: User }>("/api/v1/auth/me");
    return response.data.user;
  } catch (error: any) {
    console.error("Get current user failed:", error);
    throw error;
  }
};

export const logout = async (): Promise<ApiResponse<string>> => {
  try {
    const response = await AxiosInstance.post<ApiResponse<string>>(
      "/api/v1/auth/logout",
    );
    return response.data;
  } catch (error: any) {
    console.error("Logout failed:", error);
    throw error;
  }
};

export const refreshToken = async (): Promise<AuthResponse> => {
  try {
    const response = await AxiosInstance.post<AuthResponse>(
      "/api/v1/auth/refresh",
    );
    return response.data;
  } catch (error: any) {
    console.error("Token refresh failed:", error);
    throw error;
  }
};

export const changePassword = async (data: {
  oldPassword: string;
  newPassword: string;
}): Promise<ApiResponse<string>> => {
  try {
    const response = await AxiosInstance.post<ApiResponse<string>>(
      "/api/v1/auth/change-password",
      data,
    );
    return response.data;
  } catch (error: any) {
    console.error("Password change failed:", error);
    throw error;
  }
};

export const updateProfile = async (
  data: UpdateUserRequest,
): Promise<ApiResponse<User>> => {
  try {
    const response = await AxiosInstance.put<ApiResponse<User>>(
      "/api/v1/auth/profile",
      data,
    );
    return response.data;
  } catch (error: any) {
    console.error("Profile update failed:", error);
    throw error;
  }
};

export const validateToken = async (): Promise<
  ApiResponse<{ valid: boolean }>
> => {
  try {
    const response = await AxiosInstance.get<ApiResponse<{ valid: boolean }>>(
      "/api/v1/auth/validate",
    );
    return response.data;
  } catch (error: any) {
    console.error("Token validation failed:", error);
    throw error;
  }
};

// ========================================
// USER ENDPOINTS
// ========================================

export const getUserByID = async (id: number): Promise<ApiResponse<User>> => {
  try {
    const response = await AxiosInstance.get<ApiResponse<User>>(
      `/api/v1/users/${id}`,
    );
    return response.data;
  } catch (error: any) {
    console.error("Get user by ID failed:", error);
    throw error;
  }
};

export const getUserByUUID = async (
  uuid: string,
): Promise<ApiResponse<User>> => {
  try {
    const response = await AxiosInstance.get<ApiResponse<User>>(
      `/api/v1/users/uuid/${uuid}`,
    );
    return response.data;
  } catch (error: any) {
    console.error("Get user by UUID failed:", error);
    throw error;
  }
};

export const listUsers = async (): Promise<ApiResponse<User[]>> => {
  try {
    const response =
      await AxiosInstance.get<ApiResponse<User[]>>("/api/v1/users");
    return response.data;
  } catch (error: any) {
    console.error("List users failed:", error);
    throw error;
  }
};

export const getUsersByRole = async (
  role: UserRole,
): Promise<ApiResponse<User[]>> => {
  try {
    const response = await AxiosInstance.get<ApiResponse<User[]>>(
      `/api/v1/users/role/${role}`,
    );
    return response.data;
  } catch (error: any) {
    console.error("Get users by role failed:", error);
    throw error;
  }
};

export const getUsersByLeague = async (
  leagueId: number,
): Promise<ApiResponse<User[]>> => {
  try {
    const response = await AxiosInstance.get<ApiResponse<User[]>>(
      `/api/v1/users/league/${leagueId}`,
    );
    return response.data;
  } catch (error: any) {
    console.error("Get users by league failed:", error);
    throw error;
  }
};

export const getUsersByClub = async (
  clubId: number,
): Promise<ApiResponse<User[]>> => {
  try {
    const response = await AxiosInstance.get<ApiResponse<User[]>>(
      `/api/v1/users/club/${clubId}`,
    );
    return response.data;
  } catch (error: any) {
    console.error("Get users by club failed:", error);
    throw error;
  }
};

export const createUser = async (
  data: CreateUserRequest,
): Promise<ApiResponse<User>> => {
  try {
    const response = await AxiosInstance.post<ApiResponse<User>>(
      "/api/v1/users",
      data,
    );
    return response.data;
  } catch (error: any) {
    console.error("Create user failed:", error);
    throw error;
  }
};

export const updateUser = async (
  id: number,
  data: UpdateUserRequest,
): Promise<ApiResponse<User>> => {
  try {
    const response = await AxiosInstance.put<ApiResponse<User>>(
      `/api/v1/users/${id}`,
      data,
    );
    return response.data;
  } catch (error: any) {
    console.error("Update user failed:", error);
    throw error;
  }
};

export const deleteUser = async (id: number): Promise<ApiResponse<string>> => {
  try {
    const response = await AxiosInstance.delete<ApiResponse<string>>(
      `/api/v1/users/${id}`,
    );
    return response.data;
  } catch (error: any) {
    console.error("Delete user failed:", error);
    throw error;
  }
};

// ========================================
// LEAGUE ENDPOINTS
// ========================================

export const listLeagues = async (): Promise<ApiResponse<League[]>> => {
  try {
    const response =
      await AxiosInstance.get<ApiResponse<League[]>>("/api/v1/leagues");
    return response.data;
  } catch (error: any) {
    console.error("List leagues failed:", error);
    throw error;
  }
};

export const getLeagueByID = async (
  id: number,
): Promise<ApiResponse<League>> => {
  try {
    const response = await AxiosInstance.get<ApiResponse<League>>(
      `/api/v1/leagues/${id}`,
    );
    return response.data;
  } catch (error: any) {
    console.error("Get league by ID failed:", error);
    throw error;
  }
};

export const getLeagueByUUID = async (
  uuid: string,
): Promise<ApiResponse<League>> => {
  try {
    const response = await AxiosInstance.get<ApiResponse<League>>(
      `/api/v1/leagues/uuid/${uuid}`,
    );
    return response.data;
  } catch (error: any) {
    console.error("Get league by UUID failed:", error);
    throw error;
  }
};

export const getLeaguesByCountry = async (
  country: string,
): Promise<ApiResponse<League[]>> => {
  try {
    const response = await AxiosInstance.get<ApiResponse<League[]>>(
      `/api/v1/leagues/country/${country}`,
    );
    return response.data;
  } catch (error: any) {
    console.error("Get leagues by country failed:", error);
    throw error;
  }
};

export const getLeagueClubs = async (leagueId: number): Promise<Club[]> => {
  try {
    const response = await AxiosInstance.get<{ clubs: Club[] }>(
      `/api/v1/leagues/${leagueId}/clubs`,
    );
    return response.data.clubs;
  } catch (error: any) {
    console.error("Get league clubs failed:", error);
    throw error;
  }
};

export const getLeagueUsers = async (
  leagueId: number,
): Promise<ApiResponse<User[]>> => {
  try {
    const response = await AxiosInstance.get<ApiResponse<User[]>>(
      `/api/v1/leagues/${leagueId}/users`,
    );
    return response.data;
  } catch (error: any) {
    console.error("Get league users failed:", error);
    throw error;
  }
};

export const getLeagueStatistics = async (
  leagueId: number,
): Promise<ApiResponse<LeagueStatistics>> => {
  try {
    const response = await AxiosInstance.get<ApiResponse<LeagueStatistics>>(
      `/api/v1/leagues/${leagueId}/statistics`,
    );
    return response.data;
  } catch (error: any) {
    console.error("Get league statistics failed:", error);
    throw error;
  }
};

export const createLeague = async (
  data: CreateLeagueRequest,
): Promise<ApiResponse<League>> => {
  try {
    const response = await AxiosInstance.post<ApiResponse<League>>(
      "/api/v1/leagues",
      data,
    );
    return response.data;
  } catch (error: any) {
    console.error("Create league failed:", error);
    throw error;
  }
};

export const updateLeague = async (
  id: number,
  data: UpdateLeagueRequest,
): Promise<ApiResponse<League>> => {
  try {
    const response = await AxiosInstance.put<ApiResponse<League>>(
      `/api/v1/leagues/${id}`,
      data,
    );
    return response.data;
  } catch (error: any) {
    console.error("Update league failed:", error);
    throw error;
  }
};

export const deleteLeague = async (
  id: number,
): Promise<ApiResponse<string>> => {
  try {
    const response = await AxiosInstance.delete<ApiResponse<string>>(
      `/api/v1/leagues/${id}`,
    );
    return response.data;
  } catch (error: any) {
    console.error("Delete league failed:", error);
    throw error;
  }
};

export const addClubToLeague = async (
  data: AddClubToLeagueRequest,
): Promise<ApiResponse<string>> => {
  try {
    const response = await AxiosInstance.post<ApiResponse<string>>(
      "/api/v1/leagues/add-club",
      data,
    );
    return response.data;
  } catch (error: any) {
    console.error("Add club to league failed:", error);
    throw error;
  }
};

export const removeClubFromLeague = async (
  data: RemoveClubFromLeagueRequest,
): Promise<ApiResponse<string>> => {
  try {
    const response = await AxiosInstance.post<ApiResponse<string>>(
      "/api/v1/leagues/remove-club",
      data,
    );
    return response.data;
  } catch (error: any) {
    console.error("Remove club from league failed:", error);
    throw error;
  }
};

// ========================================
// CLUB ENDPOINTS
// ========================================

export const listClubs = async (): Promise<Club[]> => {
  try {
    const response = await AxiosInstance.get<{ clubs: Club[] }>(
      "/api/v1/clubs",
    );
    console.log("List clubs response:", response);
    return response.data.clubs;
  } catch (error: any) {
    console.error("List clubs failed:", error);
    throw error;
  }
};

export const getClubByID = async (id: number): Promise<ApiResponse<Club>> => {
  try {
    const response = await AxiosInstance.get<ApiResponse<Club>>(
      `/api/v1/clubs/${id}`,
    );
    return response.data;
  } catch (error: any) {
    console.error("Get club by ID failed:", error);
    throw error;
  }
};

export const getClubByUUID = async (
  uuid: string,
): Promise<ApiResponse<Club>> => {
  try {
    const response = await AxiosInstance.get<ApiResponse<Club>>(
      `/api/v1/clubs/uuid/${uuid}`,
    );
    return response.data;
  } catch (error: any) {
    console.error("Get club by UUID failed:", error);
    throw error;
  }
};

export const getClubsByLeague = async (
  leagueId: number,
): Promise<ApiResponse<Club[]>> => {
  try {
    const response = await AxiosInstance.get<ApiResponse<Club[]>>(
      `/api/v1/clubs/league/${leagueId}`,
    );
    return response.data;
  } catch (error: any) {
    console.error("Get clubs by league failed:", error);
    throw error;
  }
};

export const getClubPlayers = async (
  clubId: number,
): Promise<ApiResponse<Player[]>> => {
  try {
    const response = await AxiosInstance.get<ApiResponse<Player[]>>(
      `/api/v1/clubs/${clubId}/players`,
    );
    return response.data;
  } catch (error: any) {
    console.error("Get club players failed:", error);
    throw error;
  }
};

export const getClubLeagues = async (
  clubId: number,
): Promise<ApiResponse<League[]>> => {
  try {
    const response = await AxiosInstance.get<ApiResponse<League[]>>(
      `/api/v1/clubs/${clubId}/leagues`,
    );
    return response.data;
  } catch (error: any) {
    console.error("Get club leagues failed:", error);
    throw error;
  }
};

export const getClubStatistics = async (
  clubId: number,
): Promise<ApiResponse<ClubStatistics>> => {
  try {
    const response = await AxiosInstance.get<ApiResponse<ClubStatistics>>(
      `/api/v1/clubs/${clubId}/statistics`,
    );
    return response.data;
  } catch (error: any) {
    console.error("Get club statistics failed:", error);
    throw error;
  }
};

export const createClub = async (
  data: CreateClubRequest,
): Promise<ApiResponse<Club>> => {
  try {
    const response = await AxiosInstance.post<ApiResponse<Club>>(
      "/api/v1/clubs",
      data,
    );
    return response.data;
  } catch (error: any) {
    console.error("Create club failed:", error);
    throw error;
  }
};

export const updateClub = async (
  id: number,
  data: UpdateClubRequest,
): Promise<ApiResponse<Club>> => {
  try {
    const response = await AxiosInstance.put<ApiResponse<Club>>(
      `/api/v1/clubs/${id}`,
      data,
    );
    return response.data;
  } catch (error: any) {
    console.error("Update club failed:", error);
    throw error;
  }
};

export const deleteClub = async (id: number): Promise<ApiResponse<string>> => {
  try {
    const response = await AxiosInstance.delete<ApiResponse<string>>(
      `/api/v1/clubs/${id}`,
    );
    return response.data;
  } catch (error: any) {
    console.error("Delete club failed:", error);
    throw error;
  }
};

export const assignPlayerToClub = async (
  data: AssignPlayerRequest,
): Promise<ApiResponse<string>> => {
  try {
    const response = await AxiosInstance.post<ApiResponse<string>>(
      "/api/v1/clubs/assign-player",
      data,
    );
    return response.data;
  } catch (error: any) {
    console.error("Assign player to club failed:", error);
    throw error;
  }
};

export const createAndAssignPlayerToClub = async (
  data: CreateAndAssignPlayerRequest,
): Promise<ApiResponse<Player>> => {
  try {
    const response = await AxiosInstance.post<ApiResponse<Player>>(
      "/api/v1/clubs/create-player",
      data,
    );
    return response.data;
  } catch (error: any) {
    console.error("Create and assign player to club failed:", error);
    throw error;
  }
};

export const removePlayerFromClub = async (
  playerId: number,
): Promise<ApiResponse<string>> => {
  try {
    const response = await AxiosInstance.delete<ApiResponse<string>>(
      `/api/v1/clubs/remove-player/${playerId}`,
    );
    return response.data;
  } catch (error: any) {
    console.error("Remove player from club failed:", error);
    throw error;
  }
};

// ========================================
// PLAYER ENDPOINTS
// ========================================

export const listPlayers = async (): Promise<ApiResponse<Player[]>> => {
  try {
    const response =
      await AxiosInstance.get<ApiResponse<Player[]>>("/api/v1/players");
    return response.data;
  } catch (error: any) {
    console.error("List players failed:", error);
    throw error;
  }
};

export const getPlayerByID = async (
  id: number,
): Promise<ApiResponse<Player>> => {
  try {
    const response = await AxiosInstance.get<ApiResponse<Player>>(
      `/api/v1/players/${id}`,
    );
    return response.data;
  } catch (error: any) {
    console.error("Get player by ID failed:", error);
    throw error;
  }
};

export const getPlayerByUUID = async (
  uuid: string,
): Promise<ApiResponse<Player>> => {
  try {
    const response = await AxiosInstance.get<ApiResponse<Player>>(
      `/api/v1/players/uuid/${uuid}`,
    );
    return response.data;
  } catch (error: any) {
    console.error("Get player by UUID failed:", error);
    throw error;
  }
};

export const getPlayersByClub = async (
  clubId: number,
): Promise<ApiResponse<Player[]>> => {
  try {
    const response = await AxiosInstance.get<ApiResponse<Player[]>>(
      `/api/v1/players/club/${clubId}`,
    );
    return response.data;
  } catch (error: any) {
    console.error("Get players by club failed:", error);
    throw error;
  }
};

export const getPlayersByPosition = async (
  position: string,
): Promise<ApiResponse<Player[]>> => {
  try {
    const response = await AxiosInstance.get<ApiResponse<Player[]>>(
      `/api/v1/players/position/${position}`,
    );
    return response.data;
  } catch (error: any) {
    console.error("Get players by position failed:", error);
    throw error;
  }
};

export const getPlayersByNationality = async (
  nationality: string,
): Promise<ApiResponse<Player[]>> => {
  try {
    const response = await AxiosInstance.get<ApiResponse<Player[]>>(
      `/api/v1/players/nationality/${nationality}`,
    );
    return response.data;
  } catch (error: any) {
    console.error("Get players by nationality failed:", error);
    throw error;
  }
};

export const getFreePlayers = async (): Promise<ApiResponse<Player[]>> => {
  try {
    const response = await AxiosInstance.get<ApiResponse<Player[]>>(
      "/api/v1/players/free",
    );
    return response.data;
  } catch (error: any) {
    console.error("Get free players failed:", error);
    throw error;
  }
};

export const getPlayerStatistics = async (
  playerId: number,
): Promise<ApiResponse<PlayerStats>> => {
  try {
    const response = await AxiosInstance.get<ApiResponse<PlayerStats>>(
      `/api/v1/players/${playerId}/statistics`,
    );
    return response.data;
  } catch (error: any) {
    console.error("Get player statistics failed:", error);
    throw error;
  }
};

export const createPlayer = async (
  data: CreatePlayerRequest,
): Promise<ApiResponse<Player>> => {
  try {
    const response = await AxiosInstance.post<ApiResponse<Player>>(
      "/api/v1/players",
      data,
    );
    return response.data;
  } catch (error: any) {
    console.error("Create player failed:", error);
    throw error;
  }
};

export const updatePlayer = async (
  id: number,
  data: UpdatePlayerRequest,
): Promise<ApiResponse<Player>> => {
  try {
    const response = await AxiosInstance.put<ApiResponse<Player>>(
      `/api/v1/players/${id}`,
      data,
    );
    return response.data;
  } catch (error: any) {
    console.error("Update player failed:", error);
    throw error;
  }
};

export const deletePlayer = async (
  id: number,
): Promise<ApiResponse<string>> => {
  try {
    const response = await AxiosInstance.delete<ApiResponse<string>>(
      `/api/v1/players/${id}`,
    );
    return response.data;
  } catch (error: any) {
    console.error("Delete player failed:", error);
    throw error;
  }
};

export const transferPlayer = async (
  data: TransferPlayerRequest,
): Promise<ApiResponse<string>> => {
  try {
    const response = await AxiosInstance.post<ApiResponse<string>>(
      "/api/v1/players/transfer",
      data,
    );
    return response.data;
  } catch (error: any) {
    console.error("Transfer player failed:", error);
    throw error;
  }
};

// ========================================
// MATCH ENDPOINTS
// ========================================

export const listMatches = async (): Promise<ApiResponse<Match[]>> => {
  try {
    const response =
      await AxiosInstance.get<ApiResponse<Match[]>>("/api/v1/matches");
    return response.data;
  } catch (error: any) {
    console.error("List matches failed:", error);
    throw error;
  }
};

export const getMatchByID = async (id: number): Promise<ApiResponse<Match>> => {
  try {
    const response = await AxiosInstance.get<ApiResponse<Match>>(
      `/api/v1/matches/${id}`,
    );
    return response.data;
  } catch (error: any) {
    console.error("Get match by ID failed:", error);
    throw error;
  }
};

export const getMatchByUUID = async (
  uuid: string,
): Promise<ApiResponse<Match>> => {
  try {
    const response = await AxiosInstance.get<ApiResponse<Match>>(
      `/api/v1/matches/uuid/${uuid}`,
    );
    return response.data;
  } catch (error: any) {
    console.error("Get match by UUID failed:", error);
    throw error;
  }
};

export const getMatchesByClub = async (
  clubId: number,
): Promise<ApiResponse<Match[]>> => {
  try {
    const response = await AxiosInstance.get<ApiResponse<Match[]>>(
      `/api/v1/matches/club/${clubId}`,
    );
    return response.data;
  } catch (error: any) {
    console.error("Get matches by club failed:", error);
    throw error;
  }
};

export const getUpcomingMatches = async (): Promise<ApiResponse<Match[]>> => {
  try {
    const response = await AxiosInstance.get<ApiResponse<Match[]>>(
      "/api/v1/matches/upcoming",
    );
    return response.data;
  } catch (error: any) {
    console.error("Get upcoming matches failed:", error);
    throw error;
  }
};

export const getMatchSummary = async (
  matchId: number,
): Promise<ApiResponse<MatchSummary>> => {
  try {
    const response = await AxiosInstance.get<ApiResponse<MatchSummary>>(
      `/api/v1/matches/${matchId}/summary`,
    );
    return response.data;
  } catch (error: any) {
    console.error("Get match summary failed:", error);
    throw error;
  }
};

export const getMatchEvents = async (
  matchId: number,
): Promise<ApiResponse<MatchEvent[]>> => {
  try {
    const response = await AxiosInstance.get<ApiResponse<MatchEvent[]>>(
      `/api/v1/matches/${matchId}/events`,
    );
    return response.data;
  } catch (error: any) {
    console.error("Get match events failed:", error);
    throw error;
  }
};

export const getMatchFormations = async (
  matchId: number,
): Promise<ApiResponse<Formation[]>> => {
  try {
    const response = await AxiosInstance.get<ApiResponse<Formation[]>>(
      `/api/v1/matches/${matchId}/formations`,
    );
    return response.data;
  } catch (error: any) {
    console.error("Get match formations failed:", error);
    throw error;
  }
};

export const createMatch = async (
  data: CreateMatchRequest,
): Promise<ApiResponse<Match>> => {
  try {
    const response = await AxiosInstance.post<ApiResponse<Match>>(
      "/api/v1/matches",
      data,
    );
    return response.data;
  } catch (error: any) {
    console.error("Create match failed:", error);
    throw error;
  }
};

export const updateMatch = async (
  id: number,
  data: UpdateMatchRequest,
): Promise<ApiResponse<Match>> => {
  try {
    const response = await AxiosInstance.put<ApiResponse<Match>>(
      `/api/v1/matches/${id}`,
      data,
    );
    return response.data;
  } catch (error: any) {
    console.error("Update match failed:", error);
    throw error;
  }
};

export const deleteMatch = async (id: number): Promise<ApiResponse<string>> => {
  try {
    const response = await AxiosInstance.delete<ApiResponse<string>>(
      `/api/v1/matches/${id}`,
    );
    return response.data;
  } catch (error: any) {
    console.error("Delete match failed:", error);
    throw error;
  }
};

// ========================================
// FORMATION ENDPOINTS
// ========================================

// ========================================
// FORMATION ENDPOINTS
// ========================================

// List formations with filters
export const listFormations = async (params?: {
  page?: number;
  per_page?: number;
  match_id?: number;
  club_id?: number;
  formation?: string;
}): Promise<PaginatedResponse<Formation>> => {
  try {
    const response = await AxiosInstance.get<PaginatedResponse<Formation>>(
      "/api/v1/formations",
      { params },
    );
    return response.data;
  } catch (error: any) {
    console.error("List formations failed:", error);
    throw error;
  }
};

// Get formation by ID
export const getFormationByID = async (
  id: number,
): Promise<ApiResponse<Formation>> => {
  try {
    const response = await AxiosInstance.get<ApiResponse<Formation>>(
      `/api/v1/formations/${id}`,
    );
    return response.data;
  } catch (error: any) {
    console.error("Get formation by ID failed:", error);
    throw error;
  }
};

// Get formation by UUID
export const getFormationByUUID = async (
  uuid: string,
): Promise<ApiResponse<Formation>> => {
  try {
    const response = await AxiosInstance.get<ApiResponse<Formation>>(
      `/api/v1/formations/uuid/${uuid}`,
    );
    return response.data;
  } catch (error: any) {
    console.error("Get formation by UUID failed:", error);
    throw error;
  }
};

// Get formations by match
export const getFormationsByMatch = async (
  matchId: number,
): Promise<ApiResponse<Formation[]>> => {
  try {
    const response = await AxiosInstance.get<ApiResponse<Formation[]>>(
      `/api/v1/formations/match/${matchId}`,
    );
    return response.data;
  } catch (error: any) {
    console.error("Get formations by match failed:", error);
    throw error;
  }
};

// Get formations by club
export const getFormationsByClub = async (
  clubId: number,
): Promise<ApiResponse<Formation[]>> => {
  try {
    const response = await AxiosInstance.get<ApiResponse<Formation[]>>(
      `/api/v1/formations/club/${clubId}`,
    );
    return response.data;
  } catch (error: any) {
    console.error("Get formations by club failed:", error);
    throw error;
  }
};

// Get formation by match and club
export const getFormationByMatchAndClub = async (
  matchId: number,
  clubId: number,
): Promise<ApiResponse<Formation>> => {
  try {
    const response = await AxiosInstance.get<ApiResponse<Formation>>(
      `/api/v1/formations/match/${matchId}/club/${clubId}`,
    );
    return response.data;
  } catch (error: any) {
    console.error("Get formation by match and club failed:", error);
    throw error;
  }
};

// Create formation
export const createFormation = async (
  data: SetFormationRequest,
): Promise<ApiResponse<Formation>> => {
  try {
    const response = await AxiosInstance.post<ApiResponse<Formation>>(
      "/api/v1/formations",
      data,
    );
    return response.data;
  } catch (error: any) {
    console.error("Create formation failed:", error);
    throw error;
  }
};

// Update formation
export const updateFormation = async (
  id: number,
  data: {
    formation?: string;
    lineup?: LineupPlayerInput[];
  },
): Promise<ApiResponse<Formation>> => {
  try {
    const response = await AxiosInstance.put<ApiResponse<Formation>>(
      `/api/v1/formations/${id}`,
      data,
    );
    return response.data;
  } catch (error: any) {
    console.error("Update formation failed:", error);
    throw error;
  }
};

// Delete formation
export const deleteFormation = async (
  id: number,
): Promise<ApiResponse<string>> => {
  try {
    const response = await AxiosInstance.delete<ApiResponse<string>>(
      `/api/v1/formations/${id}`,
    );
    return response.data;
  } catch (error: any) {
    console.error("Delete formation failed:", error);
    throw error;
  }
};

// ========================================
// LINEUP PLAYER ENDPOINTS
// ========================================

// Get lineup player by ID
export const getLineupPlayer = async (
  id: number,
): Promise<ApiResponse<LineupPlayer>> => {
  try {
    const response = await AxiosInstance.get<ApiResponse<LineupPlayer>>(
      `/api/v1/lineup-players/${id}`,
    );
    return response.data;
  } catch (error: any) {
    console.error("Get lineup player failed:", error);
    throw error;
  }
};

// Update lineup player
export const updateLineupPlayer = async (
  id: number,
  data: {
    position?: string;
    x?: number;
    y?: number;
  },
): Promise<ApiResponse<LineupPlayer>> => {
  try {
    const response = await AxiosInstance.put<ApiResponse<LineupPlayer>>(
      `/api/v1/lineup-players/${id}`,
      data,
    );
    return response.data;
  } catch (error: any) {
    console.error("Update lineup player failed:", error);
    throw error;
  }
};

// Delete lineup player
export const deleteLineupPlayer = async (
  id: number,
): Promise<ApiResponse<string>> => {
  try {
    const response = await AxiosInstance.delete<ApiResponse<string>>(
      `/api/v1/lineup-players/${id}`,
    );
    return response.data;
  } catch (error: any) {
    console.error("Delete lineup player failed:", error);
    throw error;
  }
};

// ========================================
// MATCH EVENT ENDPOINTS
// ========================================

export const getMatchEventsByMatchId = async (
  matchId: number,
): Promise<ApiResponse<MatchEvent[]>> => {
  try {
    const response = await AxiosInstance.get<ApiResponse<MatchEvent[]>>(
      `/api/v1/events/match/${matchId}`,
    );
    return response.data;
  } catch (error: any) {
    console.error("Get match events failed:", error);
    throw error;
  }
};

export const createMatchEvent = async (
  data: CreateMatchEventRequest,
): Promise<ApiResponse<MatchEvent>> => {
  try {
    const response = await AxiosInstance.post<ApiResponse<MatchEvent>>(
      "/api/v1/events",
      data,
    );
    return response.data;
  } catch (error: any) {
    console.error("Create match event failed:", error);
    throw error;
  }
};

export const updateMatchEvent = async (
  id: number,
  data: UpdateMatchEventRequest,
): Promise<ApiResponse<MatchEvent>> => {
  try {
    const response = await AxiosInstance.put<ApiResponse<MatchEvent>>(
      `/api/v1/events/${id}`,
      data,
    );
    return response.data;
  } catch (error: any) {
    console.error("Update match event failed:", error);
    throw error;
  }
};

export const deleteMatchEvent = async (
  id: number,
): Promise<ApiResponse<string>> => {
  try {
    const response = await AxiosInstance.delete<ApiResponse<string>>(
      `/api/v1/events/${id}`,
    );
    return response.data;
  } catch (error: any) {
    console.error("Delete match event failed:", error);
    throw error;
  }
};

// ========================================
// HEALTH & API INFO
// ========================================

export const getHealth = async (): Promise<
  ApiResponse<{ status: string; message: string; version: string }>
> => {
  try {
    const response =
      await AxiosInstance.get<
        ApiResponse<{ status: string; message: string; version: string }>
      >("/api/v1/health");
    return response.data;
  } catch (error: any) {
    console.error("Health check failed:", error);
    throw error;
  }
};

export const getApiInfo = async (): Promise<
  ApiResponse<{
    message: string;
    version: string;
    endpoints: Record<string, string>;
  }>
> => {
  try {
    const response = await AxiosInstance.get<
      ApiResponse<{
        message: string;
        version: string;
        endpoints: Record<string, string>;
      }>
    >("/api/v1");
    return response.data;
  } catch (error: any) {
    console.error("Get API info failed:", error);
    throw error;
  }
};
