import { useEffect, useState } from "react";
import { TVShowAPI } from "../../api/tv-show";
import { MovieAPI } from "../../api/movie";
import s from "../../style.module.css";
import { BACKDROP_BASE_URL } from "../../config";
import { TvShowDetail } from "../../components/TvShowDetail/TvShowDetail";
import { Logo } from "../../components/Logo/Logo";
import logoGif from "../../assets/images/home-logo.gif";
import { TVShowList } from "../../components/TVShowList/TVShowList";
import { SearchBar } from "../../components/SearchBar/SearchBar";
import { Social } from "../../components/Social/Social";
import { VideoPlayer } from "../../components/VideoPlayer/VideoPlayer";
import { ModeToggle } from "../../components/ModeToggle/ModeToggle";
import { CategoryDropdown } from "../../components/CategoryDropdown/CategoryDropdown";
import { BackgroundVideo } from "../../components/BackgroundVideo/BackgroundVideo";
import type {
  MediaItem,
  MediaMode,
  VideoItem,
  WatchProvidersMap,
} from "../../types/media";

function findOfficialYoutubeTrailer(videos: VideoItem[]): VideoItem | undefined {
  const officialTrailers = videos.filter(
    (video) =>
      video.type === "Trailer" &&
      video.site === "YouTube" &&
      video.official === true
  );

  officialTrailers.sort((a, b) => {
    if (!a.published_at) return 1;
    if (!b.published_at) return -1;
    return a.published_at.localeCompare(b.published_at);
  });

  return officialTrailers[0];
}

const GENRE_MAP: Record<string, number> = {
  // TV Genres
  "Action & Adventure": 10759,
  Animation: 16,
  Comedy: 35,
  Crime: 80,
  Documentary: 99,
  Drama: 18,
  Family: 10751,
  Kids: 10762,
  Mystery: 9648,
  News: 10763,
  Reality: 10764,
  "Sci-Fi & Fantasy": 10765,
  Soap: 10766,
  Talk: 10767,
  "War & Politics": 10768,

  // Movie Genres
  Action: 28,
  Adventure: 12,
  Fantasy: 14,
  History: 36,
  Horror: 27,
  Music: 10402,
  Romance: 10749,
  "Science Fiction": 878,
  "TV Movie": 10770,
  Thriller: 53,
  War: 10752,
  Western: 37,
};

export function Home() {
  const [currentTVShow, setCurrentTVShow] = useState<MediaItem | undefined>(
    undefined
  );
  const [displayedBackdropPath, setDisplayedBackdropPath] = useState<
    string | null
  >(null);
  const currentBackdropPath = currentTVShow?.backdrop_path;
  const [recommendationList, setrecommendationList] = useState<MediaItem[]>([]);
  const [currentTrailerId, setCurrentTrailerId] = useState<string | null>(null);
  const [currentMode, setCurrentMode] = useState<MediaMode>("movie");
  const [currentCategory, setCurrentCategory] = useState<string>("All");
  const [watchProviders, setWatchProviders] =
    useState<WatchProvidersMap | null>(null);
  const [backgroundVideoId, setBackgroundVideoId] = useState<string | null>(
    null
  );
  const [backgroundVideoEnabled, setBackgroundVideoEnabled] =
    useState<boolean>(false);
  const [showNoTrailerTooltip, setShowNoTrailerTooltip] =
    useState<boolean>(false);
  const [showNoVideoTooltip, setShowNoVideoTooltip] = useState<boolean>(false);
  const [isTransitioning, setIsTransitioning] = useState<boolean>(false);
  const [isUIHidden, setIsUIHidden] = useState<boolean>(false);

  async function fetchPopularFunc(mode: MediaMode = currentMode) {
    try {
      const api = mode === "tv" ? TVShowAPI : MovieAPI;
      const popularTVShowList = await api.fetchPopulars();
      if (popularTVShowList.length > 0) {
        setCurrentTVShow(popularTVShowList[0]);
      }
    } catch {
      alert("Unable to Get Popular Content");
    }
  }

  async function fetchRecommendationFunc(
    tvShowId: number,
    mode: MediaMode = currentMode
  ) {
    try {
      const api = mode === "tv" ? TVShowAPI : MovieAPI;
      const recommendationListResp = await api.fetchRecommendations(tvShowId);
      if (recommendationListResp.length > 0) {
        const filteredList = recommendationListResp
          .filter((item) => item.backdrop_path)
          .slice(0, 10);
        setrecommendationList(filteredList);
      }
    } catch {
      alert("Unable to Get Recommended Shows");
    }
  }

  async function fetchByTitleFunc(title: string) {
    try {
      setIsTransitioning(true);
      // Wait for fade to black
      setTimeout(async () => {
        try {
          const api = currentMode === "tv" ? TVShowAPI : MovieAPI;
          const searchResponse = await api.fetchByTitle(title);
          if (searchResponse.length > 0) {
            setCurrentTVShow(searchResponse[0]);
            setCurrentCategory("All");
          }
        } catch {
          alert("Unable to Search");
        } finally {
          // Fade back in
          setTimeout(() => setIsTransitioning(false), 250);
        }
      }, 250);
    } catch {
      alert("Unable to Search");
      setIsTransitioning(false);
    }
  }

  const mapCategoryToQuery = (category: string): string => {
    if (category === "All") return "";

    let query = "";
    if (GENRE_MAP[category]) {
      query += `&with_genres=${GENRE_MAP[category]}`;
    }
    return query;
  };

  async function fetchByCategoryFunc(category: string) {
    setCurrentCategory(category);
    if (category === "All") {
      fetchPopularFunc(currentMode);
      return;
    }

    try {
      setIsTransitioning(true);
      setTimeout(async () => {
        try {
          const api = currentMode === "tv" ? TVShowAPI : MovieAPI;
          const query = mapCategoryToQuery(category);
          const list = await api.fetchByCategory(query);
          if (list && list.length > 0) {
            setCurrentTVShow(list[0]);
          }
        } catch {
          alert("Unable to Get Content for Category");
        } finally {
          setTimeout(() => setIsTransitioning(false), 250);
        }
      }, 250);
    } catch {
      alert("Unable to Get Content for Category");
      setIsTransitioning(false);
    }
  }

  async function playTrailer() {
    if (currentTVShow) {
      try {
        const api = currentMode === "tv" ? TVShowAPI : MovieAPI;
        const videos = await api.fetchVideos(currentTVShow.id);
        const trailer = findOfficialYoutubeTrailer(videos);
        if (trailer) {
          setCurrentTrailerId(trailer.key);
        } else {
          // Show tooltip for 2 seconds
          setShowNoTrailerTooltip(true);
          setTimeout(() => setShowNoTrailerTooltip(false), 2000);
        }
      } catch {
        setShowNoTrailerTooltip(true);
        setTimeout(() => setShowNoTrailerTooltip(false), 2000);
      }
    }
  }

  async function fetchWatchProvidersFunc(
    tvShowId: number,
    mode: MediaMode = currentMode
  ) {
    try {
      const api = mode === "tv" ? TVShowAPI : MovieAPI;
      const providers = await api.fetchWatchProviders(tvShowId);
      setWatchProviders(providers);
    } catch (error) {
      console.error("Unable to fetch watch providers:", error);
      setWatchProviders(null);
    }
  }

  async function fetchBackgroundVideo(
    tvShowId: number,
    mode: MediaMode = currentMode
  ) {
    try {
      const api = mode === "tv" ? TVShowAPI : MovieAPI;
      const videos = await api.fetchVideos(tvShowId);
      const trailer = findOfficialYoutubeTrailer(videos);
      if (trailer) {
        setBackgroundVideoId(trailer.key);
      } else {
        setBackgroundVideoId(null);
        setBackgroundVideoEnabled(false);
      }
    } catch (error) {
      console.error("Unable to fetch background video:", error);
      setBackgroundVideoId(null);
      setBackgroundVideoEnabled(false);
    }
  }

  async function handleBackgroundVideoToggle(enabled: boolean) {
    if (enabled && currentTVShow) {
      // Check if there's a trailer available
      try {
        const api = currentMode === "tv" ? TVShowAPI : MovieAPI;
        const videos = await api.fetchVideos(currentTVShow.id);
        const trailer = findOfficialYoutubeTrailer(videos);

        if (trailer) {
          // Trailer found, enable background video
          setBackgroundVideoEnabled(true);
          setBackgroundVideoId(trailer.key);
        } else {
          // No trailer found, keep it disabled and show background image
          setBackgroundVideoEnabled(false);
          setBackgroundVideoId(null);
          // Show tooltip for 2 seconds
          setShowNoVideoTooltip(true);
          setTimeout(() => setShowNoVideoTooltip(false), 2000);
        }
      } catch (error) {
        console.error("Unable to fetch trailer:", error);
        // On error, disable background video and show background image
        setBackgroundVideoEnabled(false);
        setBackgroundVideoId(null);
        // Show tooltip for 2 seconds
        setShowNoVideoTooltip(true);
        setTimeout(() => setShowNoVideoTooltip(false), 2000);
      }
    } else {
      // Disable background video
      setBackgroundVideoEnabled(false);
      setBackgroundVideoId(null);
    }
  }

  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout> | undefined;
    const handleMouseMove = () => {
      if (backgroundVideoEnabled) {
        setIsUIHidden(false);
        clearTimeout(timeout);
        timeout = setTimeout(() => {
          setIsUIHidden(true);
        }, 3000);
      }
    };

    if (backgroundVideoEnabled) {
      window.addEventListener("mousemove", handleMouseMove);
      timeout = setTimeout(() => setIsUIHidden(true), 3000);
    } else {
      setIsUIHidden(false);
    }

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      clearTimeout(timeout);
    };
  }, [backgroundVideoEnabled]);

  useEffect(() => {
    if (!currentBackdropPath) {
      setDisplayedBackdropPath(null);
      return;
    }

    let isCurrent = true;
    const image = new Image();
    const updateBackdrop = () => {
      if (isCurrent) {
        setDisplayedBackdropPath(currentBackdropPath);
      }
    };

    image.onload = updateBackdrop;
    image.onerror = updateBackdrop;
    image.src = `${BACKDROP_BASE_URL}${currentBackdropPath}`;
    if (image.complete) updateBackdrop();

    return () => {
      isCurrent = false;
      image.onload = null;
      image.onerror = null;
    };
  }, [currentBackdropPath]);

  useEffect(() => {
    setCurrentCategory("All");
    fetchPopularFunc(currentMode);
  }, [currentMode]);

  useEffect(() => {
    if (currentTVShow) {
      fetchRecommendationFunc(currentTVShow.id);
      fetchWatchProvidersFunc(currentTVShow.id);
      if (backgroundVideoEnabled) {
        fetchBackgroundVideo(currentTVShow.id);
      } else {
        setBackgroundVideoId(null);
      }
    }
  }, [currentTVShow, backgroundVideoEnabled]);

  function updateCurrentTVShow(tvShow: MediaItem) {
    setIsTransitioning(true);
    // Wait for fade to black
    setTimeout(() => {
      setCurrentTVShow(tvShow);
      setCurrentCategory("All");
      // Fade back in
      setTimeout(() => setIsTransitioning(false), 250);
    }, 250);
  }

  function resetToHome() {
    setIsTransitioning(true);
    setTimeout(() => {
      setCurrentCategory("All");
      fetchPopularFunc(currentMode);
      setTimeout(() => setIsTransitioning(false), 250);
    }, 250);
  }

  return (
    <div
      className={s.main_container}
      style={{
        background:
          !backgroundVideoEnabled && currentTVShow
            ? `linear-gradient(rgba(0, 0, 0, 0.55), rgba(0, 0, 0, 0.55)), url("${BACKDROP_BASE_URL}${displayedBackdropPath ?? ""}") no-repeat center / cover`
            : "transparent",
      }}
    >
      {backgroundVideoEnabled && backgroundVideoId && (
        <BackgroundVideo videoId={backgroundVideoId} isUIHidden={isUIHidden} />
      )}
      <div
        className={`${s.transition_overlay} ${
          isTransitioning ? s.visible : ""
        }`}
      ></div>
      <div className={`${s.ui_container} ${isUIHidden ? s.ui_hidden : ""}`}>
        <div className={s.header}>
          <div className="row">
            <div className="col-12 col-lg-2 mb-3 mb-lg-0">
              <Logo
                img={logoGif}
                title={"Watch Trailers"}
                onClick={resetToHome}
              ></Logo>
            </div>
            <div className="col-12 col-lg-8 d-flex flex-column justify-content-center align-items-center gap-3">
              <SearchBar
                onSubmit={fetchByTitleFunc}
                mode={currentMode}
                onSuggestionSelect={updateCurrentTVShow}
              ></SearchBar>
              <div
                className="d-flex flex-row flex-wrap justify-content-center align-items-center gap-3 w-100 position-relative"
                style={{ zIndex: 100 }}
              >
                <ModeToggle mode={currentMode} onToggle={setCurrentMode} />
                <CategoryDropdown
                  mode={currentMode}
                  currentCategory={currentCategory}
                  onCategorySelect={fetchByCategoryFunc}
                />
              </div>
            </div>
            <div className="col-12 col-lg-2"></div>
          </div>
        </div>
        <div className={s.tv_show_detail}>
          {currentTVShow && (
            <TvShowDetail
              tvShow={currentTVShow}
              mode={currentMode}
              onWatchTrailer={playTrailer}
              watchProviders={watchProviders}
              backgroundVideoEnabled={backgroundVideoEnabled}
              onBackgroundVideoToggle={handleBackgroundVideoToggle}
              showNoTrailerTooltip={showNoTrailerTooltip}
              showNoVideoTooltip={showNoVideoTooltip}
            ></TvShowDetail>
          )}
        </div>
        <div className={s.recommended_tv_shows}>
          {currentTVShow && (
            <TVShowList
              onClickItem={updateCurrentTVShow}
              tvShowList={recommendationList}
            ></TVShowList>
          )}
        </div>
        <div className={s.footer}>
          <div className="d-flex flex-column align-items-center gap-3">
            <Social></Social>
            <span
              style={{ color: "rgba(255, 255, 255, 0.6)", fontSize: "0.9rem" }}
            >
              Copyright &copy; 2026 Arbaaz Kagdi
            </span>
          </div>
        </div>
      </div>
      {currentTrailerId && (
        <VideoPlayer
          videoId={currentTrailerId}
          onClose={() => setCurrentTrailerId(null)}
        />
      )}
    </div>
  );
}
