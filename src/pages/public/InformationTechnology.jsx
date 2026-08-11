import ServicePage from "../../components/ServicePage";

const OFFERINGS = [
  { title: "Application Development", description: "Custom web and mobile applications built on modern frameworks.", icon: "bi-code-slash" },
  { title: "Cloud & DevOps", description: "Cloud migration, containerization, and CI/CD pipeline automation.", icon: "bi-cloud" },
  { title: "QA & Testing", description: "Manual and automated testing to ensure quality at every release.", icon: "bi-bug" },
  { title: "Managed IT Services", description: "24/7 infrastructure monitoring and support.", icon: "bi-headset" },
  { title: "Data & Analytics", description: "Business intelligence and data engineering solutions.", icon: "bi-bar-chart-line" },
  { title: "E-commerce", description: "End-to-end e-commerce platform development and integration.", icon: "bi-cart" },
];

export default function InformationTechnology() {
  return (
    <ServicePage
      title="Information Technology"
      subtitle="Full-lifecycle IT services for the modern enterprise."
      offerings={OFFERINGS}
    />
  );
}
