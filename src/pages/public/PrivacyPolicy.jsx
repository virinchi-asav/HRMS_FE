import PageHero from "../../components/PageHero";

export default function PrivacyPolicy() {
  return (
    <div>
      <PageHero title="Privacy Policy" />
      <div className="container py-5" style={{ maxWidth: 800 }}>
        <p className="text-muted">
          MKS Vision is committed to protecting the privacy of visitors to our website
          and candidates who apply through our careers portal. This page describes what
          information we collect and how we use it.
        </p>
        <h5 className="mt-4">Information We Collect</h5>
        <p className="text-muted">
          When you apply for a role or contact us through this site, we collect your
          name, contact details, resume, and any other information you choose to
          provide.
        </p>
        <h5 className="mt-4">How We Use Your Information</h5>
        <p className="text-muted">
          Information submitted is used solely for recruitment and business
          communication purposes and is not sold or shared with third parties outside
          of our recruitment process.
        </p>
        <h5 className="mt-4">Contact Us</h5>
        <p className="text-muted">
          If you have questions about this policy, please reach out via the contact
          form in the footer of this site.
        </p>
      </div>
    </div>
  );
}
