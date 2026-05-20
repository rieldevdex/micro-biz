import Link from "next/link";
import {
  Sprout,
  Calculator,
  Boxes,
  Sparkles,
  Heart,
  TrendingUp,
  ShoppingCart,
  ArrowRight,
  CheckCircle2,
  LineChart,
  Megaphone,
} from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-white to-brand-50/40">
      {/* Nav */}
      <header className="max-w-6xl mx-auto px-5 py-5 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-brand-500 text-white grid place-items-center shadow-soft">
            <Sprout className="w-5 h-5" />
          </div>
          <div>
            <div className="font-bold leading-tight">MicroBiz</div>
            <div className="text-[11px] text-ink-500 leading-tight">Growth Lab</div>
          </div>
        </Link>
        <nav className="hidden sm:flex items-center gap-6 text-sm text-ink-600">
          <a href="#problem" className="hover:text-ink-900">Problem</a>
          <a href="#features" className="hover:text-ink-900">Features</a>
          <a href="#impact" className="hover:text-ink-900">Impact</a>
          <a href="#about" className="hover:text-ink-900">About</a>
        </nav>
        <Link href="/dashboard" className="btn-primary">
          Open Demo Workspace
          <ArrowRight className="w-4 h-4" />
        </Link>
      </header>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-5 pt-10 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div>
            <div className="inline-flex items-center gap-2 chip bg-brand-100 text-brand-700">
              <Sparkles className="w-3.5 h-3.5" />
              Built by a Grade 11 student · for student founders
            </div>
            <h1 className="mt-5 text-4xl sm:text-5xl font-bold tracking-tight text-ink-900 leading-[1.1]">
              Run your student business
              <br />
              <span className="text-brand-600">like a real startup.</span>
            </h1>
            <p className="mt-5 text-lg text-ink-600 max-w-xl">
              MicroBiz Growth Lab helps clubs, fundraising teams, and young
              local sellers in Vietnam track <strong>pricing</strong>,{" "}
              <strong>cost of goods</strong>, <strong>inventory</strong>,{" "}
              <strong>orders</strong>, and <strong>campaign impact</strong> —
              all in one clean dashboard.
            </p>
            <div className="mt-7 flex flex-col sm:flex-row gap-3">
              <Link href="/dashboard" className="btn-primary px-5 py-3 text-base">
                Try the demo
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a href="#features" className="btn-secondary px-5 py-3 text-base">
                See features
              </a>
            </div>
            <div className="mt-6 flex items-center gap-5 text-xs text-ink-500">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-brand-500" />
                No signup required
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-brand-500" />
                Realistic VND demo data
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-brand-500" />
                Works offline
              </span>
            </div>
          </div>

          {/* Hero mock card */}
          <div className="relative">
            <div className="absolute -inset-6 bg-brand-200/30 rounded-[32px] blur-2xl" />
            <div className="relative card p-5">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs text-ink-500 font-medium">Workspace</div>
                  <div className="font-semibold">Lớp 11A2 — Charity Booth</div>
                </div>
                <div className="chip bg-rose-100 text-rose-700">
                  <Heart className="w-3 h-3" /> 50% to charity
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 mt-5">
                <KpiPreview label="Revenue" value="814.000 ₫" tone="text-brand-600" />
                <KpiPreview label="Profit" value="432.200 ₫" tone="text-emerald-600" />
                <KpiPreview label="Margin" value="53.1%" tone="text-emerald-600" />
                <KpiPreview label="Orders" value="13" tone="text-ink-800" />
              </div>
              <div className="mt-5 rounded-2xl bg-amber-50 border border-amber-200 p-3 flex items-start gap-2">
                <div className="mt-1 w-2 h-2 rounded-full bg-amber-500" />
                <div className="text-sm">
                  <div className="font-semibold">Handmade keychains: strong sales, thin margin</div>
                  <div className="text-ink-600">
                    10 units sold for 250k in revenue, but only a 24% margin. Bundle them with a drink or trim a material cost.
                  </div>
                </div>
              </div>
              <div className="mt-3 rounded-2xl bg-sky-50 border border-sky-200 p-3 flex items-start gap-2">
                <div className="mt-1 w-2 h-2 rounded-full bg-sky-500" />
                <div className="text-sm">
                  <div className="font-semibold">Bracelet production capped at 12 units</div>
                  <div className="text-ink-600">
                    Bracelet cord is the limiting material. Restock before scaling bracelet sales.
                  </div>
                </div>
              </div>
              <div className="mt-3 rounded-2xl bg-emerald-50 border border-emerald-200 p-3 flex items-start gap-2">
                <div className="mt-1 w-2 h-2 rounded-full bg-emerald-500" />
                <div className="text-sm">
                  <div className="font-semibold">You are profitable</div>
                  <div className="text-ink-600">
                    13 orders · 432.2k profit · 53% margin · break-even achieved.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Problem */}
      <section id="problem" className="max-w-6xl mx-auto px-5 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-brand-600">
              The problem
            </div>
            <h2 className="mt-2 text-3xl font-bold text-ink-900">
              Student founders make decisions in the dark.
            </h2>
            <p className="mt-4 text-ink-600">
              School clubs, charity booths, and young Vietnamese entrepreneurs
              run real businesses — but they track everything on paper, in
              messy spreadsheets, or in their head. They don&apos;t know their
              real margin. They run out of cups mid-event. They &quot;feel&quot; like the
              campaign worked, but can&apos;t prove it.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <ProblemCard text="No idea what their real profit margin is" />
            <ProblemCard text="Sell out of materials at the worst moment" />
            <ProblemCard text="Can't tell which product actually makes money" />
            <ProblemCard text="No clean report to show the school or sponsors" />
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="bg-ink-50/60 border-y border-ink-100">
        <div className="max-w-6xl mx-auto px-5 py-20">
          <div className="text-center max-w-2xl mx-auto">
            <div className="text-xs font-semibold uppercase tracking-wider text-brand-600">
              The solution
            </div>
            <h2 className="mt-2 text-3xl font-bold text-ink-900">
              A startup-grade dashboard, sized for a school booth.
            </h2>
            <p className="mt-4 text-ink-600">
              MicroBiz Growth Lab turns messy notebooks into clean business
              decisions. Every feature is designed for clubs and student
              founders running real campaigns.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-12">
            <Feature
              icon={<LineChart className="w-5 h-5" />}
              title="Live business dashboard"
              text="Revenue, cost, profit, margin, best-selling product — updated automatically as orders come in."
            />
            <Feature
              icon={<Calculator className="w-5 h-5" />}
              title="Cost calculator"
              text="Build a product from ingredients. See unit cost, profit, margin, recommended price, and break-even."
            />
            <Feature
              icon={<Boxes className="w-5 h-5" />}
              title="Inventory with real constraints"
              text="50 plastic cups cap drink sales at 50 total units. We surface the exact bottleneck before you sell out."
            />
            <Feature
              icon={<ShoppingCart className="w-5 h-5" />}
              title="Order tracking"
              text="Log orders with payment + status. Stock and revenue update live. Perfect for booth shifts."
            />
            <Feature
              icon={<Megaphone className="w-5 h-5" />}
              title="Campaign mode"
              text="Run a Charity Sale Week or School Fair as a tracked campaign with goals and donation pledges."
            />
            <Feature
              icon={<Sparkles className="w-5 h-5" />}
              title="AI-style assistant"
              text="Rule-based insights: low margin warnings, restock alerts, bundling tips, profitability nudges."
            />
          </div>
        </div>
      </section>

      {/* Impact */}
      <section id="impact" className="max-w-6xl mx-auto px-5 py-20">
        <div className="text-center max-w-2xl mx-auto">
          <div className="text-xs font-semibold uppercase tracking-wider text-rose-600">
            Impact metrics
          </div>
          <h2 className="mt-2 text-3xl font-bold text-ink-900">
            Built for social entrepreneurship.
          </h2>
          <p className="mt-4 text-ink-600">
            Every workspace can pledge a % of profit to a cause. The dashboard
            tracks the real-time donation amount as orders are made — so impact
            isn&apos;t a guess at the end of the event.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-10">
          <ImpactStat
            value="54.5%"
            label="Charity campaign margin"
            sub="healthy mix — drinks carry the thinner-margin handmade items"
          />
          <ImpactStat
            value="102.700 ₫"
            label="Pledged to charity"
            sub="50% of charity-campaign profit, computed live from real orders"
          />
          <ImpactStat
            value="9"
            label="Customers served"
            sub="across 10 booth orders during Charity Sale Week"
          />
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-5xl mx-auto px-5 pb-24">
        <div className="card p-10 text-center bg-gradient-to-br from-brand-500 to-brand-700 text-white border-brand-700">
          <h2 className="text-3xl font-bold">
            Open the demo. See your business in 30 seconds.
          </h2>
          <p className="mt-3 text-brand-100 max-w-xl mx-auto">
            Pre-loaded with a Vietnamese charity campaign, real products, real
            inventory limits, and a rule-based business assistant.
          </p>
          <div className="mt-6">
            <Link
              href="/dashboard"
              className="btn bg-white text-brand-700 hover:bg-brand-50 px-6 py-3 text-base font-semibold"
            >
              Open Demo Workspace
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* About / founder */}
      <section id="about" className="border-t border-ink-100 bg-ink-50/40">
        <div className="max-w-5xl mx-auto px-5 py-14 grid grid-cols-1 sm:grid-cols-3 gap-8">
          <div className="sm:col-span-2">
            <div className="text-xs font-semibold uppercase tracking-wider text-brand-600">
              Why this project
            </div>
            <h3 className="mt-2 text-2xl font-bold text-ink-900">
              Built by a Vietnamese student, for student founders.
            </h3>
            <p className="mt-3 text-ink-700 text-sm leading-relaxed">
              I&apos;m a Grade 11 student from Hanoi. I&apos;ve seen friends
              run charity booths, sell handmade keychains, and host school
              fairs — and watched them lose money because nobody ever taught
              them about <strong>profit margin</strong>,{" "}
              <strong>break-even</strong>, or <strong>inventory bottlenecks</strong>.
              MicroBiz Growth Lab is the tool I wish they&apos;d had: a clean
              dashboard that turns booth chaos into business decisions, and
              produces a portfolio-grade report at the end.
            </p>
            <p className="mt-3 text-ink-700 text-sm leading-relaxed">
              The whole MVP runs in your browser — no signup, no server, no
              cost — so any student can open it on a Chromebook and try it in
              under a minute. Built as part of my application to{" "}
              <strong>RMIT Vietnam</strong>.
            </p>
          </div>
          <div className="card p-5 bg-white">
            <div className="text-xs uppercase tracking-wider text-ink-500 font-semibold">
              For pilot teams
            </div>
            <div className="mt-2 text-sm text-ink-800 font-semibold">
              Running a school booth this term?
            </div>
            <p className="text-sm text-ink-600 mt-1">
              I&apos;m looking for 2-3 student clubs to pilot the app on a
              real campaign and share feedback. The pilot is free.
            </p>
            <Link
              href="/dashboard"
              className="btn-primary mt-3 w-full justify-center"
            >
              Open the demo
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      <footer className="max-w-6xl mx-auto px-5 py-8 text-xs text-ink-500 flex flex-col sm:flex-row items-center justify-between gap-2">
        <div>© {new Date().getFullYear()} MicroBiz Growth Lab · Student portfolio project</div>
        <div className="flex items-center gap-1">
          <TrendingUp className="w-3.5 h-3.5 text-brand-500" />
          Built for the RMIT Vietnam scholarship application
        </div>
      </footer>
    </div>
  );
}

function KpiPreview({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: string;
}) {
  return (
    <div className="rounded-xl border border-ink-100 p-3 bg-white">
      <div className="text-[11px] uppercase tracking-wide text-ink-500 font-semibold">
        {label}
      </div>
      <div className={`text-lg font-bold mt-0.5 ${tone}`}>{value}</div>
    </div>
  );
}

function ProblemCard({ text }: { text: string }) {
  return (
    <div className="card p-4 flex items-start gap-3">
      <div className="w-2 h-2 rounded-full bg-rose-500 mt-2" />
      <div className="text-sm text-ink-800 font-medium">{text}</div>
    </div>
  );
}

function Feature({
  icon,
  title,
  text,
}: {
  icon: React.ReactNode;
  title: string;
  text: string;
}) {
  return (
    <div className="card p-5">
      <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 grid place-items-center">
        {icon}
      </div>
      <div className="mt-3 font-semibold text-ink-900">{title}</div>
      <div className="text-sm text-ink-600 mt-1">{text}</div>
    </div>
  );
}

function ImpactStat({
  value,
  label,
  sub,
}: {
  value: string;
  label: string;
  sub: string;
}) {
  return (
    <div className="card p-6 text-center">
      <div className="text-3xl font-bold text-ink-900">{value}</div>
      <div className="font-semibold text-ink-900 mt-1">{label}</div>
      <div className="text-xs text-ink-500 mt-1">{sub}</div>
    </div>
  );
}
