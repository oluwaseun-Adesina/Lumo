export interface SignupDTO {
    email: string;
    password: string;
    name?: string;
    country?: string;
    countryCode?: string;
    address?: string;
    phone?: string;
    status?: string;
    accountType?: string;
    currency: string;
}

export interface LoginDTO {
    email: string;
    password: string;
}

export interface AuthResponse {
    accessToken: string;
    refreshToken: string;
    // user: User;
}

export interface JwtPayload {
    id: string;
    email: string;
    name?: string;
}
