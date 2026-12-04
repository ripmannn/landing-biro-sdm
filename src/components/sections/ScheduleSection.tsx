"use client";

import * as React from "react";
import Link from "next/link";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/react/daygrid";
import listPlugin from "@fullcalendar/react/list";
import interactionPlugin from "@fullcalendar/react/interaction";
import idLocale from "@fullcalendar/react/locales/id";
import classicTheme from "@fullcalendar/react/themes/classic";
import "@fullcalendar/react/skeleton.css";
import "@fullcalendar/react/themes/classic/theme.css";
import "@fullcalendar/react/themes/classic/palette.css";
import {
  CalendarDays,
  Clock,
  MapPin,
  Images,
  ArrowRight,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { formatDateID, formatTimeRangeID, MONTH_NAMES_ID } from "@/lib/utils";
import type { CalendarEvent, EventCategory } from "@/types/database";

function getDateTile(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return { day: "--", month: "---" };
  const day = String(d.getDate()).padStart(2, "0");
  const month = (MONTH_NAMES_ID[d.getMonth()] || "").slice(0, 3).toUpperCase();
  return { day, month };
}

function toLocalDateKey(isoOrDate: string | Date): string {
  const d = typeof isoOrDate === "string" ? new Date(isoOrDate) : isoOrDate;
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

export function ScheduleSection({
  events,
  categories,
}: {
  events: CalendarEvent[];
  categories: EventCategory[];
}) {
  const [selectedEvent, setSelectedEvent] = React.useState<CalendarEvent | null>(null);
  const [selectedDateEvents, setSelectedDateEvents] = React.useState<{
    date: string;
    items: CalendarEvent[];
  } | null>(null);
  const [activeCategoryId, setActiveCategoryId] = React.useState<string>("all");

  const filteredEvents = React.useMemo(() => {
    if (activeCategoryId === "all") return events;
    return events.filter((e) => e.category_id === activeCategoryId);
  }, [events, activeCategoryId]);

  // Map date -> category colors for visual dots & day-cell highlights
  const dateColorMap = React.useMemo(() => {
    const map = new Map<string, string[]>();
    for (const evt of filteredEvents) {
      const startKey = toLocalDateKey(evt.start_at);
      if (!startKey) continue;
      const color = evt.category?.color || "#005AA9";
      const existing = map.get(startKey) ?? [];
      if (!existing.includes(color)) existing.push(color);
      map.set(startKey, existing);
    }
    return map;
  }, [filteredEvents]);

  // Combine foreground event pills + subtle tinted background highlights per category color
  const calendarEvents = React.useMemo(() => {
    const foreground = filteredEvents.map((evt) => {
      const color = evt.category?.color || "#005AA9";
      return {
        id: evt.id,
        title: evt.title,
        start: evt.start_at,
        end: evt.end_at ?? undefined,
        allDay: evt.is_all_day,
        backgroundColor: color,
        borderColor: color,
        textColor: "#ffffff",
        extendedProps: { raw: evt, color },
      };
    });

    const backgrounds = filteredEvents.map((evt) => {
      const color = evt.category?.color || "#005AA9";
      return {
        id: `bg-${evt.id}`,
        start: toLocalDateKey(evt.start_at),
        end: evt.end_at ? toLocalDateKey(evt.end_at) : undefined,
        allDay: true,
        display: "background" as const,
        backgroundColor: color,
      };
    });

    return [...backgrounds, ...foreground];
  }, [filteredEvents]);

  // 3-5 upcoming events (F-04)
  const upcomingEvents = React.useMemo(() => {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const upcoming = filteredEvents.filter(
      (e) => new Date(e.start_at).getTime() >= startOfToday
    );
    return (upcoming.length > 0 ? upcoming : filteredEvents).slice(0, 5);
  }, [filteredEvents]);

  return (
    <section id="jadwal" className="scroll-mt-20 bg-slate-50 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <Badge className="mb-3">Agenda Resmi Biro SDM</Badge>
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Kalender Jadwal Kegiatan
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
              Setiap tanggal berkegiatan ditandai warna sesuai kategorinya. Klik tanggal atau kegiatan untuk melihat rincian waktu, lokasi, dan dokumentasi.
            </p>
          </div>

          {/* Interactive Category Filter Pills */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveCategoryId("all")}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                activeCategoryId === "all"
                  ? "border-[#005AA9] bg-[#005AA9] text-white shadow-xs"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
              }`}
            >
              Semua ({events.length})
            </button>
            {categories.map((cat) => {
              const active = activeCategoryId === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategoryId(active ? "all" : cat.id)}
                  className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                    active
                      ? "text-white shadow-xs"
                      : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                  }`}
                  style={
                    active
                      ? { backgroundColor: cat.color, borderColor: cat.color }
                      : undefined
                  }
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: active ? "#ffffff" : cat.color }}
                  />
                  {cat.name}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* Calendar Surface */}
          <div className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-[0_6px_24px_rgba(15,23,42,0.05)] lg:col-span-8">
            <div className="grid h-1 w-full grid-cols-3">
              <div className="bg-[#005AA9]" />
              <div className="bg-[#6DBE45]" />
              <div className="bg-[#F58220]" />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-5 py-3.5">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                <Sparkles className="h-4 w-4 text-[#F58220]" />
                <span>Tampilan Kalender Interaktif</span>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-slate-500">
                {categories.map((cat) => (
                  <span key={cat.id} className="inline-flex items-center gap-1.5">
                    <span
                      className="h-2.5 w-2.5 rounded-sm"
                      style={{ backgroundColor: cat.color }}
                    />
                    {cat.name}
                  </span>
                ))}
              </div>
            </div>

            <div className="fc-bps-wrapper p-4 sm:p-6">
              <div className="hidden md:block">
                <FullCalendar
                  plugins={[classicTheme, dayGridPlugin, interactionPlugin]}
                  initialView="dayGridMonth"
                  locale={idLocale}
                  headerToolbar={{
                    left: "prev,next today",
                    center: "title",
                    right: "",
                  }}
                  height="auto"
                  dayMaxEvents={3}
                  events={calendarEvents}
                  dayCellTopContent={(arg) => {
                    const key = arg.date.toISOString().slice(0, 10);
                    const colors = dateColorMap.get(key) ?? [];
                    return (
                      <div className="flex w-full items-center justify-between gap-1 px-0.5 py-0.5">
                        <span
                          className={`inline-flex h-6 min-w-6 items-center justify-center rounded-full px-1.5 text-xs font-bold tabular-nums ${
                            arg.isToday
                              ? "bg-[#005AA9] text-white shadow-2xs"
                              : colors.length > 0
                              ? "font-extrabold text-slate-900"
                              : "text-slate-600"
                          }`}
                        >
                          {arg.dayNumberText}
                        </span>
                        {colors.length > 0 && (
                          <span className="flex items-center gap-0.5">
                            {colors.slice(0, 3).map((c) => (
                              <span
                                key={c}
                                className="h-2 w-2 rounded-full ring-1 ring-white"
                                style={{ backgroundColor: c }}
                              />
                            ))}
                          </span>
                        )}
                      </div>
                    );
                  }}
                  eventContent={(arg) => {
                    if (arg.event.display === "background") return null;
                    const raw = arg.event.extendedProps.raw as CalendarEvent | undefined;
                    const color =
                      (arg.event.extendedProps.color as string) ||
                      raw?.category?.color ||
                      "#005AA9";
                    return (
                      <div
                        className="flex w-full items-center gap-1.5 overflow-hidden rounded-lg px-2 py-1 text-[11px] font-bold text-white shadow-xs transition hover:brightness-95"
                        style={{ backgroundColor: color }}
                        title={arg.event.title}
                      >
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-white/90" />
                        {arg.timeText && (
                          <span className="shrink-0 opacity-90">{arg.timeText}</span>
                        )}
                        <span className="truncate">{arg.event.title}</span>
                      </div>
                    );
                  }}
                  eventClick={(info) => {
                    if (info.event.display === "background") return;
                    const raw = info.event.extendedProps.raw as CalendarEvent;
                    setSelectedEvent(raw);
                  }}
                  dateClick={(info) => {
                    const clickedDay = info.dateStr.slice(0, 10);
                    const matches = filteredEvents.filter(
                      (e) => toLocalDateKey(e.start_at) === clickedDay
                    );
                    if (matches.length === 1) {
                      setSelectedEvent(matches[0]);
                    } else if (matches.length > 1) {
                      setSelectedDateEvents({ date: clickedDay, items: matches });
                    }
                  }}
                />
              </div>

              {/* Mobile List View (F-03) */}
              <div className="md:hidden">
                <FullCalendar
                  plugins={[classicTheme, listPlugin]}
                  initialView="listMonth"
                  locale={idLocale}
                  headerToolbar={{
                    left: "prev,next",
                    center: "title",
                    right: "today",
                  }}
                  height="auto"
                  noEventsContent="Belum ada kegiatan terjadwal pada bulan ini."
                  events={calendarEvents.filter((e) => !("display" in e))}
                  eventClick={(info) => {
                    const raw = info.event.extendedProps.raw as CalendarEvent;
                    setSelectedEvent(raw);
                  }}
                />
              </div>
            </div>
          </div>

          {/* Upcoming Events Sidebar (F-04) */}
          <div className="lg:col-span-4">
            <div className="sticky top-24 rounded-3xl border border-slate-200/90 bg-white p-6 shadow-[0_6px_24px_rgba(15,23,42,0.05)]">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <h3 className="text-lg font-extrabold tracking-tight text-slate-900">
                    Kegiatan Mendatang
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {upcomingEvents.length} agenda terdekat
                  </p>
                </div>
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#005AA9]/10 text-[#005AA9]">
                  <CalendarDays className="h-5 w-5" />
                </span>
              </div>

              <div className="mt-4 space-y-3">
                {upcomingEvents.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-500">
                    Belum ada kegiatan pada kategori ini.
                  </div>
                ) : (
                  upcomingEvents.map((evt) => {
                    const tile = getDateTile(evt.start_at);
                    const catColor = evt.category?.color || "#005AA9";
                    return (
                      <button
                        key={evt.id}
                        type="button"
                        onClick={() => setSelectedEvent(evt)}
                        className="group relative flex w-full items-start gap-3.5 overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-50/50 p-3.5 text-left transition-all hover:border-[#005AA9]/40 hover:bg-white hover:shadow-sm"
                      >
                        <span
                          className="absolute bottom-0 left-0 top-0 w-1.5"
                          style={{ backgroundColor: catColor }}
                        />
                        <div
                          className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl text-white shadow-2xs"
                          style={{ backgroundColor: catColor }}
                        >
                          <span className="text-[10px] font-extrabold tracking-wider opacity-90">
                            {tile.month}
                          </span>
                          <span className="text-base font-extrabold leading-none tabular-nums">
                            {tile.day}
                          </span>
                        </div>

                        <div className="min-w-0 flex-1">
                          <span
                            className="inline-block text-[11px] font-bold"
                            style={{ color: catColor }}
                          >
                            {evt.category?.name || "Kegiatan SDM"}
                          </span>
                          <p className="mt-0.5 line-clamp-2 text-sm font-bold leading-snug text-slate-900 group-hover:text-[#005AA9]">
                            {evt.title}
                          </p>
                          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-medium text-slate-500">
                            <span className="inline-flex items-center gap-1">
                              <Clock className="h-3 w-3 text-slate-400" />
                              {formatTimeRangeID(evt.start_at, evt.end_at, evt.is_all_day)}
                            </span>
                            {evt.location && (
                              <span className="inline-flex items-center gap-1 truncate">
                                <MapPin className="h-3 w-3 shrink-0 text-slate-400" />
                                <span className="truncate">{evt.location}</span>
                              </span>
                            )}
                          </div>
                        </div>

                        <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-[#005AA9]" />
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal Detail Kegiatan (US-02) */}
      <Dialog
        open={Boolean(selectedEvent)}
        onOpenChange={(open) => !open && setSelectedEvent(null)}
        title={selectedEvent?.title}
      >
        {selectedEvent && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="inline-flex items-center rounded-full px-3 py-1 text-xs font-bold text-white"
                style={{
                  backgroundColor: selectedEvent.category?.color || "#005AA9",
                }}
              >
                {selectedEvent.category?.name || "Kegiatan SDM"}
              </span>
            </div>

            <div className="grid gap-3 rounded-2xl border border-slate-200/80 bg-slate-50 p-4 text-sm text-slate-700 sm:grid-cols-2">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#005AA9] shadow-2xs">
                  <CalendarDays className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[11px] font-semibold text-slate-400">Tanggal</p>
                  <p className="font-bold text-slate-900">
                    {formatDateID(selectedEvent.start_at)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#6DBE45] shadow-2xs">
                  <Clock className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[11px] font-semibold text-slate-400">Waktu</p>
                  <p className="font-bold text-slate-900">
                    {formatTimeRangeID(
                      selectedEvent.start_at,
                      selectedEvent.end_at,
                      selectedEvent.is_all_day
                    )}
                  </p>
                </div>
              </div>
              {selectedEvent.location && (
                <div className="flex items-start gap-2.5 sm:col-span-2">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#F58220] shadow-2xs">
                    <MapPin className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-[11px] font-semibold text-slate-400">Lokasi</p>
                    <p className="font-semibold text-slate-800">{selectedEvent.location}</p>
                  </div>
                </div>
              )}
            </div>

            {selectedEvent.description && (
              <div className="text-sm leading-relaxed text-slate-600">
                {selectedEvent.description}
              </div>
            )}

            {selectedEvent.linked_album_slug && (
              <div className="border-t border-slate-100 pt-4">
                <Link
                  href={`/album/${selectedEvent.linked_album_slug}`}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#005AA9] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#004380]"
                >
                  <Images className="h-4 w-4" />
                  Lihat foto kegiatan
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          </div>
        )}
      </Dialog>

      {/* Multi-Event Date Picker Modal */}
      <Dialog
        open={Boolean(selectedDateEvents)}
        onOpenChange={(open) => !open && setSelectedDateEvents(null)}
        title={
          selectedDateEvents
            ? `Agenda Tanggal ${formatDateID(selectedDateEvents.date)}`
            : ""
        }
      >
        <div className="space-y-3">
          {selectedDateEvents?.items.map((evt) => (
            <button
              key={evt.id}
              type="button"
              onClick={() => {
                setSelectedDateEvents(null);
                setSelectedEvent(evt);
              }}
              className="flex w-full items-center justify-between gap-3 rounded-2xl border border-slate-200 p-4 text-left transition hover:border-[#005AA9] hover:bg-slate-50"
            >
              <div>
                <span
                  className="inline-block rounded-full px-2 py-0.5 text-[10px] font-bold text-white"
                  style={{ backgroundColor: evt.category?.color || "#005AA9" }}
                >
                  {evt.category?.name || "Kegiatan"}
                </span>
                <p className="mt-1 font-bold text-slate-900">{evt.title}</p>
                <p className="mt-0.5 text-xs text-slate-600">
                  {formatTimeRangeID(evt.start_at, evt.end_at, evt.is_all_day)}
                  {evt.location ? ` • ${evt.location}` : ""}
                </p>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
            </button>
          ))}
        </div>
      </Dialog>
    </section>
  );
}
