import { useEffect, useRef, useState } from "react";
import { XLg } from "react-bootstrap-icons";
import { MovieAPI } from "../../api/movie";
import { TVShowAPI } from "../../api/tv-show";
import { SMALL_IMG_COVER_BASE_URL } from "../../config";
import type { CastMember, MediaMode } from "../../types/media";
import s from "./style.module.css";

interface CastDialogProps {
  mediaId: number;
  mode: MediaMode;
  title: string | undefined;
}

export function CastDialog({ mediaId, mode, title }: CastDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [castMembers, setCastMembers] = useState<CastMember[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const castRequestId = useRef(0);

  function closeDialog() {
    if (isOpen && !isClosing) {
      setIsClosing(true);
    }
  }

  async function handleOpen() {
    if (isLoading) return;

    const requestId = ++castRequestId.current;
    setIsLoading(true);
    setError(null);
    setCastMembers([]);

    try {
      const fetchCast = mode === "tv" ? TVShowAPI.fetchCast : MovieAPI.fetchCast;
      const members = await fetchCast(mediaId);
      if (castRequestId.current === requestId) {
        setCastMembers(members.slice(0, 12));
      }
    } catch (requestError: unknown) {
      if (castRequestId.current === requestId) {
        console.error("Unable to fetch cast:", requestError);
        setError("Unable to load cast. Please try again.");
      }
    } finally {
      if (castRequestId.current === requestId) {
        setIsLoading(false);
        setIsClosing(false);
        setIsOpen(true);
      }
    }
  }

  useEffect(() => {
    castRequestId.current += 1;
    setIsLoading(false);
    setIsOpen(false);
    setIsClosing(false);
    setCastMembers([]);
    setError(null);

    return () => {
      castRequestId.current += 1;
    };
  }, [mediaId, mode]);

  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") closeDialog();
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  return (
    <>
      <button
        type="button"
        className={s.cast_button}
        onClick={handleOpen}
        disabled={isLoading}
        aria-busy={isLoading}
      >
        {isLoading ? "Loading..." : "Cast"}
      </button>
      {isOpen && (
        <div
          className={`${s.cast_overlay} ${isClosing ? s.cast_overlay_closing : ""}`}
          role="presentation"
          onClick={closeDialog}
        >
          <div
            className={`${s.cast_dialog} ${isClosing ? s.cast_dialog_closing : ""}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="cast-dialog-title"
            onClick={(event) => event.stopPropagation()}
            onAnimationEnd={(event) => {
              if (isClosing && event.target === event.currentTarget) {
                setIsOpen(false);
                setIsClosing(false);
              }
            }}
          >
            <div className={s.cast_dialog_header}>
              <h2 id="cast-dialog-title">{title} Cast</h2>
              <button
                type="button"
                className={s.cast_close_button}
                onClick={closeDialog}
                aria-label="Close cast dialog"
              >
                <XLg size={16} color="#fff" aria-hidden="true" />
              </button>
            </div>
            {isLoading ? (
              <p className={s.cast_message}>Loading cast...</p>
            ) : error ? (
              <p className={s.cast_message}>{error}</p>
            ) : castMembers.length === 0 ? (
              <p className={s.cast_message}>No cast information available.</p>
            ) : (
              <ul className={s.cast_list}>
                {castMembers.map((member) => (
                  <li className={s.cast_member} key={member.id}>
                    {member.profile_path ? (
                      <img
                        className={s.cast_portrait}
                        src={`${SMALL_IMG_COVER_BASE_URL}${member.profile_path}`}
                        alt=""
                      />
                    ) : (
                      <div className={s.cast_portrait_placeholder}>
                        {member.name.charAt(0)}
                      </div>
                    )}
                    <div className={s.cast_member_info}>
                      <span>{member.name}</span>
                      <span className={s.cast_character}>
                        {member.character || "Character not listed"}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </>
  );
}
