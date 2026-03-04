import StatCard from "../components/StatCard";

export default function Dashboard() {
  return (
    <div className="container">
      <h2>Welcome Admin 👋</h2>
      <div className="grid">
        <StatCard title="Students" value="120" />
        <StatCard title="Professors" value="25" />
        <StatCard title="Exams" value="40" />
        <StatCard title="Attack Attempts" value="12" />
      </div>
    </div>
  );
}