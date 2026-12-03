import Image from "next/image";
import { Mail, MessageCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatWhatsAppLink, getInitials } from "@/lib/utils";
import type { ContactPerson } from "@/types/database";

export function ContactSection({ contacts }: { contacts: ContactPerson[] }) {
  return (
    <section
      id="kontak"
      className="scroll-mt-20 border-t border-slate-200 bg-slate-50 py-14 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <Badge variant="warning" className="mb-2">
            Layanan Informasi
          </Badge>
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Narahubung Biro SDM
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 sm:text-base">
            Hubungi petugas resmi kami sesuai bidang layanan untuk konsultasi kepegawaian, mutasi, formasi, dan administrasi SDM.
          </p>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {contacts.map((person) => (
            <div
              key={person.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
            >
              <div className="flex items-start gap-4">
                {person.photo_path ? (
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full border border-slate-200">
                    <Image
                      src={person.photo_path}
                      alt={person.full_name}
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#005AA9]/10 text-base font-extrabold text-[#005AA9]">
                    {getInitials(person.full_name)}
                  </div>
                )}

                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {person.full_name}
                  </h3>
                  <p className="mt-0.5 text-sm font-medium text-slate-600">
                    {person.position}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-2.5 border-t border-slate-100 pt-4">
                <a
                  href={formatWhatsAppLink(
                    person.phone_whatsapp,
                    `Halo ${person.full_name}, saya ingin berkonsultasi mengenai ${person.position}.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#6DBE45] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#5aa835]"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp
                </a>
                {person.email && (
                  <a
                    href={`mailto:${person.email}`}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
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
