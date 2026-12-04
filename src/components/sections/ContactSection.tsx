import Image from "next/image";
import { Mail, MessageCircle, Headphones } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatWhatsAppLink, getInitials } from "@/lib/utils";
import type { ContactPerson } from "@/types/database";

export function ContactSection({ contacts }: { contacts: ContactPerson[] }) {
  return (
    <section
      id="kontak"
      className="scroll-mt-20 border-t border-slate-200/80 bg-slate-50 py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <Badge variant="warning" className="mb-3">
              <Headphones className="h-3.5 w-3.5" />
              Layanan Informasi
            </Badge>
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Narahubung Resmi Biro SDM
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
              Hubungi petugas kami sesuai bidang layanan untuk konsultasi kepegawaian, mutasi, formasi CASN, dan administrasi SDM.
            </p>
          </div>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {contacts.map((person) => (
            <div
              key={person.id}
              className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-6 shadow-[0_2px_10px_rgba(15,23,42,0.03)] transition-all hover:-translate-y-0.5 hover:border-[#005AA9]/30 hover:shadow-md"
            >
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#005AA9] via-[#6DBE45] to-[#F58220] opacity-75" />

              <div className="flex items-start gap-4 pt-1">
                {person.photo_path ? (
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
                    <Image
                      src={person.photo_path}
                      alt={person.full_name}
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#005AA9]/10 text-base font-extrabold text-[#005AA9] ring-1 ring-[#005AA9]/15">
                    {getInitials(person.full_name)}
                  </div>
                )}

                <div className="min-w-0">
                  <h3 className="text-base font-extrabold text-slate-900">
                    {person.full_name}
                  </h3>
                  <p className="mt-1 text-sm font-medium leading-snug text-slate-600">
                    {person.position}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-2.5 border-t border-slate-100 pt-4">
                <a
                  href={formatWhatsAppLink(
                    person.phone_whatsapp,
                    `Halo ${person.full_name}, saya ingin berkonsultasi mengenai ${person.position}.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#6DBE45] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#5aa835]"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp
                </a>
                {person.email && (
                  <a
                    href={`mailto:${person.email}`}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:border-[#005AA9]/40 hover:bg-white hover:text-[#005AA9]"
                  >
                    <Mail className="h-4 w-4 text-[#005AA9]" />
                    Email
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
