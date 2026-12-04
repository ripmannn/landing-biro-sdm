"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Lock,
  Mail,
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  CalendarDays,
  Images,
  Users,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { loginSchema, resetPasswordSchema } from "@/lib/validations";
import type { z } from "zod";

type LoginForm = z.infer<typeof loginSchema>;
type ResetForm = z.infer<typeof resetPasswordSchema>;

export default function AdminLoginPage() {
  const router = useRouter();
  const supabaseConfigured = isSupabaseConfigured();
  const [mode, setMode] = React.useState<"login" | "reset">("login");
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [successMsg, setSuccessMsg] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  const loginForm = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const resetForm = useForm<ResetForm>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { email: "" },
  });

  const onLogin = async (values: LoginForm) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    if (!supabaseConfigured) {
      router.push("/admin");
      return;
    }

    setLoading(true);
    const supabase = createClient();
    if (!supabase) {
      setErrorMsg("Koneksi Supabase belum dikonfigurasi.");
      setLoading(false);
      return;
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: values.email,
      password: values.password,
    });

    if (error) {
      if (error.message.toLowerCase().includes("email not confirmed")) {
        setErrorMsg(
          "Email akun belum dikonfirmasi. Buka Authentication → Users di Supabase lalu klik Confirm user / aktifkan Auto Confirm User."
        );
      } else if (error.message.toLowerCase().includes("invalid login credentials")) {
        setErrorMsg("Email atau kata sandi salah.");
      } else {
        setErrorMsg(`Gagal login: ${error.message}`);
      }
      setLoading(false);
      return;
    }

    if (data.user) {
      const { data: profile, error: profErr } = await supabase
        .from("profiles")
        .select("is_active")
        .eq("id", data.user.id)
        .single();

      if (profErr || !profile) {
        await supabase.auth.signOut();
        setErrorMsg(
          `Akun Auth ditemukan (UID: ${data.user.id}), tetapi belum ada baris di tabel public.profiles. Jalankan query INSERT ke public.profiles di SQL Editor Supabase.`
        );
        setLoading(false);
        return;
      }

      if (!profile.is_active) {
        await supabase.auth.signOut();
        setErrorMsg(
          "Akun Anda terdaftar di profiles tetapi statusnya nonaktif (is_active = false)."
        );
        setLoading(false);
        return;
      }
    }

    router.push("/admin");
    router.refresh();
  };

  const onResetPassword = async (values: ResetForm) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);

    const supabase = createClient();
    if (!supabase) {
      setErrorMsg("Fitur reset password memerlukan koneksi Supabase aktif.");
      setLoading(false);
      return;
    }

    const { error } = await supabase.auth.resetPasswordForEmail(values.email, {
      redirectTo: `${window.location.origin}/admin/login`,
    });

    setLoading(false);
    if (error) {
      setErrorMsg(error.message);
      return;
    }

    setSuccessMsg(
      "Tautan reset kata sandi telah dikirim ke email Anda jika terdaftar."
    );
  };

  return (
    <div className="bg-grid-slate flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-4xl space-y-5">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-2xs transition hover:border-[#005AA9]/40 hover:text-[#005AA9]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali ke Beranda Publik
        </Link>

        <div className="grid overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-[0_24px_60px_rgba(15,23,42,0.1)] lg:grid-cols-12">
          {/* Brand Showcase Panel */}
          <div className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-[#003B70] via-[#005AA9] to-[#0A70C7] p-8 text-white lg:col-span-5 lg:p-10">
            <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#6DBE45]/20 blur-2xl" />
            <div className="pointer-events-none absolute -bottom-16 -left-16 h-56 w-56 rounded-full bg-[#F58220]/20 blur-2xl" />

            <div className="relative space-y-6">
              <div className="inline-flex items-center gap-3 rounded-2xl bg-white/10 p-2.5 pr-4 backdrop-blur-md">
                <div className="rounded-xl bg-white p-1.5">
                  <Image
                    src="/images/logo-bps.png"
                    alt="Logo BPS"
                    width={36}
                    height={36}
                    className="h-9 w-9 object-contain"
                  />
                </div>
                <div>
                  <p className="text-sm font-extrabold">Biro SDM BPS</p>
                  <p className="text-[11px] text-sky-100">Portal Pengelola Konten</p>
                </div>
              </div>

              <div className="space-y-2.5">
                <h2 className="text-2xl font-extrabold leading-tight">
                  Kelola Informasi Resmi Biro SDM
                </h2>
                <p className="text-xs leading-relaxed text-sky-100/90">
                  Perbarui jadwal kegiatan, unggah dokumentasi foto, dan mutakhirkan bagan karyawan secara mandiri dan aman.
                </p>
              </div>
            </div>

            <div className="relative mt-8 space-y-3 border-t border-white/15 pt-6 text-xs">
              <div className="flex items-center gap-2.5 text-sky-50">
                <CalendarDays className="h-4 w-4 text-[#F58220]" />
                <span>Sinkronisasi kalender &amp; agenda publik</span>
              </div>
              <div className="flex items-center gap-2.5 text-sky-50">
                <Images className="h-4 w-4 text-[#6DBE45]" />
                <span>Kompresi &amp; unggah galeri foto massal</span>
              </div>
              <div className="flex items-center gap-2.5 text-sky-50">
                <Users className="h-4 w-4 text-sky-300" />
                <span>Manajemen struktur bagan karyawan</span>
              </div>
              <div className="flex items-center gap-2.5 text-sky-50">
                <ShieldCheck className="h-4 w-4 text-emerald-300" />
                <span>Dilindungi Supabase Auth &amp; RLS</span>
              </div>
            </div>
          </div>

          {/* Form Panel */}
          <div className="p-8 sm:p-10 lg:col-span-7">
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
                {mode === "login" ? "Masuk ke Panel Admin" : "Reset Kata Sandi"}
              </h1>
              <p className="mt-1.5 text-sm text-slate-500">
                {mode === "login"
                  ? "Gunakan akun admin resmi Biro SDM BPS yang telah terdaftar."
                  : "Masukkan email terdaftar untuk menerima tautan pemulihan kata sandi."}
              </p>
            </div>

            {!supabaseConfigured && (
              <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
                <p className="font-bold">Mode Pratinjau (Supabase belum terhubung)</p>
                <p className="mt-1">
                  Isi <code className="font-mono">.env.local</code> dengan kredensial Supabase untuk mengaktifkan autentikasi penuh, atau masuk ke mode pratinjau panel admin.
                </p>
                <Button
                  type="button"
                  variant="accent"
                  size="sm"
                  className="mt-3 w-full"
                  onClick={() => router.push("/admin")}
                >
                  Buka Pratinjau Panel Admin
                </Button>
              </div>
            )}

            {errorMsg && (
              <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs font-medium text-red-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-medium text-emerald-800">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            {mode === "login" ? (
              <form
                onSubmit={loginForm.handleSubmit(onLogin)}
                className="mt-6 space-y-5"
              >
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-700">
                    Email Admin
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <Input
                      type="email"
                      placeholder="admin.sdm@bps.go.id"
                      className="h-11 pl-10"
                      {...loginForm.register("email")}
                    />
                  </div>
                  {loginForm.formState.errors.email && (
                    <p className="mt-1 text-xs text-red-600">
                      {loginForm.formState.errors.email.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-700">
                    Kata Sandi
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <Input
                      type="password"
                      placeholder="••••••••"
                      className="h-11 pl-10"
                      {...loginForm.register("password")}
                    />
                  </div>
                  {loginForm.formState.errors.password && (
                    <p className="mt-1 text-xs text-red-600">
                      {loginForm.formState.errors.password.message}
                    </p>
                  )}
                </div>

                <Button type="submit" size="lg" className="w-full" disabled={loading}>
                  {loading ? "Memverifikasi..." : "Masuk ke Panel Admin"}
                </Button>

                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMsg(null);
                      setSuccessMsg(null);
                      setMode("reset");
                    }}
                    className="text-xs font-bold text-[#005AA9] hover:underline"
                  >
                    Lupa kata sandi? Reset via email
                  </button>
                </div>
              </form>
            ) : (
              <form
                onSubmit={resetForm.handleSubmit(onResetPassword)}
                className="mt-6 space-y-5"
              >
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-700">
                    Email Terdaftar
                  </label>
                  <Input
                    type="email"
                    placeholder="admin.sdm@bps.go.id"
                    className="h-11"
                    {...resetForm.register("email")}
                  />
                  {resetForm.formState.errors.email && (
                    <p className="mt-1 text-xs text-red-600">
                      {resetForm.formState.errors.email.message}
                    </p>
                  )}
                </div>

                <Button type="submit" size="lg" className="w-full" disabled={loading}>
                  {loading ? "Mengirim..." : "Kirim Tautan Reset"}
                </Button>

                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMsg(null);
                      setSuccessMsg(null);
                      setMode("login");
                    }}
                    className="text-xs font-bold text-slate-600 hover:underline"
                  >
                    Kembali ke halaman login
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
