"use client";

import * as React from "react";
import Image from "next/image";
import {
  ChevronDown,
  ChevronRight,
  Search,
  Building2,
  Users,
  Network,
  LayoutGrid,
  ZoomIn,
  ZoomOut,
  RotateCcw,
} from "lucide-react";
import { Input, Select } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn, getInitials } from "@/lib/utils";
import type { Employee, EmployeeNode } from "@/types/database";

function buildTree(items: Employee[]): EmployeeNode[] {
  const map = new Map<string, EmployeeNode>();
  for (const emp of items) {
    map.set(emp.id, { ...emp, level: 0, children: [] });
  }
  const roots: EmployeeNode[] = [];
  for (const node of map.values()) {
    if (node.parent_id && map.has(node.parent_id)) {
      map.get(node.parent_id)!.children.push(node);
    } else {
      roots.push(node);
    }
  }
  const sortAndLevel = (nodes: EmployeeNode[], level: number) => {
    nodes.sort((a, b) => a.sort_order - b.sort_order || a.full_name.localeCompare(b.full_name));
    for (const n of nodes) {
      n.level = level;
      sortAndLevel(n.children, level + 1);
    }
  };
  sortAndLevel(roots, 0);
  return roots;
}

function EmployeeAvatar({ employee }: { employee: Employee }) {
  if (employee.photo_path) {
    return (
      <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-2xs">
        <Image
          src={employee.photo_path}
          alt={employee.full_name}
          fill
          sizes="48px"
          className="object-cover"
        />
      </div>
    );
  }
  return (
    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#005AA9]/10 text-sm font-extrabold text-[#005AA9] ring-1 ring-[#005AA9]/20">
      {getInitials(employee.full_name)}
    </div>
  );
}

function getLevelAccent(level: number) {
  if (level === 0) {
    return {
      bar: "bg-[#005AA9]",
      pill: "bg-[#005AA9] text-white",
    };
  }
  if (level === 1) {
    return {
      bar: "bg-[#F58220]",
      pill: "bg-[#F58220]/15 text-[#a64b00]",
    };
  }
  if (level === 2) {
    return {
      bar: "bg-[#6DBE45]",
      pill: "bg-[#6DBE45]/15 text-[#25630a]",
    };
  }
  return {
    bar: "bg-slate-400",
    pill: "bg-slate-100 text-slate-600",
  };
}

function EmployeeCard({
  node,
  highlighted,
  dimmed,
  fluid = false,
}: {
  node: EmployeeNode;
  highlighted: boolean;
  dimmed: boolean;
  fluid?: boolean;
}) {
  const accent = getLevelAccent(node.level);

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border bg-white p-4 text-left shadow-[0_2px_10px_rgba(15,23,42,0.04)] transition-all duration-200",
        fluid ? "w-full" : "w-68",
        highlighted
          ? "border-[#F58220] ring-2 ring-[#F58220]/40 shadow-md"
          : "border-slate-200/90 hover:-translate-y-0.5 hover:border-[#005AA9]/40 hover:shadow-md",
        dimmed && "opacity-40"
      )}
    >
      <div className={cn("absolute inset-x-0 top-0 h-1", accent.bar)} />
      <div className="flex items-start gap-3.5 pt-1">
        <EmployeeAvatar employee={node} />
        <div className="min-w-0 flex-1">
          <span
            className={cn(
              "inline-block max-w-full truncate rounded-full px-2.5 py-0.5 text-[10px] font-bold",
              accent.pill
            )}
          >
            {node.unit}
          </span>
          <h3 className="mt-1.5 text-sm font-extrabold leading-snug text-slate-900">
            {node.full_name}
          </h3>
          <p className="mt-0.5 text-xs font-medium leading-relaxed text-slate-600">
            {node.position}
          </p>
          {node.show_nip && node.nip && (
            <p className="mt-1.5 font-mono text-[11px] text-slate-400">
              NIP. {node.nip}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function DesktopOrgBranch({
  node,
  matchesFn,
  hasFilter,
}: {
  node: EmployeeNode;
  matchesFn: (e: EmployeeNode) => boolean;
  hasFilter: boolean;
}) {
  const isMatch = matchesFn(node);

  return (
    <div className="flex flex-col items-center">
      <EmployeeCard
        node={node}
        highlighted={hasFilter && isMatch}
        dimmed={hasFilter && !isMatch}
      />

      {node.children.length > 0 && (
        <>
          <div className="h-7 w-0.5 bg-slate-300" />
          <div className="relative flex items-start justify-center gap-6 pt-7">
            {node.children.length > 1 && (
              <div
                className="absolute top-0 h-0.5 bg-slate-300"
                style={{
                  left: "calc(50% / " + node.children.length + ")",
                  right: "calc(50% / " + node.children.length + ")",
                }}
              />
            )}
            {node.children.map((child) => (
              <div key={child.id} className="relative flex flex-col items-center">
                <div className="absolute -top-7 h-7 w-0.5 bg-slate-300" />
                <DesktopOrgBranch
                  node={child}
                  matchesFn={matchesFn}
                  hasFilter={hasFilter}
                />
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function MobileOrgAccordion({
  node,
  matchesFn,
  hasFilter,
}: {
  node: EmployeeNode;
  matchesFn: (e: EmployeeNode) => boolean;
  hasFilter: boolean;
}) {
  const [open, setOpen] = React.useState(true);
  const isMatch = matchesFn(node);
  const hasChildren = node.children.length > 0;
  const accent = getLevelAccent(node.level);

  return (
    <div className="space-y-2">
      <div
        className={cn(
          "relative flex items-center justify-between gap-3 overflow-hidden rounded-2xl border bg-white p-4 shadow-2xs",
          hasFilter && isMatch
            ? "border-[#F58220] ring-2 ring-[#F58220]/30"
            : "border-slate-200",
          hasFilter && !isMatch && "opacity-45"
        )}
      >
        <div className={cn("absolute bottom-0 left-0 top-0 w-1", accent.bar)} />
        <div className="flex min-w-0 items-center gap-3 pl-1">
          <EmployeeAvatar employee={node} />
          <div className="min-w-0">
            <p className="text-[11px] font-bold text-[#005AA9]">{node.unit}</p>
            <p className="truncate text-sm font-extrabold text-slate-900">
              {node.full_name}
            </p>
            <p className="text-xs font-medium text-slate-600">{node.position}</p>
            {node.show_nip && node.nip && (
              <p className="mt-0.5 font-mono text-[11px] text-slate-400">
                NIP. {node.nip}
              </p>
            )}
          </div>
        </div>

        {hasChildren && (
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-label={open ? "Tutup anggota tim" : "Buka anggota tim"}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600 transition hover:bg-slate-200"
          >
            {open ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </button>
        )}
      </div>

      {hasChildren && open && (
        <div className="ml-4 space-y-2 border-l-2 border-slate-200 pl-3">
          {node.children.map((child) => (
            <MobileOrgAccordion
              key={child.id}
              node={child}
              matchesFn={matchesFn}
              hasFilter={hasFilter}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function OrgChartView({ employees }: { employees: Employee[] }) {
  const [query, setQuery] = React.useState("");
  const [selectedUnit, setSelectedUnit] = React.useState("all");
  const [viewMode, setViewMode] = React.useState<"tree" | "grid">("tree");
  const [zoom, setZoom] = React.useState(1);

  const units = React.useMemo(() => {
    const set = new Set<string>();
    for (const emp of employees) set.add(emp.unit);
    return Array.from(set);
  }, [employees]);

  const roots = React.useMemo(() => buildTree(employees), [employees]);

  const flatWithLevels = React.useMemo(() => {
    const out: EmployeeNode[] = [];
    const walk = (nodes: EmployeeNode[]) => {
      for (const n of nodes) {
        out.push(n);
        walk(n.children);
      }
    };
    walk(roots);
    return out;
  }, [roots]);

  const normalizedQuery = query.trim().toLowerCase();
  const hasFilter = normalizedQuery.length > 0 || selectedUnit !== "all";

  const matchesFn = React.useCallback(
    (emp: EmployeeNode) => {
      const unitOk = selectedUnit === "all" || emp.unit === selectedUnit;
      const queryOk =
        !normalizedQuery ||
        emp.full_name.toLowerCase().includes(normalizedQuery) ||
        emp.position.toLowerCase().includes(normalizedQuery) ||
        emp.unit.toLowerCase().includes(normalizedQuery);
      return unitOk && queryOk;
    },
    [normalizedQuery, selectedUnit]
  );

  const filteredFlat = React.useMemo(
    () => (hasFilter ? flatWithLevels.filter(matchesFn) : flatWithLevels),
    [flatWithLevels, hasFilter, matchesFn]
  );

  return (
    <div className="space-y-6">
      {/* Toolbar Pencarian, Filter & Mode Tampilan */}
      <div className="flex flex-col gap-3 rounded-3xl border border-slate-200/90 bg-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between lg:p-5">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              type="search"
              placeholder="Cari nama pegawai, jabatan, atau unit..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-10"
              aria-label="Cari pegawai"
            />
          </div>

          <div className="flex items-center gap-2">
            <Building2 className="hidden h-4 w-4 shrink-0 text-[#005AA9] sm:block" />
            <Select
              aria-label="Filter bagian"
              value={selectedUnit}
              onChange={(e) => setSelectedUnit(e.target.value)}
              className="w-full sm:w-64"
            >
              <option value="all">Semua Bagian ({employees.length})</option>
              {units.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </Select>
          </div>
        </div>

        {/* View Mode + Zoom Controls (Desktop) */}
        <div className="hidden items-center gap-2 border-t border-slate-100 pt-3 md:flex lg:border-t-0 lg:pt-0">
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
            <button
              type="button"
              onClick={() => setViewMode("tree")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition",
                viewMode === "tree"
                  ? "bg-white text-[#005AA9] shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              )}
            >
              <Network className="h-3.5 w-3.5" />
              Bagan
            </button>
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition",
                viewMode === "grid"
                  ? "bg-white text-[#005AA9] shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              )}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              Direktori
            </button>
          </div>

          {viewMode === "tree" && (
            <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.7, +(z - 0.1).toFixed(2)))}
                aria-label="Perkecil bagan"
                className="rounded-lg p-1.5 text-slate-600 hover:bg-white hover:text-slate-900"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-[42px] text-center text-[11px] font-bold tabular-nums text-slate-700">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(1.2, +(z + 0.1).toFixed(2)))}
                aria-label="Perbesar bagan"
                className="rounded-lg p-1.5 text-slate-600 hover:bg-white hover:text-slate-900"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
              {zoom !== 1 && (
                <button
                  type="button"
                  onClick={() => setZoom(1)}
                  aria-label="Reset zoom"
                  className="rounded-lg p-1.5 text-slate-600 hover:bg-white hover:text-slate-900"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Legend Jenjang Jabatan */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-1 text-xs">
        <div className="flex flex-wrap items-center gap-4 text-slate-600">
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <span className="h-2.5 w-2.5 rounded-full bg-[#005AA9]" />
            Kepala Biro
          </span>
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <span className="h-2.5 w-2.5 rounded-full bg-[#F58220]" />
            Kepala Bagian
          </span>
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <span className="h-2.5 w-2.5 rounded-full bg-[#6DBE45]" />
            Ketua Tim / Subbagian
          </span>
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <span className="h-2.5 w-2.5 rounded-full bg-slate-400" />
            Staf &amp; Fungsional
          </span>
        </div>

        {hasFilter && (
          <div className="flex items-center gap-3 rounded-full border border-amber-200 bg-amber-50 px-3.5 py-1 font-bold text-amber-900">
            <span>Menemukan {filteredFlat.length} pegawai</span>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setSelectedUnit("all");
              }}
              className="underline hover:text-amber-950"
            >
              Reset
            </button>
          </div>
        )}
      </div>

      {roots.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-14 text-center">
          <Users className="mx-auto h-10 w-10 text-slate-400" />
          <p className="mt-3 text-sm font-bold text-slate-700">
            Belum ada data pegawai aktif untuk ditampilkan.
          </p>
        </div>
      ) : (
        <>
          {/* Desktop Tree or Directory Grid */}
          <div className="hidden md:block">
            {viewMode === "tree" ? (
              <div className="bg-grid-slate overflow-x-auto rounded-3xl border border-slate-200/90 bg-slate-50/70 p-8 shadow-inner">
                <div
                  className="inline-flex min-w-full origin-top flex-col items-center gap-10 transition-transform duration-150"
                  style={{ transform: `scale(${zoom})` }}
                >
                  {roots.map((root) => (
                    <DesktopOrgBranch
                      key={root.id}
                      node={root}
                      matchesFn={matchesFn}
                      hasFilter={hasFilter}
                    />
                  ))}
                </div>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filteredFlat.map((emp) => (
                  <EmployeeCard
                    key={emp.id}
                    node={emp}
                    highlighted={hasFilter}
                    dimmed={false}
                    fluid
                  />
                ))}
              </div>
            )}
          </div>

          {/* Mobile Collapsible List (F-12) */}
          <div className="space-y-4 md:hidden">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Badge variant="outline">Tampilan Bertingkat</Badge>
              <span>Ketuk panah untuk buka-tutup tim.</span>
            </div>
            {roots.map((root) => (
              <MobileOrgAccordion
                key={root.id}
                node={root}
                matchesFn={matchesFn}
                hasFilter={hasFilter}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
