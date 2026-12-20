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

export class MovieAPI {
  static async fetchPopulars(): Promise<MediaItem[]> {
    const response = await axios.get<TMDBResponse<MediaItem[]>>(
      `${BASE_URL}movie/popular?api_key=${import.meta.env.VITE_API_KEY_PARAM}`
    );
    return response.data.results;
  }

  static async fetchRecommendations(movieId: number): Promise<MediaItem[]> {
    const response = await axios.get<TMDBResponse<MediaItem[]>>(
      `${BASE_URL}movie/${movieId}/recommendations?api_key=${import.meta.env.VITE_API_KEY_PARAM}`
    );
    return response.data.results;
  }

  static async fetchByTitle(title: string): Promise<MediaItem[]> {
    const response = await axios.get<TMDBResponse<MediaItem[]>>(
      `${BASE_URL}search/movie?api_key=${import.meta.env.VITE_API_KEY_PARAM}&query=${title}`
    );
    return response.data.results;
  }

  static async fetchVideos(movieId: number): Promise<VideoItem[]> {
    const response = await axios.get<TMDBResponse<VideoItem[]>>(
      `${BASE_URL}movie/${movieId}/videos?api_key=${import.meta.env.VITE_API_KEY_PARAM}`
    );
    return response.data.results;
  }

  static async fetchCast(movieId: number): Promise<CastMember[]> {
    const response = await axios.get<CreditsResponse>(
      `${BASE_URL}movie/${movieId}/credits?api_key=${import.meta.env.VITE_API_KEY_PARAM}`
    );
    return response.data.cast;
  }

  static async fetchWatchProviders(movieId: number): Promise<WatchProvidersMap> {
    const response = await axios.get<TMDBResponse<WatchProvidersMap>>(
      `${BASE_URL}movie/${movieId}/watch/providers?api_key=${import.meta.env.VITE_API_KEY_PARAM}`
    );
    return response.data.results;
  }

  static async fetchByCategory(queryStr: string): Promise<MediaItem[]> {
    const response = await axios.get<TMDBResponse<MediaItem[]>>(
      `${BASE_URL}discover/movie?api_key=${import.meta.env.VITE_API_KEY_PARAM}${queryStr}`
    );
    return response.data.results;
  }
}
