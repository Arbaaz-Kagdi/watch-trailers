import type { ReactNode } from "react";
import { StarFill, StarHalf, Star as StarEmpty } from "react-bootstrap-icons";
import s from "./style.module.css";

interface StarRatingProps {
  rating: number;
}

export function StarRating({ rating }: StarRatingProps) {
  // Declare star icon array
  const starList: ReactNode[] = [];
  const fiveStarRating = rating / 2;
  // Store number of filled stars
  const starFillCount = Math.floor(fiveStarRating);
  // Store if yes or no there is half star
  const hasHalfStar = fiveStarRating - Math.trunc(fiveStarRating) >= 0.5;
  // Store the number of empty stars
  const emptyStarCount = 5 - starFillCount - (hasHalfStar ? 1 : 0);
  const formattedRating = Number(rating.toFixed(1)).toString();

  // Push filled star icons
  for (let i = 1; i <= starFillCount; i++) {
    starList.push(<StarFill key={"star-fill" + i} size={18} color="#ffc107" />);
  }
  // Push half star icon if needed
  if (hasHalfStar) {
    starList.push(<StarHalf key={"star-half"} size={18} color="#ffc107" />);
  }
  // Push empty star icons
  for (let i = 1; i <= emptyStarCount; i++) {
    starList.push(
      <StarEmpty key={"star-empty" + i} size={18} color="#ffc107" />
    );
  }

  // Render star icon array
  return (
    <div className={s.starStyle}>
      <div className={s.starsContainer}>{starList}</div>
      <span className={s.ratingNumber}>
        {formattedRating} <span className={s.ratingMax}>/ 10</span>
      </span>
    </div>
  );
}
