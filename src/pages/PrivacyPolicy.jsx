import LegalLayout from "../components/legal/LegalLayout";

const SECTIONS = [
  { id: "intro", label: "Introduction" },
  { id: "collection", label: "Information We Collect" },
  { id: "usage", label: "How We Use Your Data" },
  { id: "sharing", label: "Data Sharing & Disclosure" },
  { id: "security", label: "Data Security" },
  { id: "cookies", label: "Cookies & Tracking" },
  { id: "rights", label: "Your Privacy Rights" },
];

export default function PrivacyPolicy() {
  return (
    <LegalLayout 
      title="Privacy Policy" 
      lastUpdated="May 1, 2024"
      sections={SECTIONS}
    >
      <h2 id="intro">Introduction</h2>
      <p>
        At GoYatri, we are committed to protecting your personal information and your right to privacy. 
        If you have any questions or concerns about this privacy notice, or our practices with regards 
        to your personal information, please contact our support team.
      </p>
      <p>
        This privacy policy applies to all information collected through our application, website, and 
        any related services, sales, marketing, or events (collectively referred to as the "Services").
      </p>

      <h2 id="collection">Information We Collect</h2>
      <p>
        We collect personal information that you voluntarily provide to us when you register on the 
        Services, express an interest in obtaining information about us or our products and Services, 
        or otherwise when you contact us.
      </p>
      <ul>
        <li><strong>Personal Details:</strong> Name, age, gender, Date of Birth.</li>
        <li><strong>Contact Information:</strong> Email address, phone numbers.</li>
        <li><strong>Credentials:</strong> Passwords, password hints, and similar security information used for authentication.</li>
        <li><strong>Payment Data:</strong> Data necessary to process your payment if you make purchases, such as your payment instrument number (such as a credit card number), and the security code associated with your payment instrument.</li>
      </ul>

      <h2 id="usage">How We Use Your Data</h2>
      <p>
        We use personal information collected via our Services for a variety of business purposes described below. 
        We process your personal information for these purposes in reliance on our legitimate business interests, 
        in order to enter into or perform a contract with you, with your consent, and/or for compliance with our legal obligations.
      </p>
      <ul>
        <li>To facilitate account creation and logon process.</li>
        <li>To manage user accounts and provide customer support.</li>
        <li>To fulfill and manage your bookings, payments, and cancellations.</li>
        <li>To send administrative information to you, such as booking confirmations and security alerts.</li>
        <li>To deliver targeted advertising to you (with your consent).</li>
      </ul>

      <h2 id="sharing">Data Sharing & Disclosure</h2>
      <p>
        We only share information with your consent, to comply with laws, to provide you with services, 
        to protect your rights, or to fulfill business obligations.
      </p>
      <p>
        Specifically, we may need to process your data or share your personal information in the following situations:
      </p>
      <ul>
        <li><strong>Bus/Train Operators:</strong> We share your name, age, and gender with the travel operators to fulfill your booking request.</li>
        <li><strong>Vendors and Third-Party Service Providers:</strong> We may share your data with third-party vendors, service providers, or contractors who perform services for us (e.g., payment processing via Stripe/Razorpay).</li>
        <li><strong>Legal Obligations:</strong> We may disclose your information where we are legally required to do so in order to comply with applicable law, governmental requests, a judicial proceeding, court order, or legal process.</li>
      </ul>

      <h2 id="security">Data Security</h2>
      <p>
        We have implemented appropriate technical and organizational security measures designed to protect the security 
        of any personal information we process. However, despite our safeguards and efforts to secure your information, 
        no electronic transmission over the Internet or information storage technology can be guaranteed to be 100% secure.
      </p>
      <p>
        All payment transactions are encrypted using 256-bit SSL technology. We do not store your full credit card numbers on our servers.
      </p>

      <h2 id="cookies">Cookies & Tracking</h2>
      <p>
        We may use cookies and similar tracking technologies (like web beacons and pixels) to access or store information. 
        Specific information about how we use such technologies and how you can refuse certain cookies is set out in our Cookie Notice.
      </p>

      <h2 id="rights">Your Privacy Rights</h2>
      <p>
        Depending on your location, you may have the following rights regarding your personal information:
      </p>
      <ul>
        <li>The right to request access and obtain a copy of your personal information.</li>
        <li>The right to request rectification or erasure of your data.</li>
        <li>The right to restrict the processing of your personal information.</li>
        <li>The right to data portability.</li>
      </ul>
      <p>
        To exercise these rights, please contact us via the Support Center or email us at privacy@goyatri.com. 
        We will consider and act upon any request in accordance with applicable data protection laws.
      </p>
    </LegalLayout>
  );
}
