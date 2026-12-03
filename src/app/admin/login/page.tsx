"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Lock, Mail, ArrowLeft, AlertCircle, CheckCircle2 } from "lucide-react";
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
      setErrorMsg("Email atau kata sandi salah, atau terlalu banyak percobaan.");
      setLoading(false);
      return;
    }

    if (data.user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("is_active")
        .eq("id", data.user.id)
        .single();

      if (!profile?.is_active) {
        await supabase.auth.signOut();
        setErrorMsg("Akun Anda tidak terdaftar sebagai admin aktif.");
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
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-[#F0F7FF] via-slate-50 to-[#F4FAF0] px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#005AA9] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Beranda Publik
        </Link>

        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xl">
          <div className="flex items-center gap-3">
            <Image
              src="/images/bps-logo.svg"
              alt="Logo BPS"
              width={44}
              height={44}
              className="h-11 w-11 rounded-xl"
            />
            <div>
              <h1 className="text-xl font-extrabold text-slate-900">
                Panel Admin Biro SDM
              </h1>
              <p className="text-xs font-medium text-slate-500">
                Badan Pusat Statistik Republik Indonesia
              </p>
            </div>
          </div>

          {!supabaseConfigured && (
            <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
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
            <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs font-medium text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-medium text-emerald-800">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {mode === "login" ? (
            <form
              onSubmit={loginForm.handleSubmit(onLogin)}
              className="mt-6 space-y-4"
            >
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  Email Admin
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    type="email"
                    placeholder="admin.sdm@bps.go.id"
                    className="pl-9"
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
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    type="password"
                    placeholder="••••••••"
                    className="pl-9"
                    {...loginForm.register("password")}
                  />
                </div>
                {loginForm.formState.errors.password && (
                  <p className="mt-1 text-xs text-red-600">
                    {loginForm.formState.errors.password.message}
                  </p>
                )}
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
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
                  className="text-xs font-semibold text-[#005AA9] hover:underline"
                >
                  Lupa kata sandi? Reset via email
                </button>
              </div>
            </form>
          ) : (
            <form
              onSubmit={resetForm.handleSubmit(onResetPassword)}
              className="mt-6 space-y-4"
            >
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  Email Terdaftar
                </label>
                <Input
                  type="email"
                  placeholder="admin.sdm@bps.go.id"
                  {...resetForm.register("email")}
                />
                {resetForm.formState.errors.email && (
                  <p className="mt-1 text-xs text-red-600">
                    {resetForm.formState.errors.email.message}
                  </p>
                )}
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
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
                  className="text-xs font-semibold text-slate-600 hover:underline"
                >
                  Kembali ke halaman login
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
