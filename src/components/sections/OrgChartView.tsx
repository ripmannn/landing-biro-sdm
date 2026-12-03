"use client";

import * as React from "react";
import Image from "next/image";
import { ChevronDown, ChevronRight, Search, Building2, Users } from "lucide-react";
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
      <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full border border-slate-200 bg-slate-100">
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
    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#005AA9]/10 text-sm font-extrabold text-[#005AA9] ring-1 ring-[#005AA9]/20">
      {getInitials(employee.full_name)}
    </div>
  );
}

function EmployeeCard({
  node,
  highlighted,
  dimmed,
}: {
  node: EmployeeNode;
  highlighted: boolean;
  dimmed: boolean;
}) {
  const levelBadge =
    node.level === 0
      ? "bg-[#005AA9] text-white"
      : node.level === 1
      ? "bg-[#F58220]/15 text-[#a64b00]"
      : node.level === 2
      ? "bg-[#6DBE45]/15 text-[#2d6a12]"
      : "bg-slate-100 text-slate-600";

  return (
    <div
      className={cn(
        "w-64 rounded-2xl border bg-white p-4 text-left shadow-xs transition-all",
        highlighted
          ? "border-[#F58220] ring-2 ring-[#F58220]/40 shadow-md"
          : "border-slate-200 hover:border-[#005AA9]/40",
        dimmed && "opacity-45"
      )}
    >
      <div className="flex items-start gap-3">
        <EmployeeAvatar employee={node} />
        <div className="min-w-0 flex-1">
          <span
            className={cn(
              "inline-block rounded-full px-2 py-0.5 text-[10px] font-bold",
              levelBadge
            )}
          >
            {node.unit}
          </span>
          <h3 className="mt-1.5 text-sm font-bold leading-snug text-slate-900">
            {node.full_name}
          </h3>
          <p className="mt-0.5 text-xs font-medium text-slate-600">{node.position}</p>
          {node.show_nip && node.nip && (
            <p className="mt-1 font-mono text-[11px] text-slate-400">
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
          <div className="h-6 w-px bg-slate-300" />
          <div className="relative flex items-start justify-center gap-6 pt-6">
            {node.children.length > 1 && (
              <div
                className="absolute top-0 h-px bg-slate-300"
                style={{
                  left: "calc(50% / " + node.children.length + ")",
                  right: "calc(50% / " + node.children.length + ")",
                }}
              />
            )}
            {node.children.map((child) => (
              <div key={child.id} className="relative flex flex-col items-center">
                <div className="absolute -top-6 h-6 w-px bg-slate-300" />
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

  return (
    <div className="space-y-2">
      <div
        className={cn(
          "flex items-center justify-between gap-3 rounded-xl border bg-white p-3.5 shadow-2xs",
          hasFilter && isMatch
            ? "border-[#F58220] ring-2 ring-[#F58220]/30"
            : "border-slate-200",
          hasFilter && !isMatch && "opacity-50"
        )}
      >
        <div className="flex min-w-0 items-center gap-3">
          <EmployeeAvatar employee={node} />
          <div className="min-w-0">
            <p className="text-[11px] font-bold text-[#005AA9]">{node.unit}</p>
            <p className="truncate text-sm font-bold text-slate-900">
              {node.full_name}
            </p>
            <p className="text-xs text-slate-600">{node.position}</p>
            {node.show_nip && node.nip && (
              <p className="font-mono text-[11px] text-slate-400">NIP. {node.nip}</p>
            )}
          </div>
        </div>

        {hasChildren && (
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-label={open ? "Tutup anggota tim" : "Buka anggota tim"}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200"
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

  const units = React.useMemo(() => {
    const set = new Set<string>();
    for (const emp of employees) set.add(emp.unit);
    return Array.from(set);
  }, [employees]);

  const roots = React.useMemo(() => buildTree(employees), [employees]);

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

  const matchCount = React.useMemo(() => {
    if (!hasFilter) return employees.length;
    return employees.filter((e) =>
      matchesFn({ ...e, level: 0, children: [] })
    ).length;
  }, [employees, hasFilter, matchesFn]);

  return (
    <div className="space-y-8">
      {/* Filter & Pencarian (F-13) */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            type="search"
            placeholder="Cari nama pegawai atau jabatan..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
            aria-label="Cari pegawai"
          />
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Building2 className="h-4 w-4 text-[#005AA9]" />
            <span className="hidden sm:inline">Bagian:</span>
          </div>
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

      {hasFilter && (
        <div className="flex items-center justify-between rounded-xl bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-900 border border-amber-200">
          <span>
            Menyorot {matchCount} pegawai sesuai filter pencarian.
          </span>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedUnit("all");
            }}
            className="underline hover:text-amber-950"
          >
            Reset filter
          </button>
        </div>
      )}

      {roots.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Users className="mx-auto h-10 w-10 text-slate-400" />
          <p className="mt-3 text-sm font-semibold text-slate-700">
            Belum ada data pegawai aktif untuk ditampilkan.
          </p>
        </div>
      ) : (
        <>
          {/* Desktop Tree View (F-10, F-12) */}
          <div className="hidden overflow-x-auto rounded-2xl border border-slate-200 bg-slate-50/60 p-8 md:block">
            <div className="inline-flex min-w-full flex-col items-center gap-10">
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

          {/* Mobile Accordion View (F-12) */}
          <div className="space-y-4 md:hidden">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Badge variant="outline">Tampilan Bertingkat</Badge>
              <span>Ketuk panah untuk membuka/menutup anggota tim.</span>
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
