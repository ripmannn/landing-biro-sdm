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
import { CalendarDays, Clock, MapPin, Images, ArrowRight } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { formatDateID, formatTimeRangeID } from "@/lib/utils";
import type { CalendarEvent, EventCategory } from "@/types/database";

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

  const calendarEvents = React.useMemo(
    () =>
      events.map((evt) => ({
        id: evt.id,
        title: evt.title,
        start: evt.start_at,
        end: evt.end_at ?? undefined,
        allDay: evt.is_all_day,
        backgroundColor: evt.category?.color || "#005AA9",
        borderColor: evt.category?.color || "#005AA9",
        extendedProps: { raw: evt },
      })),
    [events]
  );

  // 3-5 upcoming events (F-04)
  const upcomingEvents = React.useMemo(() => {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const upcoming = events.filter((e) => new Date(e.start_at).getTime() >= startOfToday);
    return (upcoming.length > 0 ? upcoming : events).slice(0, 5);
  }, [events]);

  return (
    <section id="jadwal" className="scroll-mt-20 py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <Badge className="mb-2">Agenda Resmi</Badge>
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Jadwal Kegiatan Biro SDM
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 sm:text-base">
              Klik tanggal atau kegiatan pada kalender untuk melihat rincian lokasi, waktu, dan tautan dokumentasi.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <span
                key={cat.id}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700"
              >
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: cat.color }}
                />
                {cat.name}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* Kalender Desktop */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 lg:col-span-8">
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
                eventClick={(info) => {
                  const raw = info.event.extendedProps.raw as CalendarEvent;
                  setSelectedEvent(raw);
                }}
                dateClick={(info) => {
                  const clickedDay = info.dateStr.slice(0, 10);
                  const matches = events.filter(
                    (e) => e.start_at.slice(0, 10) === clickedDay
                  );
                  if (matches.length === 1) {
                    setSelectedEvent(matches[0]);
                  } else if (matches.length > 1) {
                    setSelectedDateEvents({ date: clickedDay, items: matches });
                  }
                }}
              />
            </div>

            {/* Mobile List View (F-03: di mobile tampil sebagai daftar agenda) */}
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
                events={calendarEvents}
                eventClick={(info) => {
                  const raw = info.event.extendedProps.raw as CalendarEvent;
                  setSelectedEvent(raw);
                }}
              />
            </div>
          </div>

          {/* Kegiatan Mendatang (F-04) */}
          <div className="lg:col-span-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-slate-900">Kegiatan Mendatang</h3>
                <CalendarDays className="h-5 w-5 text-[#005AA9]" />
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Agenda terdekat Biro Sumber Daya Manusia BPS
              </p>

              <div className="mt-5 space-y-3">
                {upcomingEvents.length === 0 ? (
                  <p className="rounded-xl bg-slate-50 p-4 text-center text-sm text-slate-500">
                    Belum ada kegiatan mendatang.
                  </p>
                ) : (
                  upcomingEvents.map((evt) => (
                    <button
                      key={evt.id}
                      type="button"
                      onClick={() => setSelectedEvent(evt)}
                      className="w-full rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 text-left transition hover:border-[#005AA9]/40 hover:bg-blue-50/40"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-bold text-white"
                          style={{
                            backgroundColor: evt.category?.color || "#005AA9",
                          }}
                        >
                          {evt.category?.name || "Kegiatan"}
                        </span>
                        <span className="text-xs font-semibold text-slate-500">
                          {formatDateID(evt.start_at)}
                        </span>
                      </div>
                      <p className="mt-2 line-clamp-2 text-sm font-bold text-slate-900">
                        {evt.title}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-slate-400" />
                          {formatTimeRangeID(evt.start_at, evt.end_at, evt.is_all_day)}
                        </span>
                        {evt.location && (
                          <span className="inline-flex items-center gap-1 truncate">
                            <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                            <span className="truncate">{evt.location}</span>
                          </span>
                        )}
                      </div>
                    </button>
                  ))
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
          <div className="space-y-4">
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

            <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
              <div className="flex items-center gap-2.5">
                <CalendarDays className="h-4 w-4 shrink-0 text-[#005AA9]" />
                <span className="font-semibold">{formatDateID(selectedEvent.start_at)}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-[#6DBE45]" />
                <span>
                  {formatTimeRangeID(
                    selectedEvent.start_at,
                    selectedEvent.end_at,
                    selectedEvent.is_all_day
                  )}
                </span>
              </div>
              {selectedEvent.location && (
                <div className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#F58220]" />
                  <span>{selectedEvent.location}</span>
                </div>
              )}
            </div>

            {selectedEvent.description && (
              <div className="text-sm leading-relaxed text-slate-700">
                {selectedEvent.description}
              </div>
            )}

            {selectedEvent.linked_album_slug && (
              <div className="pt-2">
                <Link
                  href={`/album/${selectedEvent.linked_album_slug}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#005AA9] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#004380]"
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

      {/* Modal Pilihan Jika Ada Banyak Kegiatan di Tanggal Sama */}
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
              className="w-full rounded-xl border border-slate-200 p-3 text-left transition hover:border-[#005AA9] hover:bg-slate-50"
            >
              <p className="font-bold text-slate-900">{evt.title}</p>
              <p className="mt-1 text-xs text-slate-600">
                {formatTimeRangeID(evt.start_at, evt.end_at, evt.is_all_day)}
                {evt.location ? ` • ${evt.location}` : ""}
              </p>
            </button>
          ))}
        </div>
      </Dialog>
    </section>
  );
}
