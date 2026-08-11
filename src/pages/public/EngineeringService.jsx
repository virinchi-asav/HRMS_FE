import ServicePage from "../../components/ServicePage";

const OFFERINGS = [
  { title: "Product Engineering", description: "Concept-to-launch product design and engineering.", icon: "bi-gear-wide-connected" },
  { title: "CAD/CAM Services", description: "Precision design and manufacturing engineering support.", icon: "bi-vector-pen" },
  { title: "3D Scanning & Certification", description: "Reverse engineering and product certification services.", icon: "bi-badge-3d" },
  { title: "Lifecycle Support", description: "Sustaining engineering and product lifecycle management.", icon: "bi-arrow-clockwise" },
];

export default function EngineeringService() {
  return (
    <ServicePage
      title="Engineering Services"
      subtitle="Product engineering and lifecycle support at scale."
      offerings={OFFERINGS}
    />
  );
}
