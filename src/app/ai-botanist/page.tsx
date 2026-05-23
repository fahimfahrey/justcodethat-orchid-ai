import { AiBotanistForm } from "@/components/ai-botanist-form";

export const metadata = { title: "AI Botanist" };

export default function AIBotanistPage() {
  return (
    <div className="page">
      <p className="page__lede">
        Describe a leaf, a smell, a slow change. The botanist reads patterns
        across a million orchids and answers in plain language.
      </p>
      <AiBotanistForm />
    </div>
  );
}
