import { Link } from 'react-router-dom';

export default function About() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-20">
      <h1 className="text-5xl font-semibold tracking-tightest">We move food, <span className="text-gradient">not paperwork.</span></h1>
      <p className="mt-6 text-lg text-muted">A third of all food is wasted while millions go hungry. The gap is not food, it is logistics. FoodBridge is a lightweight platform that connects the people who have surplus with the people who can collect it, in hours, not days.</p>
      <div className="mt-12 grid gap-4 sm:grid-cols-3">
        {[['Donors', 'Restaurants, caterers, households and events.'], ['Admins', 'Coordinators who review and dispatch.'], ['Agents', 'Volunteers and drivers who collect.']].map(([t, d]) => (
          <div key={t} className="hairline rounded-xl bg-card p-5"><h3 className="font-semibold">{t}</h3><p className="mt-1 text-sm text-muted">{d}</p></div>
        ))}
      </div>
      <Link to="/signup" className="mt-10 inline-flex h-11 items-center rounded-full bg-brand-gradient px-6 font-semibold text-brand-fg">Join FoodBridge</Link>
    </div>
  );
}
