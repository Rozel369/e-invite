import type { Metadata } from "next";
import { BRAND } from "@/lib/brand";
import { LegalPageLayout } from "@/components/legal/LegalPageLayout";

export const metadata: Metadata = {
  title: "លក្ខខណ្ឌសេវាកម្ម / Terms of Service",
  description: `Terms of service for ${BRAND.name} (${BRAND.khmerName}) digital wedding invitations.`,
};

// TODO(owner): Review and finalize business entity name, governing law, revision count limit,
// hosting renewal fee, and VIP domain ownership/transfer terms before launch.
export default function TermsPage() {
  return (
    <LegalPageLayout
      titleKh="លក្ខខណ្ឌសេវាកម្ម"
      titleEn="Terms of Service"
      updatedAt="2026-12-19"
    >
      <section className="space-y-2">
        <h2 className="font-serif text-xl font-semibold text-charcoal">
          1. វិសាលភាពសេវាកម្ម / Scope of Service
        </h2>
        <p className="font-khmer">
          សេវាកម្ម {BRAND.name} ({BRAND.khmerName}) ផ្តល់ជូនការរចនា និងបង្ហោះធៀបការឌីជីថលពីរភាសា (ខ្មែរ និងអង់គ្លេស)
          ស្របតាមកញ្ចប់សេវាកម្មដែលអតិថិជនបានជ្រើសរើស។
        </p>
        <p>
          {BRAND.name} provides bilingual Khmer and English digital wedding invitation design
          and hosting according to the selected package (Basic, Premium, or VIP Custom).
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-serif text-xl font-semibold text-charcoal">
          2. ការទូទាត់ប្រាក់ / Payment Milestones
        </h2>
        <p className="font-khmer">
          ប្រាក់កក់ ៥០% ត្រូវបង់ដើម្បីចាប់ផ្តើមរចនា ហើយ ៥០% ដែលនៅសល់ត្រូវបង់បន្ទាប់ពីអតិថិជនពិនិត្យ
          និងអនុម័តគំរូធៀបការរួចរាល់។
        </p>
        <p>
          A 50% deposit is required to start design work. The remaining 50% balance is due
          upon your final review and approval before publishing your live invitation link.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-serif text-xl font-semibold text-charcoal">
          3. ការកែសម្រួល / Revisions
        </h2>
        <p className="font-khmer">
          ការកែសម្រួលព័ត៌មានអត្ថបទ កាលវិភាគ ឬរូបភាព ត្រូវបានរួមបញ្ចូលស្របតាមកញ្ចប់ដែលបានជ្រើសរើស។
          សូមទាក់ទងមកយើងខ្ញុំតាម Telegram ដើម្បីបញ្ជាក់ចំនួនជុំកែសម្រួលលម្អិត។
        </p>
        <p>
          Text, schedule, and photo revisions are included according to your package tier.
          Exact revision round limits are confirmed with you via Telegram prior to starting work.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-serif text-xl font-semibold text-charcoal">
          4. រយៈពេលដំណើរការ &amp; ដែនផ្ទាល់ខ្លួន / Hosting &amp; Custom Domains
        </h2>
        <p className="font-khmer">
          ធៀបការដំណើរការរយៈពេល ៦ ខែ (Basic) ឬ ១២ ខែ (Premium និង VIP Custom) ក្រោយថ្ងៃរៀបការ។
          សម្រាប់កញ្ចប់ VIP Custom ការចុះឈ្មោះដែន (.com) ឆ្នាំទី ១ ត្រូវបានរួមបញ្ចូល។
        </p>
        <p>
          Invitations stay live for 6 months (Basic) or 12 months (Premium and VIP Custom)
          after your wedding date. Year-1 custom domain registration is included with VIP
          Custom; renewal and transfer arrangements are confirmed via Telegram before purchase.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-serif text-xl font-semibold text-charcoal">
          5. មាតិកាអតិថិជន / Client Content
        </h2>
        <p className="font-khmer">
          អតិថិជនជាអ្នកទទួលខុសត្រូវលើភាពត្រឹមត្រូវនៃឈ្មោះ កាលបរិច្ឆេទ ទីតាំង រូបថត
          និងរូប KHQR ដែលបានផ្ញើមកកាន់យើងខ្ញុំ។
        </p>
        <p>
          You confirm that you have permission to use all photos, music tracks, wording, and
          KHQR images you submit, and that all event details are accurate.
        </p>
      </section>
    </LegalPageLayout>
  );
}
