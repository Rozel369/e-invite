import type { Metadata } from "next";
import { BRAND } from "@/lib/brand";
import { LegalPageLayout } from "@/components/legal/LegalPageLayout";

export const metadata: Metadata = {
  title: "គោលការណ៍បង្វិលប្រាក់ / Refund Policy",
  description: `Deposit, cancellation, and refund terms for ${BRAND.name} (${BRAND.khmerName}).`,
};

// TODO(owner): Confirm exact deposit refund cutoff policy (e.g., before draft starts vs after draft delivered)
// and date-change/postponement rescheduling policy.
export default function RefundPage() {
  return (
    <LegalPageLayout
      titleKh="គោលការណ៍បង្វិលប្រាក់"
      titleEn="Refund Policy"
      updatedAt="2026-12-19"
    >
      <section className="space-y-2">
        <h2 className="font-serif text-xl font-semibold text-charcoal">
          1. មុនពេលចាប់ផ្តើមរចនា / Before Design Work Begins
        </h2>
        <p className="font-khmer">
          ប្រសិនបើអ្នកលុបចោលការបញ្ជាទិញមុនពេលក្រុមការងារចាប់ផ្តើមរចនា សូមទាក់ទងមកយើងខ្ញុំភ្លាមៗតាម Telegram
          ដើម្បីពិនិត្យការបង្វិលប្រាក់កក់ជូន។
        </p>
        <p>
          If you cancel before design work has started, please contact us immediately on
          Telegram to arrange a deposit review and refund confirmation.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-serif text-xl font-semibold text-charcoal">
          2. ក្រោយពេលផ្ញើគំរូសាកល្បង / After Design Draft Is Delivered
        </h2>
        <p className="font-khmer">
          ដោយសារធៀបការឌីជីថលជាផលិតផលរចនាតាមតម្រូវការផ្ទាល់ខ្លួន ប្រាក់កក់ ៥០% មិនអាចបង្វិលវិញបានទេ
          ក្រោយពេលគំរូដំបូងត្រូវបានបង្កើត និងផ្ញើជូនពិនិត្យ។ ទោះជាយ៉ាងណា អ្នកអាចស្នើសុំកែសម្រួល
          ស្របតាមកញ្ចប់របស់អ្នក។
        </p>
        <p>
          Because each wedding invitation is custom-designed for your event, the 50% deposit
          is generally non-refundable once the initial draft has been prepared and delivered.
          We will work with you on revisions within your selected package scope.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-serif text-xl font-semibold text-charcoal">
          3. ការលើកថ្ងៃរៀបការ / Postponed Wedding Dates
        </h2>
        <p className="font-khmer">
          ប្រសិនបើអ្នកត្រូវពន្យារពេលថ្ងៃរៀបការ សូមជូនដំណឹងមកយើងខ្ញុំតាម Telegram
          ដើម្បីកែប្រែកាលបរិច្ឆេទ និងកាលវិភាគលើធៀបការរបស់អ្នក។
        </p>
        <p>
          If your wedding date changes, message our team on Telegram so we can update your
          invitation date, countdown timer, and schedule details.
        </p>
      </section>
    </LegalPageLayout>
  );
}
