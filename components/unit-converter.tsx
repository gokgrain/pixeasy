"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { categoryNames, unitCopy, unitNames, type UnitLocale } from "@/content/unit-converter";
import { belowZero, categories, convert, historyKey, parseValue, readHistory, sameConversion, saveConversion, unitIds, type Category, type HistoryEntry } from "@/lib/unit-converter";

function UnitPicker({ locale, category, value, label, change }: {
  locale: UnitLocale; category: Category; value: string; label: string; change: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const trigger = useRef<HTMLButtonElement>(null);
  const id = useId();
  const t = unitCopy[locale];
  const normalize = (s: string) => s.normalize("NFKC").toLowerCase().trim();
  const matches = unitIds(category).filter(key => normalize([key, ...Object.values(unitNames[key]), key === "lb" ? "lbs pounds" : key === "in" ? "inches" : key === "ft" ? "feet" : ""].join(" ")).includes(normalize(query)));
  function choose(key: string) {
    change(key);
    setOpen(false);
    trigger.current?.focus();
  }
  return <div className="unit-picker" onBlur={event => {
    if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
  }}>
    <button ref={trigger} type="button" aria-expanded={open} aria-label={label + " · " + unitNames[value][locale]} onClick={() => {
      setQuery(""); setActive(0); setOpen(!open);
    }}>{unitNames[value][locale]} ({value}) ⌄</button>
    {open && <div className="unit-options">
      <input autoFocus role="combobox" aria-label={t.search} aria-expanded="true" aria-controls={id}
        aria-activedescendant={matches[active] ? id + "-" + active : undefined}
        value={query} onChange={event => { setQuery(event.target.value); setActive(0); }}
        onKeyDown={event => {
          if (event.key === "Escape") { setOpen(false); trigger.current?.focus(); }
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            setActive(Math.max(0, Math.min(matches.length - 1, active + (event.key === "ArrowDown" ? 1 : -1))));
          }
          if (event.key === "Enter" && matches[active]) { event.preventDefault(); choose(matches[active]); }
        }} />
      <div role="listbox" id={id} aria-label={label}>{matches.map((key, index) =>
        <div key={key} id={id + "-" + index} role="option" aria-selected={index === active}
          onMouseDown={event => event.preventDefault()} onClick={() => choose(key)}>{unitNames[key][locale]} ({key})</div>
      )}{!matches.length && <p>{t.noMatches}</p>}</div>
    </div>}
  </div>;
}

const initial = { category: "length" as Category, from: "mm", to: "cm", raw: "1", reverse: false };
const preferenceKey = "pixeasy:unit-converter:preferences:v1";

export function UnitConverter({ locale, zonesHref }: { locale: UnitLocale; zonesHref: string }) {
  const t = unitCopy[locale];
  const [state, setState] = useState(initial);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [auto, setAuto] = useState(true);
  const [more, setMore] = useState(false);
  const [status, setStatus] = useState("");
  const [ready, setReady] = useState(false);
  const pending = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dirty = useRef(false);
  const { category, from, to, raw, reverse } = state;
  const source = reverse ? to : from;
  const target = reverse ? from : to;
  const value = parseValue(raw);
  const result = convert(category, source, target, value);
  const format = new Intl.NumberFormat(locale, {
    maximumSignificantDigits: 10, useGrouping: false,
  });
  const display = (number: number) => Math.abs(number) >= 1e12 || (number !== 0 && Math.abs(number) < 1e-6)
    ? Number(number.toPrecision(10)).toExponential() : format.format(number);
  const line = (item: HistoryEntry) =>
    item.value + " " + item.from + " = " + convert(item.category, item.from, item.to, item.value) + " " + item.to;

  useEffect(() => {
    queueMicrotask(() => {
      try {
        setHistory(readHistory(localStorage.getItem(historyKey)));
        const saved = JSON.parse(localStorage.getItem(preferenceKey) ?? "null");
        if (saved && categories.includes(saved.category)) {
          const ids = unitIds(saved.category);
          if (ids.includes(saved.from) && ids.includes(saved.to)) {
            setState({ ...initial, category: saved.category, from: saved.from, to: saved.to });
          }
        }
        if (typeof saved?.auto === "boolean") setAuto(saved.auto);
      } catch { /* Storage may be disabled. */ }
      setReady(true);
    });
    return () => { if (pending.current !== null) clearTimeout(pending.current); };
  }, []);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(historyKey, JSON.stringify(history)); } catch { /* Keep session history. */ }
  }, [ready, history]);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(preferenceKey, JSON.stringify({ category, from, to, auto })); } catch { /* Optional. */ }
  }, [ready, category, from, to, auto]);

  function cancel() {
    if (pending.current !== null) clearTimeout(pending.current);
    pending.current = null;
    dirty.current = false;
  }
  function record(next: typeof initial) {
    cancel();
    const entry = {
      category: next.category, from: next.reverse ? next.to : next.from,
      to: next.reverse ? next.from : next.to, value: parseValue(next.raw), timestamp: new Date().toISOString(),
    };
    if (convert(entry.category, entry.from, entry.to, entry.value) === null) return;
    setHistory(previous => previous[0] && sameConversion(previous[0], entry) ? previous : saveConversion(previous, entry));
  }
  function edit(next: typeof initial) {
    cancel();
    setState(next);
    if (auto && ready) {
      dirty.current = true;
      pending.current = setTimeout(() => record(next), 1200);
    }
  }
  function switchContext(next: typeof initial) { cancel(); setState(next); }
  function flush() { if (dirty.current) record(state); }
  async function copy(text: string) {
    try { await navigator.clipboard.writeText(text); setStatus(t.copied); }
    catch { setStatus(t.copyFailed); }
  }
  return <section className="world-time-panel unit-converter" aria-label={t.title}>
    <div className="unit-actions">{categories.map((key, index) => <button key={key} type="button"
      aria-pressed={key === category} onClick={() => {
        if (category === key) return;
        const [first, second] = unitIds(key);
        switchContext({ ...initial, category: key, from: first, to: second });
      }}>{categoryNames[locale][index]}</button>)}</div>
    <div className="unit-fields">{([false, true] as const).map(side => {
      const field = side ? "to" : "from";
      const label = side ? t.to : t.from;
      return <div key={field}>
        <UnitPicker key={category} locale={locale} category={category} value={state[field]} label={label}
          change={unit => switchContext({ ...state, [field]: unit })} />
        <label>{label} · {t.value}<input value={side === reverse ? raw : result === null ? "" : display(result)}
          inputMode="decimal" aria-invalid={side === reverse && raw.trim() !== "" && result === null}
          onChange={event => edit({ ...state, raw: event.target.value, reverse: side })}
          onBlur={event => { if (!event.relatedTarget?.closest(".unit-converter")) flush(); }}
          onKeyDown={event => { if (event.key === "Enter") flush(); }} /></label>
      </div>;
    })}</div>
    {raw.trim() && result === null && <p className="time-error">{category === "temperature" && belowZero(source, value) ? t.absolute : t.invalid}</p>}
    <div className="unit-actions">
      <button type="button" onClick={() => switchContext({ ...state, from: to, to: from, reverse: !reverse })}>{t.swap}</button>
      <button type="button" disabled={result === null} onClick={() => copy(result + " " + target)}>{t.copy}</button>
      <button type="button" onClick={() => switchContext(initial)}>{t.reset}</button>
      <button type="button" disabled={!ready || result === null} onClick={() => record(state)}>{t.save}</button>
      <span role="status">{status}</span>
    </div>
    {category === "duration" && <p><Link href={zonesHref}>{t.zones}</Link></p>}
    <div className="unit-fields">
      <section><h2>{t.all}</h2><ul className="unit-list">{unitIds(category).map(unit => {
        const equivalent = convert(category, source, unit, value);
        return <li key={unit} className={unit === target ? "unit-target" : undefined}>
          <span>{unitNames[unit][locale]} ({unit})</span><strong>{equivalent === null ? "—" : display(equivalent)}</strong>
          <button type="button" aria-label={t.copy + " " + unit} disabled={equivalent === null} onClick={() => copy(equivalent + " " + unit)}>{t.copy}</button>
        </li>;
      })}</ul></section>
      <section><h2>{t.history}</h2>
        <label><input type="checkbox" checked={auto} onChange={event => { cancel(); setAuto(event.target.checked); }} /> {t.auto}</label>
        <p>{t.privacy}</p>
        {!history.length && <p>{t.empty}</p>}
        <ul className="unit-list unit-history">{history.slice(0, more ? 50 : 5).map((item, index) => <li key={item.timestamp + index}>
          <button type="button" aria-label={t.restore + " " + line(item)} onClick={() =>
            switchContext({ category: item.category, from: item.from, to: item.to, raw: String(item.value), reverse: false })}>
            {categoryNames[locale][categories.indexOf(item.category)]} · {display(item.value)} {item.from} = {display(convert(item.category, item.from, item.to, item.value)!)} {item.to}
            <small>{new Date(item.timestamp).toLocaleString(locale)}</small>
          </button>
          <button type="button" aria-label={t.copy + " " + line(item)} onClick={() => copy(line(item))}>{t.copy}</button>
          <button type="button" aria-label={t.remove + " " + line(item)} onClick={() => setHistory(items => items.filter(entry => entry !== item))}>{t.remove}</button>
        </li>)}</ul>
        <div className="unit-actions">
          {history.length > 5 && <button type="button" onClick={() => setMore(!more)}>{more ? t.less : t.more}</button>}
          {!!history.length && <><button type="button" onClick={() => copy(history.map(line).join("\n"))}>{t.copyAll}</button>
            <button type="button" onClick={() => { cancel(); if (window.confirm(t.confirm)) setHistory([]); }}>{t.clear}</button></>}
        </div>
      </section>
    </div>
  </section>;
}
