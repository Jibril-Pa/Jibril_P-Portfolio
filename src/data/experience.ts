export type Role = {
  title: string;
  org: string;
  period: string;
  summary: string;
};

// Everything here is from public/resume.pdf. The older résumé also had Undergraduate Lab
// Assistant at UTSA (Oct 2024 on), which the current one drops.
export const roles: Role[] = [
  {
    title: "AI Automation and Software Engineer",
    org: "Mannapov LLC",
    period: "Jan 2026 – Present",
    summary:
      "Built a Python and SQL application that checks 20,000+ purchased devices against each vendor's written return policy. It recovered $900K+ in vendor credits in 5 months and saved the purchasing team 4 hours a day. Also built the evidence repository behind the return claims, the access and data-retention controls around it, and a database tracker with dashboards that replaced a return-tracking Excel workbook.",
  },
  {
    title: "Information Security Intern",
    org: "H-E-B Digital Security",
    period: "May – Jul 2024",
    summary:
      "Helped connect about 1,000 systems' Rapid7 vulnerability data to Brinqa, led 8 interns building an integration that routes Splunk alerts into Jira tickets, consolidated 77,000+ indicators of compromise into a central repository, and restored 50+ Windows endpoints during the July 2024 CrowdStrike outage.",
  },
  {
    title: "Information Technology Intern",
    org: "Boerne Independent School District",
    period: "2022",
    summary:
      "Configured and hardened 30+ desktops and laptops before deployment, deployed endpoint software to 50+ Windows and Linux systems, and resolved 15+ networking, hardware and operating system tickets a week.",
  },
];
