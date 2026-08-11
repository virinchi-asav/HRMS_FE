import ServicePage from "../../components/ServicePage";

const OFFERINGS = [
  { title: "Internet of Things", description: "Connected device platforms and edge-to-cloud IoT solutions.", icon: "bi-cpu" },
  { title: "Robotic Process Automation", description: "Automating repetitive business processes end-to-end.", icon: "bi-robot" },
  { title: "Technology Modernization", description: "Legacy system re-platforming and modernization.", icon: "bi-arrow-repeat" },
  { title: "AI & Machine Learning", description: "Predictive analytics and intelligent automation.", icon: "bi-lightbulb" },
];

export default function DigitalServices() {
  return (
    <ServicePage
      title="Digital Services"
      subtitle="IoT, automation, and modernization for the connected enterprise."
      offerings={OFFERINGS}
    />
  );
}
