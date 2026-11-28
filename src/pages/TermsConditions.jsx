import LegalLayout from "../components/legal/LegalLayout";

const SECTIONS = [
  { id: "acceptance", label: "Acceptance of Terms" },
  { id: "use", label: "Use of Service" },
  { id: "booking", label: "Booking Policy" },
  { id: "payment", label: "Payment Terms" },
  { id: "cancellation", label: "Cancellation & Refunds" },
  { id: "liability", label: "Limitation of Liability" },
  { id: "changes", label: "Changes to Terms" },
];

export default function TermsConditions() {
  return (
    <LegalLayout 
      title="Terms & Conditions" 
      lastUpdated="May 1, 2024"
      sections={SECTIONS}
    >
      <h2 id="acceptance">Acceptance of Terms</h2>
      <p>
        By accessing, downloading, or using the GoYatri platform (website and mobile applications), 
        you agree to be bound by these Terms & Conditions. If you disagree with any part of the terms, 
        you may not access the service.
      </p>

      <h2 id="use">Use of Service</h2>
      <p>
        GoYatri provides a technology platform that connects users with independent third-party travel 
        operators (bus, train, and flight providers). We do not own, operate, or control any of the 
        transportation services provided through our platform.
      </p>
      <ul>
        <li>You must be at least 18 years old to create an account and make bookings.</li>
        <li>You agree to provide accurate, current, and complete information during the registration and booking process.</li>
        <li>You are responsible for safeguarding the password that you use to access the service and for any activities or actions under your password.</li>
        <li>You may not use the service for any illegal or unauthorized purpose.</li>
      </ul>

      <h2 id="booking">Booking Policy</h2>
      <p>
        A booking is considered confirmed only when you receive an electronic confirmation (e-ticket) 
        via email, SMS, or within the GoYatri application.
      </p>
      <p>
        GoYatri acts solely as a booking intermediary. The actual contract for transport is between you and the 
        respective travel operator. Any issues regarding the quality of the bus/train/flight, departure delays, 
        or staff behavior must be addressed directly with the travel operator.
      </p>

      <h2 id="payment">Payment Terms</h2>
      <p>
        All prices displayed on the platform are in Indian Rupees (INR) unless stated otherwise. 
        Prices are subject to change without prior notice, but such changes will not affect bookings 
        that have already been confirmed.
      </p>
      <ul>
        <li>You agree to pay all charges incurred by you or any users of your account.</li>
        <li>We reserve the right to refuse or cancel your order if fraud or an unauthorized or illegal transaction is suspected.</li>
        <li>GoYatri may charge a non-refundable "Convenience Fee" for processing the transaction.</li>
      </ul>

      <h2 id="cancellation">Cancellation & Refunds</h2>
      <p>
        Cancellations can be made through the 'My Bookings' section of the GoYatri application. 
        Refund policies are strictly dictated by the respective travel operator.
      </p>
      <ul>
        <li><strong>Cancellation Charges:</strong> The cancellation fee depends on the time of cancellation relative to the departure time.</li>
        <li><strong>Processing Time:</strong> Approved refunds will be credited back to the original source of payment within 3 to 7 business days.</li>
        <li><strong>Convenience Fees:</strong> Any convenience fee, platform fee, or payment gateway charge applied at the time of booking is strictly non-refundable.</li>
      </ul>

      <h2 id="liability">Limitation of Liability</h2>
      <p>
        In no event shall GoYatri, nor its directors, employees, partners, representatives, suppliers, or affiliates, 
        be liable for any indirect, incidental, special, consequential or punitive damages, including without 
        limitation, loss of profits, data, use, goodwill, or other intangible losses, resulting from:
      </p>
      <ul>
        <li>Your access to or use of or inability to access or use the Service;</li>
        <li>Any conduct or content of any third party on the Service;</li>
        <li>Any content obtained from the Service; and</li>
        <li>Unauthorized access, use or alteration of your transmissions or content.</li>
      </ul>

      <h2 id="changes">Changes to Terms</h2>
      <p>
        We reserve the right, at our sole discretion, to modify or replace these Terms at any time. 
        If a revision is material, we will try to provide at least 30 days' notice prior to any new 
        terms taking effect. What constitutes a material change will be determined at our sole discretion.
      </p>
      <p>
        By continuing to access or use our Service after those revisions become effective, you agree 
        to be bound by the revised terms.
      </p>
    </LegalLayout>
  );
}
