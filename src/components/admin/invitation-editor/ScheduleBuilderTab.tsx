"use client";

import { useState } from "react";
import {
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  GripVertical,
  MapPin,
  Sparkles,
  ExternalLink,
  AlertCircle,
} from "lucide-react";
import type { ScheduleEvent } from "@/data/preview-templates";
import {
  buildScheduleEventFromPreset,
  KHMER_CEREMONY_PRESETS,
} from "@/lib/invitations/ceremony-presets";
import { parseGoogleMapsInput } from "@/lib/invitations/maps";
import { resolveGoogleMapsLinkAction } from "@/app/actions/invitations";
import { toCompactIsoDate } from "@/lib/date/format";
import type { InvitationFormState } from "./editor-helpers";

interface ScheduleBuilderTabProps {
  form: InvitationFormState;
  onChange: (patch: Partial<InvitationFormState>) => void;
}

export function ScheduleBuilderTab({ form, onChange }: ScheduleBuilderTabProps) {
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [mapErrorById, setMapErrorById] = useState<Record<string, string>>({});

  const events = form.schedule_json;

  const updateEvent = (index: number, patch: Partial<ScheduleEvent>) => {
    onChange({
      schedule_json: events.map((ev, i) =>
        i === index ? { ...ev, ...patch } : ev
      ),
    });
  };

  const moveEvent = (from: number, to: number) => {
    if (to < 0 || to >= events.length || from === to) return;
    const copy = [...events];
    const [moved] = copy.splice(from, 1);
    copy.splice(to, 0, moved);
    onChange({ schedule_json: copy });
  };

  const handleAddBlank = () => {
    const c = toCompactIsoDate(form.event_date);
    const ev: ScheduleEvent = {
      id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      time: "08:00 AM",
      title: "",
      khmerTitle: "",
      location: form.venue_name || "",
      description: "",
      descriptionKh: "",
      startUtc: `${c}T010000Z`,
      endUtc: `${c}T020000Z`,
    };
    onChange({ schedule_json: [...events, ev] });
  };

  const handleResolveEventMap = async (index: number, raw: string) => {
    const ev = events[index];
    if (!ev) return;
    const trimmed = raw.trim();
    if (!trimmed) {
      updateEvent(index, { mapDirectUrl: undefined });
      setMapErrorById((prev) => {
        const next = { ...prev };
        delete next[ev.id];
        return next;
      });
      return;
    }

    const sync = parseGoogleMapsInput(trimmed);
    if (sync.ok && sync.directUrl) {
      updateEvent(index, { mapDirectUrl: sync.directUrl });
      setMapErrorById((prev) => {
        const next = { ...prev };
        delete next[ev.id];
        return next;
      });
      return;
    }

    if (sync.isShortLink) {
      const res = await resolveGoogleMapsLinkAction(trimmed);
      if (res.ok && res.data) {
        updateEvent(index, { mapDirectUrl: res.data.directUrl });
        setMapErrorById((prev) => {
          const next = { ...prev };
          delete next[ev.id];
          return next;
        });
      } else {
        setMapErrorById((prev) => ({
          ...prev,
          [ev.id]: res.error || "Could not resolve map link.",
        }));
      }
      return;
    }

    updateEvent(index, { mapDirectUrl: trimmed });
    setMapErrorById((prev) => ({
      ...prev,
      [ev.id]: sync.error || "Enter a valid Google Maps URL.",
    }));
  };

  const inputCls =
    "w-full rounded-xl border border-gold/30 bg-cream px-3 py-2 text-xs text-charcoal placeholder:text-muted/55 focus:border-gold focus:outline-none";

  return (
    <div className="space-y-5">
      {/* One-Click Khmer Ceremony Presets */}
      <div className="rounded-2xl border border-gold/25 bg-cream/65 p-4 space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-charcoal">
            <Sparkles className="h-3.5 w-3.5 text-gold-dark" />
            <span>Quick-Insert Khmer Ceremony Presets</span>
          </div>
          <button
            type="button"
            onClick={handleAddBlank}
            className="inline-flex items-center gap-1 rounded-full bg-emerald px-3.5 py-1.5 text-xs font-semibold text-ivory hover:bg-emerald-soft"
          >
            <Plus className="h-3.5 w-3.5 text-gold-light" />
            <span>Blank Event</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {KHMER_CEREMONY_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() =>
                onChange({
                  schedule_json: [
                    ...events,
                    buildScheduleEventFromPreset(
                      preset,
                      form.event_date,
                      form.venue_name
                    ),
                  ],
                })
              }
              className="inline-flex items-center gap-1.5 rounded-full border border-gold/35 bg-ivory px-3 py-1.5 text-xs font-medium text-charcoal hover:border-gold hover:bg-gold/10 transition-colors"
            >
              <Plus className="h-3 w-3 text-gold-dark" />
              <span className="font-khmer">{preset.labelKh}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Event Rows */}
      {events.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gold/35 bg-ivory p-8 text-center">
          <p className="text-sm font-medium text-charcoal">
            No schedule items yet
          </p>
          <p className="text-xs text-muted mt-1">
            Tap any Khmer ceremony preset above to insert instantly, or click Blank Event.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {events.map((ev, idx) => {
            const hasCustomMap = Boolean(ev.mapDirectUrl);
            const mapErr = mapErrorById[ev.id];
            return (
              <div
                key={ev.id}
                draggable
                onDragStart={() => setDragIndex(idx)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (dragIndex !== null) {
                    moveEvent(dragIndex, idx);
                    setDragIndex(null);
                  }
                }}
                onDragEnd={() => setDragIndex(null)}
                className={`rounded-2xl border bg-ivory p-4 space-y-3 transition-opacity ${
                  dragIndex === idx ? "opacity-50 border-gold" : "border-gold/25"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      title="Drag to reorder"
                      className="cursor-grab text-muted hover:text-charcoal"
                    >
                      <GripVertical className="h-4 w-4" />
                    </span>
                    <span className="rounded-full bg-gold/15 px-2.5 py-0.5 text-[11px] font-semibold text-gold-dark">
                      #{idx + 1} • {ev.time || "Time"}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveEvent(idx, idx - 1)}
                      aria-label="Move event up"
                      className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-gold/25 text-muted hover:text-charcoal disabled:opacity-35"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === events.length - 1}
                      onClick={() => moveEvent(idx, idx + 1)}
                      aria-label="Move event down"
                      className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-gold/25 text-muted hover:text-charcoal disabled:opacity-35"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onChange({
                          schedule_json: events.filter((_, i) => i !== idx),
                        })
                      }
                      aria-label="Delete event"
                      className="ml-1 inline-flex h-7 w-7 items-center justify-center rounded-full text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <input
                    type="text"
                    placeholder="Time (e.g. 07:00 AM)"
                    value={ev.time}
                    onChange={(e) => updateEvent(idx, { time: e.target.value })}
                    className={inputCls}
                  />
                  <input
                    type="text"
                    placeholder="Title (KH) e.g. ពិធីហែជំនូន"
                    value={ev.khmerTitle}
                    onChange={(e) =>
                      updateEvent(idx, { khmerTitle: e.target.value })
                    }
                    className={`${inputCls} font-khmer`}
                  />
                  <input
                    type="text"
                    placeholder="Title (EN) e.g. Hae Chamnoun"
                    value={ev.title}
                    onChange={(e) => updateEvent(idx, { title: e.target.value })}
                    className={inputCls}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    placeholder="Venue / Room note"
                    value={ev.location}
                    onChange={(e) =>
                      updateEvent(idx, { location: e.target.value })
                    }
                    className={`${inputCls} font-khmer`}
                  />
                  <input
                    type="text"
                    placeholder="Short note (KH)"
                    value={ev.descriptionKh ?? ""}
                    onChange={(e) =>
                      updateEvent(idx, { descriptionKh: e.target.value })
                    }
                    className={`${inputCls} font-khmer`}
                  />
                </div>

                <input
                  type="text"
                  placeholder="Short note (EN)"
                  value={ev.description}
                  onChange={(e) =>
                    updateEvent(idx, { description: e.target.value })
                  }
                  className={inputCls}
                />

                {/* Optional different-venue map link */}
                <div className="pt-1 border-t border-gold/15">
                  <label className="inline-flex items-center gap-2 text-[11px] font-medium text-muted cursor-pointer">
                    <input
                      type="checkbox"
                      checked={hasCustomMap}
                      onChange={(e) => {
                        if (!e.target.checked) {
                          updateEvent(idx, { mapDirectUrl: undefined });
                        } else {
                          updateEvent(idx, { mapDirectUrl: " " });
                        }
                      }}
                      className="h-3.5 w-3.5 accent-emerald"
                    />
                    <MapPin className="h-3 w-3 text-gold-dark" />
                    <span>Different venue? Add a separate Google Maps link</span>
                  </label>
                  {hasCustomMap && (
                    <div className="mt-2 space-y-1">
                      <div className="flex gap-2 items-center">
                        <input
                          type="url"
                          placeholder="Paste Google Maps link for this ceremony..."
                          value={(ev.mapDirectUrl ?? "").trim()}
                          onChange={(e) =>
                            updateEvent(idx, { mapDirectUrl: e.target.value })
                          }
                          onBlur={(e) =>
                            void handleResolveEventMap(idx, e.target.value)
                          }
                          className={inputCls}
                        />
                        {ev.mapDirectUrl?.trim().startsWith("http") && (
                          <a
                            href={ev.mapDirectUrl.trim()}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gold/30 text-emerald hover:bg-cream"
                            title="Open event map"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                      {mapErr && (
                        <p className="text-[11px] text-red-600 inline-flex items-center gap-1">
                          <AlertCircle className="h-3 w-3" /> {mapErr}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
