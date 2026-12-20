import axios from "axios";
import { BASE_URL } from "../config";
import type {
  MediaItem,
  TMDBResponse,
  CastMember,
  VideoItem,
  WatchProvidersMap,
} from "../types/media";

interface CreditsResponse {
  cast: CastMember[];
}

export class TVShowAPI {
  static async fetchPopulars(): Promise<MediaItem[]> {
    const response = await axios.get<TMDBResponse<MediaItem[]>>(
      `${BASE_URL}tv/popular?api_key=${import.meta.env.VITE_API_KEY_PARAM}`
    );
    return response.data.results;
  }

  static async fetchRecommendations(tvShowId: number): Promise<MediaItem[]> {
    const response = await axios.get<TMDBResponse<MediaItem[]>>(
      `${BASE_URL}tv/${tvShowId}/recommendations?api_key=${import.meta.env.VITE_API_KEY_PARAM}`
    );
    return response.data.results;
  }

  static async fetchByTitle(title: string): Promise<MediaItem[]> {
    const response = await axios.get<TMDBResponse<MediaItem[]>>(
      `${BASE_URL}search/tv?api_key=${import.meta.env.VITE_API_KEY_PARAM}&query=${title}`
    );
    return response.data.results;
  }

  static async fetchVideos(tvShowId: number): Promise<VideoItem[]> {
    const response = await axios.get<TMDBResponse<VideoItem[]>>(
      `${BASE_URL}tv/${tvShowId}/videos?api_key=${import.meta.env.VITE_API_KEY_PARAM}`
    );
    return response.data.results;
  }

  static async fetchCast(tvShowId: number): Promise<CastMember[]> {
    const response = await axios.get<CreditsResponse>(
      `${BASE_URL}tv/${tvShowId}/credits?api_key=${import.meta.env.VITE_API_KEY_PARAM}`
    );
    return response.data.cast;
  }

  static async fetchWatchProviders(tvShowId: number): Promise<WatchProvidersMap> {
    const response = await axios.get<TMDBResponse<WatchProvidersMap>>(
      `${BASE_URL}tv/${tvShowId}/watch/providers?api_key=${import.meta.env.VITE_API_KEY_PARAM}`
    );
    return response.data.results;
  }

  static async fetchByCategory(queryStr: string): Promise<MediaItem[]> {
    const response = await axios.get<TMDBResponse<MediaItem[]>>(
      `${BASE_URL}discover/tv?api_key=${import.meta.env.VITE_API_KEY_PARAM}${queryStr}`
    );
    return response.data.results;
  }
}
