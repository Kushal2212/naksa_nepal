"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  Clock,
  MapPin,
  RotateCcw,
  X,
} from "lucide-react";
import type { Difficulty, Format, GeoData, Layer } from "@/lib/geo/types";
import { loadGeo, unprojectPoint } from "@/lib/geo/load";
import { NepalMap } from "@/components/map/NepalMap";
import {
  acceptedAnswers,
  featureKey,
  featureLabel,
  isLineLayer,
  makeQuestions,
  maxAttempts,
  type Question,
} from "@/lib/game/questions";
import { makeDailyQuestions } from "@/lib/game/daily";
import { matchesAnswer } from "@/lib/game/match";
import { pinScore, scoreAnswer } from "@/lib/game/scoring";
import { bearing, compass, haversineKm } from "@/lib/game/geo";
import { hashSeed } from "@/lib/game/rng";
import { fmtNum, translate, type MsgKey } from "@/lib/i18n";
import { usePrefs } from "@/lib/store/prefs";
import { useStats } from "@/lib/store/stats";
import { Summary, type RoundResult } from "./Summary";

export interface GameConfig {
  layer: Layer;
  format: Format;
  difficulty: Difficulty;
  length: number;
  weak?: boolean;
}

export interface GameProps {
  config: GameConfig;
  daily?: boolean;
  dailyDate?: string;
}

const CLOCK_SECONDS = 20;
const PIN_HIT_KM = 25;

type Phase = "asking" | "revealing" | "summary";

export function Game({ config, daily = false, dailyDate }: GameProps) {
  const lang = usePrefs((s) => s.lang);
  const t = (key: MsgKey, vars?: Record<string, string | number>) => translate(lang, key, vars);

  const [geo, setGeo] = useState<GeoData | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loadError, setLoadError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [round, setRound] = useState(0);
  const [onlyIds, setOnlyIds] = useState<string[] | undefined>(undefined);
  const [roundSeed] = useState(() => Math.floor(Math.random() * 0xffffffff));

  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>("asking");
  const [attempts, setAttempts] = useState(0);
  const [wrongIds, setWrongIds] = useState<string[]>([]);
  const [lastWrong, setLastWrong] = useState<string | null>(null);
  const [typed, setTyped] = useState("");
  const [pin, setPin] = useState<[number, number] | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [answeredCorrect, setAnsweredCorrect] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [results, setResults] = useState<RoundResult[]>([]);
  const [timeLeft, setTimeLeft] = useState(CLOCK_SECONDS);

  const recordedRound = useRef(false);
  const resolveRef = useRef<(opts?: { timeUp?: boolean }) => void>(() => {});

  const current = questions[index];
  const maxTries = current ? maxAttempts(current.difficulty) : 1;
  const triesLeft = Math.max(0, maxTries - attempts);
  const clockOn = !!current && current.difficulty === "hard" && phase === "asking" && !daily;
  const isPlaceLayer = current ? current.layer === "hqs" || current.layer === "capitals" : false;

  const chooseQuestions = (g: GeoData): Question[] => {
    if (daily) {
      return makeDailyQuestions(g, dailyDate);
    }
    const seed = hashSeed(`${roundSeed}-${round}-${onlyIds?.join("-") ?? "all"}`);
    return makeQuestions({
      geo: g,
      layer: config.layer,
      format: config.format,
      difficulty: config.difficulty,
      length: onlyIds?.length ?? config.length,
      seed,
      stats: useStats.getState().stats,
      focusWeak: config.weak,
      onlyIds,
    });
  };

  useEffect(() => {
    let cancelled = false;
    setLoadError(false);
    loadGeo()
      .then((g) => {
        if (cancelled) return;
        setGeo(g);
        const next = chooseQuestions(g);
        setQuestions(next);
        setIndex(0);
        setPhase("asking");
        setAttempts(0);
        setWrongIds([]);
        setLastWrong(null);
        setTyped("");
        setPin(null);
        setSelected(null);
        setAnsweredCorrect(null);
        setScore(0);
        setStreak(0);
        setResults([]);
        setTimeLeft(CLOCK_SECONDS);
        recordedRound.current = false;
      })
      .catch(() => {
        if (!cancelled) setLoadError(true);
      });
    return () => {
      cancelled = true;
    };
    // chooseQuestions is intentionally rebuilt from these values.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.layer, config.format, config.difficulty, config.length, config.weak, daily, dailyDate, round, retry, onlyIds]);

  const coordsOf = (layer: Layer, id: string): [number, number] | null => {
    if (!geo) return null;
    if (layer === "hqs" || layer === "capitals") {
      const place = geo.places.find((p) => p.id === id);
      return place ? [place.lon, place.lat] : null;
    }
    if (layer === "provinces") {
      const province = geo.provinces.find((p) => p.id === id);
      return province ? unprojectPoint(geo.meta, province.centroid[0], province.centroid[1]) : null;
    }
    if (layer === "local") {
      const local = geo.localLevels.find((l) => l.id === id);
      return local ? unprojectPoint(geo.meta, local.centroid[0], local.centroid[1]) : null;
    }
    if (layer === "rivers" || layer === "highways") {
      const line = (layer === "rivers" ? geo.rivers : geo.highways).find((l) => l.id === id);
      return line ? unprojectPoint(geo.meta, line.centroid[0], line.centroid[1]) : null;
    }
    const district = geo.districts.find((d) => d.id === id);
    return district ? unprojectPoint(geo.meta, district.centroid[0], district.centroid[1]) : null;
  };

  const answerCoords = (): [number, number] | null => {
    if (!geo || !current) return null;
    if (current.format === "pin" && current.answerPoint) {
      return unprojectPoint(geo.meta, current.answerPoint[0], current.answerPoint[1]);
    }
    return coordsOf(current.layer, current.answerId);
  };

  const directionFrom = (from: [number, number] | null): string | null => {
    const to = answerCoords();
    if (!from || !to) return null;
    return compassName(compass(bearing(from, to)), lang);
  };

  const finish = (
    correct: boolean,
    opts: {
      guessId?: string | null;
      guessText?: string;
      distanceKm?: number;
      points?: number;
      timeUp?: boolean;
    } = {}
  ) => {
    if (!current || phase !== "asking") return;
    const attempt = attempts + 1;
    const points =
      opts.points ??
      (correct
        ? scoreAnswer({
            attempt,
            clockOn: current.difficulty === "hard",
            secondsLeft: timeLeft,
            clockTotal: CLOCK_SECONDS,
            streak,
            hard: current.difficulty === "hard",
          })
        : 0);

    setScore((s) => s + points);
    setStreak((s) => (correct ? s + 1 : 0));
    setSelected(opts.guessId ?? null);
    setAnsweredCorrect(correct);
    setPhase("revealing");
    setResults((prev) => [
      ...prev,
      {
        layer: current.layer,
        answerId: current.answerId,
        correct,
        points,
        attempts: attempt,
        guessId: opts.guessId ?? undefined,
        guessText: opts.guessText,
        distanceKm: opts.distanceKm,
        timeUp: opts.timeUp,
      },
    ]);
    useStats.getState().record(featureKey(current.layer, current.answerId), correct);
  };

  resolveRef.current = (opts) => {
    if (!current || phase !== "asking") return;
    finish(false, { timeUp: opts?.timeUp ?? true });
  };

  useEffect(() => {
    if (!clockOn) return;
    const deadline = Date.now() + CLOCK_SECONDS * 1000;
    setTimeLeft(CLOCK_SECONDS);
    const id = window.setInterval(() => {
      const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setTimeLeft(left);
      if (left <= 0) {
        window.clearInterval(id);
        resolveRef.current({ timeUp: true });
      }
    }, 200);
    return () => window.clearInterval(id);
  }, [index, phase, clockOn]);

  useEffect(() => {
    if (phase !== "summary" || !geo || !questions.length) return;
    if (recordedRound.current) return;
    recordedRound.current = true;
    const flat = results;
    useStats.getState().recordRound({
      date: new Date().toISOString(),
      layer: daily ? "daily" : config.layer,
      correct: flat.filter((r) => r.correct).length,
      total: flat.length,
      score,
    });
  }, [phase, geo, questions.length, results, score, daily, config.layer]);

  const resetQuestion = () => {
    setAttempts(0);
    setWrongIds([]);
    setLastWrong(null);
    setTyped("");
    setPin(null);
    setSelected(null);
    setAnsweredCorrect(null);
    setTimeLeft(CLOCK_SECONDS);
  };

  const next = () => {
    if (!current) return;
    if (index + 1 >= questions.length) {
      setPhase("summary");
    } else {
      setIndex((i) => i + 1);
      resetQuestion();
      setPhase("asking");
    }
  };

  const registerWrong = (guessId: string | null, guessText?: string) => {
    if (!current) return;
    setLastWrong(guessId);
    setSelected(null);
    if (guessText !== undefined) setTyped("");
    const nextAttempts = attempts + 1;
    if (nextAttempts >= maxTries) {
      setAttempts(nextAttempts);
      finish(false, { guessId, guessText });
    } else {
      setAttempts(nextAttempts);
      if (guessId) setWrongIds((ids) => [...ids, guessId]);
    }
  };

  const pick = (id: string) => {
    if (!current || phase !== "asking") return;
    if (id === current.answerId) {
      finish(true, { guessId: id });
    } else {
      registerWrong(id);
    }
  };

  const submitTyped = (event: React.FormEvent) => {
    event.preventDefault();
    if (!current || !geo || phase !== "asking") return;
    const value = typed.trim();
    if (!value) return;
    const accepted = acceptedAnswers(geo, current.layer, current.answerId);
    if (matchesAnswer(value, accepted)) {
      finish(true, { guessText: value });
    } else {
      registerWrong(null, value);
    }
  };

  const lockPin = () => {
    if (!current || !geo || !pin || !current.answerPoint) return;
    const guessLL = unprojectPoint(geo.meta, pin[0], pin[1]);
    const answerLL = unprojectPoint(geo.meta, current.answerPoint[0], current.answerPoint[1]);
    const distanceKm = haversineKm(guessLL, answerLL);
    const points = pinScore(distanceKm);
    finish(distanceKm <= PIN_HIT_KM, {
      guessId: null,
      distanceKm,
      points,
    });
  };

  const showAnswer = () => {
    if (!current || phase !== "asking") return;
    finish(false, { guessId: lastWrong });
  };

  const newRound = () => {
    setOnlyIds(undefined);
    setRound((r) => r + 1);
  };

  const playMisses = () => {
    const misses = [...new Set(results.filter((r) => !r.correct).map((r) => r.answerId))];
    if (!misses.length) return;
    setOnlyIds(misses);
    setRound((r) => r + 1);
  };

  const guessPoint: [number, number] | null = (() => {
    if (phase !== "revealing" || !current) return null;
    if (current.format === "pin") return pin;
    if (selected && geo) {
      const feature =
        current.layer === "provinces"
          ? geo.provinces.find((p) => p.id === selected)
          : current.layer === "districts"
            ? geo.districts.find((d) => d.id === selected)
            : current.layer === "local"
              ? geo.localLevels.find((l) => l.id === selected)
              : current.layer === "rivers"
              ? geo.rivers.find((l) => l.id === selected)
              : current.layer === "highways"
                ? geo.highways.find((l) => l.id === selected)
                : geo.places.find((p) => p.id === selected);
      if (feature && "centroid" in feature) return feature.centroid as [number, number];
      if (feature && "xy" in feature) return feature.xy as [number, number];
    }
    return null;
  })();

  const currentResult = results[results.length - 1];
  const distanceKm = currentResult?.distanceKm;

  const displayLayer = current?.layer ?? config.layer;

  const labels: "none" | "provinces" | "districts" | "lines" | "all" = (() => {
    if (!current) return "none";
    if (current.format === "find") {
      if (current.difficulty !== "easy") return "none";
      if (current.layer === "provinces") return "provinces";
      if (current.layer === "districts" || current.layer === "local") return "districts";
      if (current.layer === "rivers" || current.layer === "highways") return "lines";
      // Place layers print every HQ/capital name in easy mode, so province
      // names would only collide with them. Keep the map to the answer labels.
      return "none";
    }
    // Easy "Name it" keeps local context without printing the answer.
    if (current.format === "name" && current.difficulty === "easy") {
      if (isPlaceLayer) return current.layer === "capitals" ? "provinces" : "districts";
      if (current.layer === "local") return "districts";
    }
    return "none";
  })();

  // Hard Find it removes internal borders on provinces and districts. Local
  // levels keep their outlines: without them the 753 small polygons vanish.
  const borderMode: "all" | "provinces" | "none" =
    current &&
    current.format === "find" &&
    current.difficulty === "hard" &&
    current.layer !== "local"
      ? "none"
      : "all";

  if (loadError) {
    return (
      <div className="wrap load-block">
        <p>{t("common.error")}</p>
        <button type="button" className="btn btn-ghost" style={{ marginTop: 16 }} onClick={() => setRetry((r) => r + 1)}>
          <RotateCcw size={16} /> {t("common.retry")}
        </button>
      </div>
    );
  }

  if (!geo || !current) {
    return (
      <div className="wrap load-block">
        <div className="skeleton-map" aria-hidden="true" />
        <p style={{ marginTop: 14 }}>{t("common.loading")}</p>
      </div>
    );
  }

  if (phase === "summary") {
    return (
      <Summary
        geo={geo}
        results={results}
        score={score}
        layer={config.layer}
        format={config.format}
        difficulty={config.difficulty}
        lang={lang}
        daily={daily}
        onNewRound={newRound}
        onPlayMisses={playMisses}
      />
    );
  }

  const answerName = featureLabel(geo, current.layer, current.answerId, lang);
  const answerFact = factLine(geo, current, lang, t);
  const remaining = triesLeft;
  const showOptions =
    current.format === "name" && !!current.options && current.difficulty !== "hard";
  const typedMode = current.format === "name" && current.difficulty === "hard";

  const direction =
    (current.format === "find" || current.format === "pin") && lastWrong
      ? directionFrom(coordsOf(current.layer, lastWrong))
      : null;
  const pinDirection =
    current.format === "pin" && pin && geo
      ? directionFrom(unprojectPoint(geo.meta, pin[0], pin[1]))
      : null;
  const guessName =
    current.format === "find" && lastWrong && geo
      ? featureLabel(geo, current.layer, lastWrong, lang)
      : null;

  const prompt =
    current.format === "find" || current.format === "pin"
      ? splitPrompt(translate(lang, "game.placePrompt", { name: "__NAME__" }), answerName)
      : translate(
          lang,
          current.layer === "provinces"
            ? "game.namePromptProvince"
            : current.layer === "districts"
              ? "game.namePromptDistrict"
              : current.layer === "local"
                ? "game.namePromptLocalLevel"
                : current.layer === "rivers"
                ? "game.namePromptRiver"
                : current.layer === "highways"
                  ? "game.namePromptHighway"
                  : current.layer === "capitals"
                    ? "game.namePromptCapital"
                    : "game.namePromptHQ"
        );

  const feedbackKind = phase === "revealing" ? (answeredCorrect ? "correct" : "wrong") : "info";
  const timeUp = phase === "revealing" && results[results.length - 1]?.timeUp;

  return (
    <div className="game-shell">
      <div className="game-hud">
        <div className="wrap game-hud-inner">
          <div className="hud-mode">
            <strong>{t(`layer.${displayLayer}` as MsgKey)}</strong>
            <span>·</span>
            <span>{t(`format.${current.format}` as MsgKey)}</span>
            <span>·</span>
            <span>{t(`diff.${current.difficulty}` as MsgKey)}</span>
          </div>

          <div className="hud-progress">
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{
                  width: `${((index + (phase === "revealing" ? 1 : 0)) / questions.length) * 100}%`,
                }}
              />
            </div>
            <div className="progress-label">
              <span>{t("game.questionOf", { n: index + 1, total: questions.length })}</span>
              {daily ? <span>{t("summary.daily")}</span> : null}
            </div>
          </div>

          <div className="hud-score">
            {clockOn ? (
              <span className={`hud-time ${timeLeft <= 5 ? "is-low" : ""}`}>
                <Clock size={15} /> {timeLeft}s
              </span>
            ) : null}
            <div className="hud-stat streak">
              <span>{t("game.streak")}</span>
              <strong>{streak}</strong>
            </div>
            <div className="hud-stat">
              <span>{t("game.score")}</span>
              <strong>{fmtNum(score, lang)}</strong>
            </div>
          </div>
        </div>
      </div>

      <div className="game-main">
        <div className="game-map">
          <NepalMap
            geo={geo}
            layer={current.layer}
            lang={lang}
            labels={labels}
            tinted={current.difficulty === "easy"}
            borders={borderMode}
            showPlaces={current.format === "find" && isPlaceLayer}
            placeLabels={current.format === "find" && isPlaceLayer && current.difficulty === "easy"}
            showTooltips={phase !== "asking"}
            hideHighlightLabel={current.format === "name" && phase === "asking"}
            priorityLabelId={
              current.format === "find" && phase === "asking" && isLineLayer(current.layer)
                ? current.answerId
                : null
            }
            showInset={current.layer === "districts" && current.difficulty !== "hard"}
            interactive={current.format === "find" && phase === "asking"}
            pinMode={current.format === "pin" && phase === "asking"}
            onPick={pick}
            onMapClick={(xy) => {
              if (current.format === "pin" && phase === "asking") setPin(xy);
            }}
            highlight={current.format === "name" && phase === "asking" ? current.answerId : null}
            correct={phase === "revealing" ? current.answerId : null}
            wrong={lastWrong}
            guess={phase === "revealing" ? guessPoint : null}
            answerPoint={phase === "revealing" && current.format === "pin" ? current.answerPoint ?? null : null}
            showGuessLine={
              phase === "revealing" &&
              !answeredCorrect &&
              !!guessPoint &&
              (current.format === "find" || current.format === "pin")
            }
            lineLabel={
              phase === "revealing" && current.format === "pin" && distanceKm !== undefined
                ? `${Math.round(distanceKm)} ${t("common.km")}`
                : undefined
            }
            dimOthers={
              (phase === "asking" && current.format === "name") ||
              (phase === "revealing" && current.format !== "pin")
            }
            frameKey={phase === "revealing" ? `reveal-${round}-${index}` : undefined}
            resetKey={daily ? `daily-${index}` : `${round}-${index}`}
            ariaLabel={t(`layer.${current.layer}` as MsgKey)}
          />
        </div>

        <section className="game-panel" aria-label={t("game.questionOf", { n: index + 1, total: questions.length })}>
          <div className="question-kicker">
            <span>{t(`layer.${displayLayer}` as MsgKey)}</span>
            {phase === "asking" ? (
              <span>{remaining === 1 ? t("game.oneTryLeft") : t("game.triesLeft", { n: remaining })}</span>
            ) : (
              <span>{answeredCorrect ? t("game.correct") : t("game.notQuite")}</span>
            )}
          </div>

          <h1 className="question-prompt">
            {Array.isArray(prompt) ? (
              <>
                {prompt[0]}
                <span className="prompt-name">{prompt[1]}</span>
                {prompt[2]}
              </>
            ) : (
              prompt
            )}
          </h1>

          {phase === "asking" ? (
            <p className="question-sub">
              {current.format === "pin"
                ? t("game.tapMap")
                : current.format === "find"
                  ? t("game.tapMapFind")
                  : typedMode
                    ? t("game.typePrompt")
                    : t(
                        isLineLayer(current.layer) ? "format.name.desc.line" : "format.name.desc"
                      )}
            </p>
          ) : null}

          {phase === "asking" && current.format === "find" ? (
            <div className="panel-brief">
              <div className="brief-row">
                <span>{t("play.length")}</span>
                <strong>{t("length.n", { n: questions.length })}</strong>
              </div>
              <div className="brief-row">
                <span>{t("play.format")}</span>
                <strong>{t(`format.${current.format}` as MsgKey)}</strong>
              </div>
              <div className="brief-row">
                <span>{t("play.difficulty")}</span>
                <strong>{t(`diff.${current.difficulty}` as MsgKey)}</strong>
              </div>
              {current.difficulty === "easy" &&
              (current.layer === "districts" || current.layer === "local") ? (
                <p className="brief-tip">
                  {t(current.layer === "local" ? "game.zoomHintLocal" : "game.zoomHint")}
                </p>
              ) : null}
            </div>
          ) : null}

          {typedMode && phase === "asking" ? (
            <form onSubmit={submitTyped} style={{ display: "grid", gap: 9 }}>
              <label htmlFor="answer-input" className="sr-only">
                {t("game.typePrompt")}
              </label>
              <input
                id="answer-input"
                className="answer-input"
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                placeholder={t("game.typePrompt")}
                autoComplete="off"
                autoCapitalize="words"
                spellCheck={false}
              />
              <button type="submit" className="btn btn-navy" disabled={!typed.trim()}>
                {t("game.lock")} <ArrowRight size={16} />
              </button>
            </form>
          ) : null}

          {showOptions && current.options ? (
            <div className="options">
              {current.options.map((option) => {
                const isAnswer = option.id === current.answerId;
                const isWrong = wrongIds.includes(option.id);
                const state =
                  phase === "revealing"
                    ? isAnswer
                      ? "correct"
                      : isWrong
                        ? "wrong"
                        : "dim"
                    : isWrong
                      ? "wrong"
                      : undefined;
                return (
                  <button
                    key={option.id}
                    type="button"
                    className="option"
                    data-state={state}
                    disabled={phase === "revealing" || isWrong}
                    onClick={() => pick(option.id)}
                  >
                    <span>{option.label[lang]}</span>
                    {phase === "revealing" && isAnswer ? <Check size={17} /> : null}
                    {isWrong ? <X size={17} /> : null}
                  </button>
                );
              })}
            </div>
          ) : null}

          {current.format === "pin" && phase === "asking" ? (
            <div className="pin-hint">
              <MapPin size={16} />
              <span>
                {pin
                  ? distanceKm === undefined
                    ? t("game.pinPlaced")
                    : `${Math.round(distanceKm)} ${t("common.km")}`
                  : t("game.tapMap")}
              </span>
            </div>
          ) : null}

          {phase === "asking" && attempts > 0 && current.format !== "pin" ? (
            <div className="feedback" data-kind="wrong" aria-live="polite">
              <span className="feedback-icon">
                <X size={15} />
              </span>
              <div>
                <strong>
                  {direction
                    ? t("feedback.tryAgainHint", { dir: direction })
                    : t("game.tryAgain")}
                </strong>
                <span className="fact">
                  {remaining === 1 ? t("game.oneTryLeft") : t("game.triesLeft", { n: remaining })}
                </span>
              </div>
            </div>
          ) : null}

          {phase === "revealing" ? (
            <div className="feedback" data-kind={feedbackKind} aria-live="polite">
              <span className="feedback-icon">
                {answeredCorrect ? <Check size={15} /> : <X size={15} />}
              </span>
              <div>
                <strong>
                  {revealMessage(
                    current.format,
                    answeredCorrect ?? false,
                    answerName,
                    distanceKm,
                    timeUp,
                    direction || pinDirection,
                    guessName,
                    t
                  )}
                </strong>
                <span className="fact">{answerFact}</span>
                {current.format === "pin" && distanceKm !== undefined ? (
                  <span className="fact">
                    {Math.round(distanceKm)} {t("common.km")} · {currentResult?.points ?? 0}{" "}
                    {t("common.points")}
                  </span>
                ) : (
                  <span className="fact">
                    +{currentResult?.points ?? 0} {t("common.points")}
                  </span>
                )}
              </div>
            </div>
          ) : null}

          <div className="panel-actions">
            {phase === "asking" ? (
              <>
                {current.format === "pin" ? (
                  <button type="button" className="btn btn-primary" onClick={lockPin} disabled={!pin}>
                    {t("game.lock")} <ArrowRight size={16} />
                  </button>
                ) : null}
                <button type="button" className="btn btn-plain" onClick={showAnswer}>
                  {t("game.showAnswer")}
                </button>
              </>
            ) : (
              <>
                <button type="button" className="btn btn-primary" onClick={next}>
                  {index + 1 >= questions.length ? t("summary.title") : t("game.next")}{" "}
                  <ArrowRight size={16} />
                </button>
                <span className="spacer" />
              </>
            )}
            <span className="spacer" />
            <Link href="/play" className="btn btn-ghost btn-sm">
              {t("summary.changeMode")}
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}

function splitPrompt(template: string, name: string): [string, string, string] {
  const parts = template.split("__NAME__");
  return [parts[0] ?? "", name, parts[1] ?? ""];
}

function compassName(dir: string, lang: "en" | "ne"): string {
  const en: Record<string, string> = {
    n: "north",
    ne: "north-east",
    e: "east",
    se: "south-east",
    s: "south",
    sw: "south-west",
    w: "west",
    nw: "north-west",
  };
  const ne: Record<string, string> = {
    n: "उत्तर",
    ne: "उत्तर-पूर्व",
    e: "पूर्व",
    se: "दक्षिण-पूर्व",
    s: "दक्षिण",
    sw: "दक्षिण-पश्चिम",
    w: "पश्चिम",
    nw: "उत्तर-पश्चिम",
  };
  return (lang === "ne" ? ne : en)[dir] ?? dir;
}

function factLine(
  geo: GeoData,
  question: Question,
  lang: "en" | "ne",
  t: (key: MsgKey, vars?: Record<string, string | number>) => string
): string {
  if (question.layer === "rivers" || question.layer === "highways") {
    const line = (question.layer === "rivers" ? geo.rivers : geo.highways).find(
      (l) => l.id === question.answerId
    );
    if (!line) return "";
    const km = `${Math.round(line.lengthKm)} ${t("common.km")}`;
    return [line.note[lang], `${t("common.length")}: ${km}`].filter(Boolean).join(" · ");
  }
  if (question.layer === "districts") {
    const district = geo.districts.find((d) => d.id === question.answerId);
    if (!district) return "";
    const province = geo.provinces.find((p) => p.id === district.provinceId);
    const hq = geo.places.find((p) => p.id === district.hqId);
    return [province?.name[lang], hq ? `${t("common.hq")}: ${hq.name[lang]}` : null]
      .filter(Boolean)
      .join(" · ");
  }
  if (question.layer === "provinces") {
    const province = geo.provinces.find((p) => p.id === question.answerId);
    if (!province) return "";
    const capital = geo.places.find((p) => p.id === province.capitalId);
    return capital ? `${t("common.capital")}: ${capital.name[lang]}` : "";
  }
  if (question.layer === "local") {
    const local = geo.localLevels.find((l) => l.id === question.answerId);
    if (!local) return "";
    const district = geo.districts.find((d) => d.id === local.districtId);
    const province = geo.provinces.find((p) => p.id === local.provinceId);
    return [t(`localType.${local.type}` as MsgKey), district?.name[lang], province?.name[lang]]
      .filter(Boolean)
      .join(" · ");
  }
  const place = geo.places.find((p) => p.id === question.answerId);
  if (!place) return "";
  const province = geo.provinces.find((p) => p.id === place.provinceId);
  const district = place.districtId ? geo.districts.find((d) => d.id === place.districtId) : undefined;
  return [district?.name[lang], province?.name[lang]].filter(Boolean).join(" · ");
}

function revealMessage(
  format: Format,
  correct: boolean,
  name: string,
  distanceKm: number | undefined,
  timeUp: boolean | undefined,
  direction: string | null,
  guessName: string | null,
  t: (key: MsgKey, vars?: Record<string, string | number>) => string
): string {
  if (format === "pin" && distanceKm !== undefined) {
    if (distanceKm <= 3) return t("feedback.pinPerfect", { name });
    const km = Math.round(distanceKm);
    return direction
      ? t("feedback.pinDistanceDir", { km, name, dir: direction })
      : t("feedback.pinDistance", { km, name });
  }
  if (correct) return t("feedback.correct", { name });
  if (timeUp) return `${t("game.timeUp")} ${t("feedback.itWas", { name })}`;
  if (format === "find" && direction) {
    return guessName
      ? t("feedback.wrongGuess", { guess: guessName, name, dir: direction })
      : t("feedback.wrong", { name, dir: direction });
  }
  return t("feedback.itWas", { name });
}
