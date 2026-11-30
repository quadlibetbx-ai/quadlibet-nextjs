
'use client';

import { useState } from 'react';
import type { SyntheticEvent } from 'react';
import list from '../data/videos.json';
import styles from './page.module.css';

const PLACEHOLDER_POSTER =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 675'>
    <rect width='100%' height='100%' fill='#111'/>
    <text x='50%' y='50%' fill='#bbb' font-size='40' text-anchor='middle' font-family='sans-serif'>Quadlibét • Video</text>
  </svg>`);

type InputItem =
  | string
  | {
      src: string;
      title?: string | null;
      poster?: string | null;
      year?: number;
      category?: string;
    };

type VideoItem = {
  src: string;
  title: string;
  poster?: string;
  year?: number;
  category?: string;
};

function humanTitle(url: string) {
  const file = (url.split('?')[0] || '').split('/').pop() || '';
  return file
    .replace(/\.[^.]+$/, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function toItem(entry: InputItem): VideoItem {
  if (typeof entry === 'string') {
    return { src: entry, title: humanTitle(entry) };
  }

const src = entry.src;
const title = (entry.title ?? undefined) || humanTitle(src);
const poster = entry.poster ?? undefined;
const year = entry.year;
const category = entry.category;

return { src, title, poster, year, category };
}

export default function VideoPage() {
  const raw = (Array.isArray(list) ? list : []) as unknown as InputItem[];
  const videos: VideoItem[] = raw.map((entry) => toItem(entry));

  const [activeCategory, setActiveCategory] = useState("All Videos");

const filteredVideos = activeCategory === "All Videos"
  ? videos
  : videos.filter((video) => video.category === activeCategory);

const [featuredIndex, setFeaturedIndex] = useState(
  Math.max(0, filteredVideos.length - 1)
);
  const handlePlay = (e: SyntheticEvent<HTMLVideoElement>) => {
    const currentVideo = e.currentTarget;

    document.querySelectorAll('video').forEach((video) => {
      if (video !== currentVideo) {
        (video as HTMLVideoElement).pause();
      }
    });

    window.dispatchEvent(new Event('quadlibet:pause-background-music'));
  };

if (filteredVideos.length === 0) {
  return (
    <main className={styles.page}>
      <h1>No videos available in this category.</h1>
    </main>
  );
}

const featured = filteredVideos[featuredIndex] ?? filteredVideos[0];
const leftIndex = (featuredIndex - 1 + filteredVideos.length) % filteredVideos.length;
const rightIndex = (featuredIndex + 1) % filteredVideos.length;

const leftVideo = filteredVideos[leftIndex];
const rightVideo = filteredVideos[rightIndex];

    const videoType = featured.src.toLowerCase().split('?')[0].endsWith('.mov')
    ? 'video/quicktime'
    : 'video/mp4';

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div className={styles.brand}>QUADLIBÉT</div>
        <div>OFFICIAL VIDEO COLLECTION</div>
      </header>

      <nav className={styles.categoryNav}>
  {["All Videos", "Music Videos"].map((category) => (
    <button
      key={category}
      type="button"
      className={`${styles.categoryButton} ${
        activeCategory === category ? styles.categoryActive : ""
      }`}
      onClick={() => {
        setActiveCategory(category);
        setFeaturedIndex(0);
      }}
    >
      {category}
    </button>
  ))}
</nav>
      
      <section className={styles.stage}>
        <div className={styles.sideRail}>
          <button
            type="button"
            className={styles.sideCard}
            onClick={() => setFeaturedIndex(leftIndex)}
            aria-label={`Feature ${leftVideo.title}`}
          >
            <img
              src={leftVideo.poster || PLACEHOLDER_POSTER}
              alt={leftVideo.title}
            />
            <div className={styles.sideTitle}>{leftVideo.title}</div>
            <div style={{ color: "#b9c0cc", fontSize: "13px", letterSpacing: "3px", marginTop: "5px" }}>
  {leftVideo.year}
</div>
          </button>
        </div>

        <div className={styles.featured}>
          <h1 className={styles.featuredTitle}>{featured.title}</h1>
          <div style={{ color: "#b9c0cc", fontSize: "16px", letterSpacing: "4px", textAlign: "center", marginBottom: "14px" }}>
  {featured.year}
</div>

          <video
            key={featured.src}
            className={styles.featuredVideo}
            controls
            playsInline
            preload="metadata"
            poster={featured.poster || PLACEHOLDER_POSTER}
            onPlay={handlePlay}
          >
            <source src={featured.src} type={videoType} />
            Your browser does not support the video tag.
          </video>

          <p className={styles.featuredInfo}>
            Explore the Quadlibét video collection. Select either preview to
            discover another video.
          </p>
        </div>

        <div className={styles.sideRail}>
          <button
            type="button"
            className={styles.sideCard}
            onClick={() => setFeaturedIndex(rightIndex)}
            aria-label={`Feature ${rightVideo.title}`}
          >
            <img
              src={rightVideo.poster || PLACEHOLDER_POSTER}
              alt={rightVideo.title}
            />
            <div className={styles.sideTitle}>{rightVideo.title}</div>
            <div style={{ color: "#b9c0cc", fontSize: "13px", letterSpacing: "3px", marginTop: "5px" }}>
  {rightVideo.year}
</div>
          </button>
        </div>
      </section>
    </main>
  );
}
