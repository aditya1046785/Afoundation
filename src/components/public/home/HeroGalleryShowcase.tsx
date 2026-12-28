"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion, useReducedMotion, type PanInfo } from "framer-motion";
import { Images } from "lucide-react";
import Image from "@/components/ui/site-image";
import {
  buildHeroDeckCards,
  getHeroCardEntryPose,
  getHeroCardExitPose,
  getHeroCutoutImageUrl,
  getHeroDeckPose,
  type HeroDeckCard,
  type HeroGalleryPhoto,
} from "@/logic/hero-gallery";
import styles from "./HeroSection.module.css";

interface HeroGalleryShowcaseProps {
  photos: HeroGalleryPhoto[];
}

const AUTO_ADVANCE_MS = 3800;
const SWIPE_OFFSET_PX = 56;
const SWIPE_VELOCITY_PX = 380;
const DRAG_CLICK_GUARD_PX = 8;
const DECK_SPRING = { type: "spring" as const, stiffness: 210, damping: 25, mass: 0.9 };

export function HeroGalleryShowcase({ photos }: HeroGalleryShowcaseProps) {
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [isDragging, setIsDragging] = useState(false);
  const movedDuringDragRef = useRef(false);
  const reducedMotion = Boolean(useReducedMotion());

  const total = photos.length;
  const deckCards = buildHeroDeckCards(photos, step);

  useEffect(() => {
    if (total < 2 || reducedMotion || isDragging) return;
    let timer = 0;
    const tick = () => {
      if (document.hidden) {
        timer = window.setTimeout(tick, AUTO_ADVANCE_MS);
        return;
      }
      setDirection(1);
      setStep((prev) => prev + 1);
    };
    timer = window.setTimeout(tick, AUTO_ADVANCE_MS);
    return () => window.clearTimeout(timer);
  }, [step, total, reducedMotion, isDragging]);

  const stepBy = (delta: number) => {
    if (total < 2 || delta === 0) return;
    setDirection(delta > 0 ? 1 : -1);
    setStep((prev) => prev + delta);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowRight") { event.preventDefault(); stepBy(1); }
    if (event.key === "ArrowLeft") { event.preventDefault(); stepBy(-1); }
  };

  const handleDragStart = () => {
    movedDuringDragRef.current = true;
    setIsDragging(true);
  };

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    setIsDragging(false);
    const moved = Math.abs(info.offset.x) > DRAG_CLICK_GUARD_PX;
    movedDuringDragRef.current = moved;
    if (info.offset.x <= -SWIPE_OFFSET_PX || info.velocity.x <= -SWIPE_VELOCITY_PX) stepBy(1);
    else if (info.offset.x >= SWIPE_OFFSET_PX || info.velocity.x >= SWIPE_VELOCITY_PX) stepBy(-1);
  };

  const handleCardPointerDown = () => {
    movedDuringDragRef.current = false;
  };

  const handleCardClick = () => {
    if (movedDuringDragRef.current) return;
    stepBy(1);
  };

  if (total === 0) return <HeroGalleryEmptyState />;

  return (
    <div
      className={`lg:col-span-5 ${styles.galleryStage}`}
      data-paused={isDragging ? "true" : "false"}
      role="region"
      aria-roledescription="carousel"
      aria-label="Foundation gallery showcase"
      tabIndex={total > 1 ? 0 : undefined}
      onKeyDown={handleKeyDown}
    >
      <div className={styles.galleryDeck} data-single={total === 1 ? "true" : "false"}>
        <div className={styles.galleryHalo} aria-hidden="true" />
        <AnimatePresence initial={false} custom={direction}>
          {deckCards.map((card) => (
            <DeckCardItem
              key={card.cardKey}
              card={card}
              total={total}
              reducedMotion={reducedMotion}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
              onPointerDown={handleCardPointerDown}
              onCardClick={handleCardClick}
            />
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

function HeroGalleryEmptyState() {
  return (
    <div className={`lg:col-span-5 ${styles.galleryStage}`}>
      <div className={styles.galleryDeck}>
        <div className={styles.galleryHalo} aria-hidden="true" />
        <div className={styles.galleryCard}>
          <div className={`${styles.galleryCutout} ${styles.galleryEmpty}`}>
            <Images aria-hidden="true" className="size-12 text-[#ffdea6]/80" strokeWidth={1.4} />
          </div>
        </div>
      </div>
    </div>
  );
}

function DeckCardItem(props: {
  card: HeroDeckCard;
  total: number;
  reducedMotion: boolean;
  onDragStart: () => void;
  onDragEnd: (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => void;
  onPointerDown: () => void;
  onCardClick: () => void;
}) {
  const { card, total, reducedMotion } = props;
  const isFront = card.depth === 0;
  const pose = getHeroDeckPose(card.depth, reducedMotion);
  const canDrag = isFront && total > 1 && !reducedMotion;

  return (
    <motion.div
      className={canDrag ? `${styles.galleryCard} ${styles.galleryCardInteractive}` : styles.galleryCard}
      style={{ zIndex: pose.zIndex }}
      variants={{
        enter: (dir: number) => getHeroCardEntryPose(dir, pose, reducedMotion),
        exit: (dir: number) => getHeroCardExitPose(dir, reducedMotion),
      }}
      initial="enter"
      animate={{ x: pose.x, y: pose.y, rotate: pose.rotate, scale: pose.scale, opacity: pose.opacity }}
      exit="exit"
      transition={reducedMotion ? { duration: 0.25 } : DECK_SPRING}
      drag={canDrag ? "x" : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.42}
      whileDrag={canDrag ? { scale: 1.02, rotate: -2 } : undefined}
      onDragStart={canDrag ? props.onDragStart : undefined}
      onDragEnd={canDrag ? props.onDragEnd : undefined}
      onPointerDown={isFront && total > 1 ? props.onPointerDown : undefined}
      onClick={isFront && total > 1 ? props.onCardClick : undefined}
      aria-hidden={!isFront}
    >
      <div className={styles.galleryCutout}>
        <div
          className={
            isFront && !reducedMotion
              ? `${styles.galleryImageFrame} ${styles.galleryImageFrameFront}`
              : styles.galleryImageFrame
          }
        >
          <Image
            src={getHeroCutoutImageUrl(card.photo.imageUrl)}
            alt={isFront ? card.photo.alt : ""}
            fill
            sizes="(min-width: 1024px) 440px, (min-width: 640px) 400px, calc(100vw - 64px)"
            className={styles.galleryImage}
            priority={isFront}
            loading={isFront ? undefined : "eager"}
            draggable={false}
          />
        </div>
      </div>
    </motion.div>
  );
}
