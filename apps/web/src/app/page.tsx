import { ArrowRight, ArrowUpRight, ChartNoAxesCombined, SlidersHorizontal, Wallet, BookOpen, ScanLine } from "lucide-react";
import Link from "next/link";

import { MarketingPage } from "@/components/marketing-page";
import { WorldClock } from "@/components/world-clock";
import { PlannerPreview } from "@/components/planner-preview";
import "./home.css";

const tools = [
  { name: "Markets", href: "/app/monitors", icon: ChartNoAxesCombined, detail: "Compare price moves and confirmed trends across asset classes. Check when each source last updated." },
  { name: "Portfolio", href: "/app/portfolio", icon: Wallet, detail: "See how much of your portfolio sits in one holding, sector or country." },
  { name: "Plan", href: "#planner", icon: SlidersHorizontal, detail: "Change your monthly contribution or timeline and see what it means for your goal." },
  { name: "Learn", href: "/app/learn", icon: BookOpen, detail: "Work through short lessons and interactive labs on risk, drawdowns and market signals." },
];

export default function Home() {
  return (
    <MarketingPage>
      <div className="home">
        <WorldClock>
          <div className="intro">
            <h1>Your finances,<br /><em>in focus.</em></h1>
            <p>Explore global markets, track your portfolio and see how your plans add up in one workspace.</p>
            <div className="intro-links">
              <Link className="action" href="/app" prefetch={false}>Open workspace <ArrowRight size={18} /></Link>
              <a className="try-link" href="#planner"><SlidersHorizontal size={17} /> Try the planner</a>
            </div>
          </div>
        </WorldClock>

        <section id="product" className="frame home-section">
          <div>
            <h2>From global markets<br />to <em>your goals.</em></h2>
            <Link href="/app" className="text-link" prefetch={false}><ScanLine size={18} /> Open overview <ArrowRight size={16} /></Link>
          </div>
          <div className="tool-list">
            {tools.map(({ name, href, icon: Icon, detail }) => (
              <Link key={name} href={href} prefetch={false}>
                <Icon aria-hidden="true" />
                <div><h3>{name}</h3><p>{detail}</p></div>
                <ArrowUpRight size={19} />
              </Link>
            ))}
          </div>
        </section>
        <PlannerPreview />
        <section id="security" className="frame home-section">
          <div>
            <h2>Your data stays<br /><em>in your hands.</em></h2>
            <Link href="/privacy" className="text-link">Read our privacy policy <ArrowRight size={16} /></Link>
          </div>
          <div className="trust-list">
            <div><h3>Account access</h3><p>Signing in identifies you. Ownership checks restrict access to the portfolios and watchlists you create.</p></div>
            <div><h3>Sources and assumptions</h3><p>Check provider timestamps and coverage gaps in Markets. Review the inputs behind each planning scenario.</p></div>
            <div><h3>Research only</h3><p>Aperture does not place trades, connect to a brokerage or provide personalized investment advice.</p></div>
          </div>
        </section>
      </div>
    </MarketingPage>
  );
}
