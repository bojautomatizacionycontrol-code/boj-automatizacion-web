import { useState } from "react";
import { Play } from "lucide-react";

function timestamp(seconds) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

export default function CourseWorkshop({ prefix, copy, media, duration, chapterStarts, playerId, tracks, children }) {
  const titleId = `${prefix}-workshop-title`;
  const videoId = `${prefix}-demo-title`;
  const [player, setPlayer] = useState(null);
  const [started, setStarted] = useState(false);
  const showCover = player && !started;

  function playDemo(start) {
    if (start !== undefined) player.currentTime = start;
    player.focus({ preventScroll: true });
    // Fall back to the native controls if the browser declines the first play request.
    player.play().catch(() => setStarted(true));
  }

  return (
    <section id={`${prefix}-taller`} className="tia-section tia-workshop" aria-labelledby={titleId}>
      <div className="tia-section-heading">
        <span className="tia-kicker">{copy.label}</span>
        <h2 id={titleId}>{copy.title}</h2>
        <p>{copy.intro}</p>
        {copy.instructions && <p>{copy.instructions}</p>}
      </div>
      <figure id={playerId}>
        <div>
          <video
            ref={setPlayer}
            controls={!showCover}
            onPlay={() => setStarted(true)}
            playsInline
            preload="none"
            poster={`${media}.webp`}
            src={`${media}.mp4`}
            aria-labelledby={videoId}
            aria-description={copy.description || copy.intro}
            tabIndex={showCover ? -1 : undefined}
          >
            {tracks}
          </video>
          {showCover && (
            <button className="workshop-play" type="button" aria-label={copy.play} aria-describedby={videoId} onClick={() => playDemo()}>
              <Play size={29} fill="currentColor" aria-hidden="true" />
            </button>
          )}
        </div>
        {player && chapterStarts && (
          <nav className="workshop-chapters" aria-label={copy.chaptersLabel}>
            {chapterStarts.map((start, index) => (
              <button type="button" key={start} data-start={start} onClick={() => playDemo(start)}>
                <time dateTime={`PT${start}S`}>{timestamp(start)}</time>
                {copy.chapters[index]}
              </button>
            ))}
          </nav>
        )}
        <figcaption id={videoId}>
          {copy.video}
          <time dateTime={`PT${duration}S`}>{timestamp(duration)}</time>
        </figcaption>
      </figure>
      {children}
    </section>
  );
}
