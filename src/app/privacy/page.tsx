import type { Metadata } from "next";
import { BRAND } from "@/lib/brand";
import { LegalPageLayout } from "@/components/legal/LegalPageLayout";

export const metadata: Metadata = {
  title: "គោលការណ៍ឯកជនភាព / Privacy Policy",
  description: `How ${BRAND.name} (${BRAND.khmerName}) handles couple orders and guest RSVP data.`,
};

// TODO(owner): Confirm data retention timeline (e.g., auto-deletion period after hosting expires)
// and dedicated privacy contact email/Telegram handle.
export default function PrivacyPage() {
  return (
    <LegalPageLayout
      titleKh="គោលការណ៍ឯកជនភាព"
      titleEn="Privacy Policy"
      updatedAt="2026-12-19"
    >
      <section className="space-y-2">
        <h2 className="font-serif text-xl font-semibold text-charcoal">
          1. ព័ត៌មានដែលយើងប្រមូល / Information We Collect
        </h2>
        <p className="font-khmer">
          យើងប្រមូលតែព័ត៌មានដែលអ្នកផ្តល់ឱ្យនៅពេលបញ្ជាទិញ (ឈ្មោះកូនកំលោះ និងកូនក្រមុំ ថ្ងៃរៀបការ លេខទូរស័ព្ទ
          ទីតាំង និងកំណត់សម្គាល់) និងព័ត៌មាន RSVP របស់ភ្ញៀវ (ឈ្មោះ ស្ថានភាពចូលរួម ចំនួនភ្ញៀវ និងពាក្យជូនពរ)។
        </p>
        <p>
          We collect only the details you submit when placing an order (couple names, wedding
          date, phone number, venue, and notes) and guest RSVP entries submitted on a live
          invitation (guest name, attendance status, party size, and wishes).
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-serif text-xl font-semibold text-charcoal">
          2. របៀបប្រើប្រាស់ &amp; ឯកជនភាព / How Data Is Used &amp; Protected
        </h2>
        <p className="font-khmer">
          ទិន្នន័យការបញ្ជាទិញ និងបញ្ជី RSVP របស់ភ្ញៀវត្រូវបានរក្សាទុកជាឯកជន មិនត្រូវបានបង្ហាញជាសាធារណៈ
          ឬលក់ទៅឱ្យភាគីទីបីឡើយ។
        </p>
        <p>
          Order records and guest RSVP lists are kept private to authorized studio staff and
          the wedding couple. We do not sell, rent, or publicly expose guest lists.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-serif text-xl font-semibold text-charcoal">
          3. តំណភ្ជាប់ធៀបការ / Invitation Link Visibility
        </h2>
        <p className="font-khmer">
          ទំព័រធៀបការផ្ទាល់ខ្លួនរបស់អ្នកត្រូវបានកំណត់មិនឱ្យបង្ហាញនៅលើម៉ាស៊ីនស្វែងរក (noindex)
          ដូច្នេះមានតែអ្នកដែលទទួលបានតំណភ្ជាប់ប៉ុណ្ណោះទើបអាចចូលមើលបាន។
        </p>
        <p>
          Live wedding invitation pages include a `noindex` directive so search engines do not
          index your event details. Only people with your link can view the invitation.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-serif text-xl font-semibold text-charcoal">
          4. សិទ្ធិលុបទិន្នន័យ / Data Deletion Requests
        </h2>
        <p className="font-khmer">
          អ្នកអាចស្នើសុំទាញយក ឬលុបទិន្នន័យធៀបការ និងបញ្ជី RSVP របស់អ្នកបានគ្រប់ពេលដោយទាក់ទងមកយើងខ្ញុំតាម Telegram។
        </p>
        <p>
          You may request export or deletion of your invitation details, uploaded photos, and
          RSVP list at any time by messaging us on Telegram.
        </p>
      </section>
    </LegalPageLayout>
  );
}
