"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { aeonArcana, historicalAnimals, rollerPro, type Media, type Project, type Still } from "@/content/work";
import { AUDIO_EVENT, claimAudio } from "./audio";
import { EdgeLabel } from "./EdgeLabel";
import { DraftFlag } from "./Pieces";

/**
 * The work, on the home (Bruno, 24/11): the home is the video landing, so the three projects live (Roller Pro, Aeon Arcana, then Historical Animals last; Bruno 28/11)
 * here in full, no per-piece pages. Each project is a head (edge facts, title, one line) over a
 * band of perforated film: its playable cut(s) and, beside them, a contact sheet of the piece
 * (Aeon Arcana's four covers, Historical Animals' frames of its stories); a before/after under it where there is one
 * (Roller Pro, Aeon Arcana: one format down the page, Bruno 28/11). Pieces play in place with sound when tapped,
 * one sound on the page at a time (the reel included, through «bs-audio»).
 */
export function Work() {
  return (
    <section id="work" className="work" aria-labelledby="work-title" data-tick>
      <h2 id="work-title" className="sr-only">
        Work
      </h2>
      <RollerPro />
      <AeonArcana />
      <HistoricalAnimals />
    </section>
  );
}

function ProjectHead({ project }: { project: Project }) {
  return (
    <header className="project-head">
      <div>
        <p className="project-edge text-dim">
          <EdgeLabel parts={project.edge} wrap />
        </p>
        <h3 id={`${project.slug}-title`} className="project-title condensed">
          {project.title}
        </h3>
      </div>
      <div>
        <p className="project-line">{project.line}</p>
        <DraftFlag draft={project.draft} />
      </div>
    </header>
  );
}

function Shell({ project, children }: { project: Project; children: ReactNode }) {
  return (
    <article className="project" aria-labelledby={`${project.slug}-title`}>
      <ProjectHead project={project} />
      {children}
      {project.credit && (
        <div className="project-credits">
          {[project.credit].flat().map((c) => (
            <p key={c.slice(0, 24)} className="project-credit">
              {c}
            </p>
          ))}
        </div>
      )}
      {project.published && (
        <p className="project-credit project-links">
          {project.published.map((l) => (
            <a key={l.href} href={l.href} target="_blank" rel="noopener" className="project-out">
              {l.label}
              <svg width="9" height="9" viewBox="0 0 9 9" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
                <path d="M2 7L7.5 1.5M3 1.5h4.5V6" strokeLinecap="square" />
              </svg>
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ))}
        </p>
      )}
    </article>
  );
}

/** a full piece on its stretch of film: poster first, tap to play with sound, then native controls */
function Player({
  id,
  media,
  title,
  wide,
  top,
  bottom,
  videoRef,
}: {
  id: string;
  media: Media;
  title: string;
  wide?: boolean;
  top: string[];
  bottom: string[];
  videoRef?: RefObject<HTMLVideoElement | null>;
}) {
  const own = useRef<HTMLVideoElement>(null);
  const ref = videoRef ?? own;
  const [started, setStarted] = useState(false);

  // another sound started (another piece, or the reel with sound): stop this one
  useEffect(() => {
    const onAudio = (e: Event) => {
      if ((e as CustomEvent<string>).detail !== id) ref.current?.pause();
    };
    addEventListener(AUDIO_EVENT, onAudio);
    return () => removeEventListener(AUDIO_EVENT, onAudio);
  }, [id, ref]);

  // once playing, the native controls take over: hand them the focus the play button had
  useEffect(() => {
    if (started) ref.current?.focus({ preventScroll: true });
  }, [started, ref]);

  const start = () => {
    const v = ref.current;
    if (!v) return;
    v.muted = false;
    setStarted(true);
    v.play().catch(() => {});
  };

  return (
    <div className="band-col">
      <div className="gal-lane items-end pb-[5px]">
        <EdgeLabel parts={top} />
      </div>
      <div className="band-frame film-frame" data-wide={wide ? "" : undefined}>
        <video
          ref={ref}
          poster={media.poster}
          preload="none"
          playsInline
          controls={started}
          disableRemotePlayback
          onPlay={() => {
            setStarted(true);
            claimAudio(id);
          }}
          aria-label={`${title}, edited by Bruno Simone`}
        >
          <source src={media.h264} type="video/mp4" />
        </video>
        {!started && (
          <button type="button" className="band-hit" onClick={start} aria-label={`Play ${title} with sound`}>
            <span className="band-badge edge-type">
              <svg width="8" height="9" viewBox="0 0 8 9" aria-hidden="true">
                <path d="M0 0L8 4.5L0 9Z" fill="currentColor" />
              </svg>
              Play with sound
            </span>
          </button>
        )}
      </div>
      <div className="gal-lane items-start pt-[5px]">
        <EdgeLabel parts={bottom} />
      </div>
    </div>
  );
}

/**
 * The raw beside the delivered edit, under a project's cuts: a title and a note on the left, the
 * 16:9 before/after on the right (on the same grid as the cuts above). A switch when there is more
 * than one (Roller Pro's short and long).
 */
function BeforeAfter({
  id,
  name,
  text,
  cuts,
}: {
  id: string;
  name: string;
  text: string;
  cuts: (Media & { label?: string; duration: string })[];
}) {
  const [cur, setCur] = useState(0);
  const pair = cuts[cur];
  const label = pair.label;
  return (
    <div className="project-ba">
      <div className="project-ba-side">
        <h4 className="ba-title condensed">Before and after</h4>
        <p className="ba-text">{text}</p>
        {cuts.length > 1 && (
          <div className="ba-switch" role="group" aria-label="Which cut">
            {cuts.map((b, i) => (
              <button key={b.label} type="button" aria-pressed={i === cur} onClick={() => setCur(i)}>
                {b.label}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="band">
        <Player
          key={cur}
          id={`${id}-${cur}`}
          media={pair}
          title={`${name}, before and after${label ? `, the ${label.toLowerCase()}` : ""}`}
          wide
          top={label ? ["Before", "After", label] : ["Before", "After"]}
          bottom={["16:9", pair.duration]}
        />
      </div>
    </div>
  );
}

function RollerPro() {
  const { short, long } = rollerPro.cuts;
  return (
    <Shell project={rollerPro}>
      <div className="roller-cuts">
        <div className="band">
          <Player
            id="roller-short"
            media={short}
            title="Roller Pro, the short"
            top={[short.piece.catalog, "Short"]}
            bottom={[short.piece.format, short.piece.duration]}
          />
        </div>
        <div className="band">
          <Player
            id="roller-long"
            media={long}
            title="Roller Pro, the long version"
            wide
            top={[long.piece.catalog, "Long"]}
            bottom={[long.piece.format, long.piece.duration]}
          />
        </div>
      </div>

      <div className="project-ba project-thumbs">
        <div className="project-ba-side">
          <h4 className="ba-title condensed">Thumbnails</h4>
          <p className="ba-text">One for each cut, built from frames of the livestream and Peak Design&apos;s product photos.</p>
        </div>
        <div className="band" role="group" aria-label="Roller Pro thumbnails">
          {rollerPro.thumbnails.map((t) => {
            const wide = t.piece.format === "16:9";
            return (
              <div key={t.src} className="band-col" style={{ flexGrow: wide ? 256 : 81 }}>
                <div className="gal-lane items-end pb-[5px]">
                  {/* the catalog number is on the cuts above; on a phone the vertical one is too narrow for both */}
                  <EdgeLabel parts={[t.piece.part]} />
                </div>
                <div className="band-frame film-frame" data-wide={wide ? "" : undefined}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={t.src}
                    alt={t.alt}
                    width={wide ? 1280 : 720}
                    height={wide ? 720 : 1280}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                  />
                </div>
                <div className="gal-lane items-start pt-[5px]">
                  <EdgeLabel parts={[t.piece.format]} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <BeforeAfter
        id="roller-ba"
        name="Roller Pro"
        text="The raw livestream beside the cut, chapter by chapter."
        cuts={rollerPro.beforeAfter}
      />
    </Shell>
  );
}

function HistoricalAnimals() {
  const ref = useRef<HTMLVideoElement>(null);
  const { stories, first, stills } = historicalAnimals;
  const [cur, setCur] = useState(first);
  const story = stories[cur];
  // a frame plays its story from there, in the same tap (switching the player to that story first)
  const play = (s: Still) => {
    const v = ref.current;
    if (!v) return;
    const same = s.story === cur;
    if (!same) {
      setCur(s.story);
      v.src = stories[s.story].h264;
      v.poster = stories[s.story].poster;
    }
    v.muted = false;
    // with preload none the duration is unknown until metadata arrives
    if (same && v.readyState >= 1) v.currentTime = s.at;
    else v.addEventListener("loadedmetadata", () => (v.currentTime = s.at), { once: true });
    v.play().catch(() => {});
  };
  return (
    <Shell project={historicalAnimals}>
      <div className="project-media">
        <div className="band band-lead">
          <Player
            id="historical-animals"
            videoRef={ref}
            media={stories[first]}
            title={story.title}
            top={[story.piece.catalog, story.piece.piece]}
            bottom={[story.piece.format, story.piece.duration]}
          />
        </div>
        <div className="band band-sheet" role="group" aria-label="Frames from the stories">
          {stills.map((s) => {
            const name = stories[s.story].piece.piece;
            return (
              <div key={s.src} className="band-col">
                <div className="gal-lane items-end pb-[5px]">
                  <EdgeLabel parts={[s.tc]} />
                </div>
                <button
                  type="button"
                  className="band-still film-frame"
                  onClick={() => play(s)}
                  aria-label={`Play ${name} from ${s.tc}: ${s.alt}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={s.src} alt="" width={360} height={640} loading="lazy" decoding="async" draggable={false} />
                </button>
                <div className="gal-lane items-start pt-[5px]">
                  <EdgeLabel parts={[name]} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Shell>
  );
}

function AeonArcana() {
  const { parts } = aeonArcana;
  const ref = useRef<HTMLVideoElement>(null);
  const [cur, setCur] = useState(0);
  const part = parts[cur];
  // "Pile 1 · 2/2" read aloud as "Pile 1, part 2 of 2"
  const spoken = (p: string) => p.replace(" · ", ", part ").replace("/", " of ");
  // a cover loads its part into the player and plays it with sound, in the same tap
  const pick = (i: number) => {
    const v = ref.current;
    if (!v) return;
    setCur(i);
    if (i !== cur) {
      v.src = parts[i].h264;
      v.poster = parts[i].poster;
    }
    v.muted = false;
    v.play().catch(() => {});
  };
  return (
    <Shell project={aeonArcana}>
      <div className="project-media">
        <div className="band band-lead">
          <Player
            id="aeon"
            videoRef={ref}
            media={parts[0]}
            title={`Aeon Arcana, ${spoken(part.piece.part)}`}
            top={[part.piece.catalog, part.piece.part]}
            bottom={[part.piece.format, part.piece.duration]}
          />
        </div>
        <div className="band-sheet-wrap">
          <ul className="band band-sheet" aria-label="The four parts of the series">
            {parts.map((c, i) => (
              <li key={c.piece.catalog} className="band-col">
                <div className="gal-lane items-end pb-[5px]">
                  <EdgeLabel parts={[c.piece.part]} />
                </div>
                <button
                  type="button"
                  className="band-still film-frame"
                  aria-pressed={i === cur}
                  aria-label={`Play ${spoken(c.piece.part)}`}
                  onClick={() => pick(i)}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={c.poster} alt="" width={720} height={1280} loading="lazy" decoding="async" draggable={false} />
                </button>
                <div className="gal-lane items-start pt-[5px]">
                  <EdgeLabel parts={[c.piece.duration]} />
                </div>
              </li>
            ))}
          </ul>
          <p className="carried edge-type text-dim">
            <EdgeLabel parts={aeonArcana.carried} wrap />
          </p>
        </div>
      </div>
      <BeforeAfter
        id="aeon-ba"
        name="Aeon Arcana"
        text="Eleven raw iPhone takes beside the four finished parts."
        cuts={[aeonArcana.beforeAfter]}
      />
    </Shell>
  );
}
