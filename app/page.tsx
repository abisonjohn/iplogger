import { CreateLinkForm } from "@/components/CreateLinkForm";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-10 px-6 py-16">
      <header className="grid gap-4">
        <p className="text-sm uppercase tracking-[0.25em] text-emerald-300">
          IP Logger
        </p>
        <h1 className="text-4xl font-semibold tracking-tight md:text-5xl">
          Track WhatsApp preview links and watch clicks live.
        </h1>
        <p className="max-w-2xl text-lg leading-8 text-emerald-100/70">
          Generate a shareable URL with Open Graph tags so WhatsApp can render a
          preview. Preview fetches from messaging crawlers and real taps are
          logged separately, with IP, location, and source streamed to a private
          monitor page.
        </p>
      </header>
      <section className="rounded-3xl border border-white/10 bg-black/20 p-6 shadow-2xl shadow-emerald-950/40 md:p-8">
        <CreateLinkForm />
      </section>
      <ul className="grid gap-3 text-sm text-emerald-100/60 md:grid-cols-3">
        <li>WhatsApp crawler hits are tagged as previews.</li>
        <li>Human taps redirect to your destination URL.</li>
        <li>Monitor URL is secret — do not share it in the chat.</li>
      </ul>
    </main>
  );
}
