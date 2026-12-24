import { jsonForScript } from "@/lib/security/json";

export default function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: jsonForScript(data),
      }}
    />
  );
}
