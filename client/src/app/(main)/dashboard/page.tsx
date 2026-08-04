import { CalendarPanel } from "./_components/overview/calendar-panel";
import { FocusCard } from "./_components/overview/focus-card";
import { GreetingHeader } from "./_components/overview/greeting-header";
import { ProjectsSection } from "./_components/overview/projects-section";
import { QuickActions } from "./_components/overview/quick-actions";
import { QuoteCard } from "./_components/overview/quote-card";
import { RecentNotesCard } from "./_components/overview/recent-notes-card";
import { SummaryCards } from "./_components/overview/summary-cards";
import { TasksSection } from "./_components/overview/tasks-section";
import { WeeklySummaryCard } from "./_components/overview/weekly-summary-card";

export default function DashboardPage() {
  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <section className="lg:col-span-9">
        <div className="flex flex-col gap-6">
          <GreetingHeader />
          <SummaryCards />
          <TasksSection />
          <ProjectsSection />
          <QuickActions />
          <QuoteCard />
        </div>
      </section>

      <section className="flex flex-col gap-6 lg:col-span-3">
        <CalendarPanel />
        <FocusCard />
        <RecentNotesCard />
        <WeeklySummaryCard />
      </section>
    </div>
  );
}
