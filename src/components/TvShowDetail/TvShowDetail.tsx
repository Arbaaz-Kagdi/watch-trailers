import s from "./style.module.css";
import { useEffect, useState } from "react";
import { StarRating } from "../StarRating/StarRating";
import { WatchProviders } from "../WatchProviders/WatchProviders";
import trailerIcon from "../../assets/images/trailer-icon.png";
import backgroundVideoIcon from "../../assets/images/background-video-icon.png";
import { Tooltip } from "../Tooltip/Tooltip";
import { CastDialog } from "../CastDialog/CastDialog";
import type { MediaItem, MediaMode, WatchProvidersMap } from "../../types/media";

interface TvShowDetailProps {
  tvShow: MediaItem;
  mode: MediaMode;
  onWatchTrailer: () => void;
  watchProviders: WatchProvidersMap | null;
  backgroundVideoEnabled: boolean;
  onBackgroundVideoToggle: (enabled: boolean) => void;
  showNoTrailerTooltip: boolean;
  showNoVideoTooltip: boolean;
}

export function TvShowDetail({
  tvShow,
  mode,
  onWatchTrailer,
  watchProviders,
  backgroundVideoEnabled,
  onBackgroundVideoToggle,
  showNoTrailerTooltip,
  showNoVideoTooltip,
}: TvShowDetailProps) {
  const rating = tvShow.vote_average;
  const isAppleDevice = /iPhone|iPad|iPod|Macintosh/i.test(navigator.userAgent);
  const displayTitle = tvShow.name || tvShow.title;
  const [isOverviewExpanded, setIsOverviewExpanded] = useState(false);
  const overviewWords = tvShow.overview.trim().split(/\s+/).filter(Boolean);
  const shouldTruncateOverview = overviewWords.length > 15;
  const truncatedOverview = overviewWords.slice(0, 15).join(" ");

  useEffect(() => {
    setIsOverviewExpanded(false);
  }, [tvShow.id]);

  return (
    <div>
      <div className={s.title}>{displayTitle}</div>
      <div className={s.rating_container}>
        <StarRating rating={rating}></StarRating>
      </div>
      <div className={s.overview}>
        {shouldTruncateOverview && !isOverviewExpanded ? (
          <>
            {truncatedOverview}
            <button
              type="button"
              className={s.overview_toggle}
              onClick={() => setIsOverviewExpanded(true)}
              aria-label="View full description"
            >
              {"..."}
            </button>
          </>
        ) : (
          <>
            {tvShow.overview}
            {shouldTruncateOverview && (
              <button
                type="button"
                className={s.overview_toggle}
                onClick={() => setIsOverviewExpanded(false)}
                aria-label="Show less description"
              >
                {"<<<"}
              </button>
            )}
          </>
        )}
      </div>
      <div className={s.button_container}>
        <Tooltip message="No trailer available" show={showNoTrailerTooltip}>
          <button className={s.watch_trailer_btn} onClick={onWatchTrailer}>
            <img src={trailerIcon} alt="Trailer" className={s.button_icon} />
          </button>
        </Tooltip>
        {!isAppleDevice && (
          <Tooltip
            message="No background video available"
            show={showNoVideoTooltip}
          >
            <label className={s.background_video_toggle}>
              <input
                type="checkbox"
                checked={backgroundVideoEnabled}
                onChange={(e) => onBackgroundVideoToggle(e.target.checked)}
              />
              <img
                src={backgroundVideoIcon}
                alt="Background Video"
                className={s.toggle_icon}
              />
            </label>
          </Tooltip>
        )}
        <WatchProviders
          providers={watchProviders}
          title={displayTitle}
        ></WatchProviders>
        <CastDialog mediaId={tvShow.id} mode={mode} title={displayTitle} />
      </div>
    </div>
  );
}
