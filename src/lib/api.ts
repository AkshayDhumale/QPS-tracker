"use client";

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

export interface Service {
  id?: number;
  name: string;
  cpu: number | '';
  ram: number | '';
  ssd: number | '';
}

export interface Profile {
  id?: number;
  name: string;
  currentQps: number | '';
  targetQps: number | '';
  services: Service[];
  createdAt?: string;
  updatedAt?: string;
}

// Profile API
export const profileApi = {
  async getAll(): Promise<Profile[]> {
    const res = await fetch(`${API_URL}/profiles`);
    if (!res.ok) throw new Error('Failed to fetch profiles');
    return res.json();
  },

  async getByName(name: string): Promise<Profile> {
    const res = await fetch(`${API_URL}/profiles/${encodeURIComponent(name)}`);
    if (!res.ok) throw new Error('Failed to fetch profile');
    return res.json();
  },

  async create(profile: Profile): Promise<Profile> {
    const res = await fetch(`${API_URL}/profiles`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: profile.name,
        currentQps: Number(profile.currentQps),
        targetQps: Number(profile.targetQps),
        services: profile.services.map((s) => ({
          name: s.name,
          cpu: Number(s.cpu) || 0,
          ram: Number(s.ram) || 0,
          ssd: Number(s.ssd) || 0,
        })),
      }),
    });
    if (!res.ok) throw new Error('Failed to create profile');
    return res.json();
  },

  async update(name: string, profile: Partial<Profile>): Promise<Profile> {
    const res = await fetch(`${API_URL}/profiles/${encodeURIComponent(name)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        currentQps: profile.currentQps ? Number(profile.currentQps) : undefined,
        targetQps: profile.targetQps ? Number(profile.targetQps) : undefined,
        services: profile.services
          ? profile.services.map((s) => ({
              name: s.name,
              cpu: Number(s.cpu) || 0,
              ram: Number(s.ram) || 0,
              ssd: Number(s.ssd) || 0,
            }))
          : undefined,
      }),
    });
    if (!res.ok) throw new Error('Failed to update profile');
    return res.json();
  },

  async delete(name: string): Promise<void> {
    const res = await fetch(`${API_URL}/profiles/${encodeURIComponent(name)}`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error('Failed to delete profile');
  },
};

// Calculation API
export interface CalculationRequest {
  currentQps: number;
  targetQps: number;
  services: Service[];
}

export interface CalculationResponse {
  scalingFactor: number;
  results: Array<{
    serviceName: string;
    currentCpu: number;
    currentRam: number;
    currentSsd: number;
    requiredCpu: number;
    requiredRam: number;
    requiredSsd: number;
    scalingFactor: number;
  }>;
  summary: {
    currentTotal: { cpu: number; ram: number; ssd: number };
    requiredTotal: { cpu: number; ram: number; ssd: number };
  };
}

export const calculationApi = {
  async calculate(data: CalculationRequest): Promise<CalculationResponse> {
    const res = await fetch(`${API_URL}/calculations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        currentQps: Number(data.currentQps),
        targetQps: Number(data.targetQps),
        services: data.services.map((s) => ({
          name: s.name,
          cpu: Number(s.cpu) || 0,
          ram: Number(s.ram) || 0,
          ssd: Number(s.ssd) || 0,
        })),
      }),
    });
    if (!res.ok) throw new Error('Failed to calculate resources');
    return res.json();
  },
};
