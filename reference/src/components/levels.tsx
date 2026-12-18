import { Megaphone, MessageCircleMore, Palette, ShieldCheck } from "lucide-react";
import { levels, personality, type Level } from "@/lib/model";
import { Emoji, HomeLine, Mark, StatusBar, theme } from "./ios";
import type { App } from "./use-paksa";

export function LevelEmoji({ level, size }: { level: Level; size: number }) {
  return (
    <span className={`level-emoji ${level}`} style={{ width: size, height: size }}>
      <Emoji name={personality[level].emoji} size={size} />
      {level === "psycho" && <Emoji className="fire" name="api" size={size * 0.63} />}
    </span>
  );
}
export function Levels({ app }: { app: App }) {
  const { draft, profile } = app;
  return (
    <div className="os-screen level-screen" style={theme(draft)}>
      <StatusBar time={app.homeTime} />
      <div className="level-sheet">
        <div className="grabber" />
        <button
          className="cancel-level"
          onClick={() => {
            app.preview(profile.level);
            app.setActive(0);
            if (!app.focus) app.jump(0);
          }}
        >
          Batal
        </button>
        <h2>Pilih Level Kegalakan</h2>
        <p className="level-intro">Tentukan kepribadian Paksa-In yang paling cocok buat ngatur hidupmu.</p>
        <div
          className="level-list"
          role="radiogroup"
          aria-label="Level Kegalakan"
          onKeyDown={(e) => {
            if (!["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"].includes(e.key)) return;
            e.preventDefault();
            e.stopPropagation();
            const direction = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : -1;
            const index = (levels.indexOf(draft) + direction + levels.length) % levels.length;
            app.preview(levels[index]);
            e.currentTarget.querySelectorAll("button")[index].focus();
          }}
        >
          {levels.map((level) => {
            const option = personality[level];
            return (
              <button
                key={level}
                className={`level-choice ${level}`}
                role="radio"
                tabIndex={draft === level ? 0 : -1}
                aria-checked={draft === level}
                onClick={() => app.preview(level)}
                style={theme(level)}
              >
                <LevelEmoji level={level} size={56} />
                <span className="level-words">
                  <strong>
                    Level {option.title}
                    {level === "psycho" && (
                      <>
                        {" "}
                        /<br />
                        Mode Cepu
                      </>
                    )}
                  </strong>
                  <span>
                    {level === "psycho"
                      ? option.description.replace("Mama", profile.contacts[0].name)
                      : option.description}
                  </span>
                </span>
                <Mark active={draft === level} />
              </button>
            );
          })}
        </div>
        <div className="level-summary">
          <h3>
            <Megaphone size={20} />
            Yang bakal berubah
          </h3>
          <div>
            <span>
              <Palette />
              Warna UI
            </span>
            <span>
              <MessageCircleMore />
              Nada Bicara
            </span>
            <span>
              <ShieldCheck />
              Hukuman
            </span>
          </div>
        </div>
        <button className="primary save-level" onClick={app.applyLevel}>
          Gunakan Level Ini
        </button>
      </div>
      <HomeLine />
    </div>
  );
}
