'use client'
import { DownloadIcon, FilterIcon, TrendingUpIcon } from "lucide-react";
import { motion } from "framer-motion";
import Container from "../global/container";
import { Button } from "../ui/button";
import { MagicCard } from "../ui/magic-card";

const campaignsData = [
  { name: "Sales", status: "Active", reach: "45K", roi: "+32%" },
  { name: "Emails", status: "Done", reach: "28K", roi: "+18%" },
  { name: "Ads", status: "Active", reach: "62K", roi: "+45%" },
];

const audienceMetrics = [
  { channel: "Social", users: "32K", sessions: "45K", rate: "3.2%" },
  { channel: "Email", users: "28K", sessions: "36K", rate: "4.5%" },
  { channel: "Direct", users: "15K", sessions: "22K", rate: "5.1%" },
];

const Analysis = () => {
  return (
    <div className="relative flex flex-col items-center justify-center w-full py-20">
      {/* Title Section */}
      <Container>
        <motion.div
          className="flex flex-col items-center text-center max-w-3xl mx-auto mb-16"
          initial={{ opacity: 0, y: -20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <h2 className="text-2xl md:text-4xl lg:text-5xl font-heading font-medium leading-snug">
            Intelligent Marketing <br />
            <span className="font-subheading italic">Dashboard</span>
          </h2>
          <p className="text-base md:text-lg text-accent-foreground/80 mt-4">
            Gain detailed insights into your marketing performance and campaign metrics with our advanced analytics tools.
          </p>
        </motion.div>
      </Container>

      {/* Cards Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative w-full">
        <AnalyticsCard
          title="Campaign Insights"
          description="Track your campaign performance with data-driven insights."
          metricValue="$12,834"
          metricChange="+25% from last month"
          metricChangeType="positive"
          data={campaignsData}
          columns={["Campaign", "Status", "Reach", "ROI"]}
        />

        <AnalyticsCard
          title="Audience Metrics"
          description="Understand your audience behavior and engagement patterns."
          metricValue="84,392"
          metricChange="+12% engagement rate"
          metricChangeType="positive"
          data={audienceMetrics}
          columns={["Channel", "Users", "Sessions", "Conv. Rate"]}
        />
      </div>
    </div>
  );
};

export default Analysis;

/**
 * AnalyticsCard Component
 * Reusable component for displaying an analytics card
 */
const AnalyticsCard = ({
  title,
  description,
  metricValue,
  metricChange,
  metricChangeType,
  data,
  columns,
}: {
  title: string;
  description: string;
  metricValue: string;
  metricChange: string;
  metricChangeType: "positive" | "negative";
  data: Array<Record<string, string>>;
  columns: string[];
}) => {
  return (
    <Container delay={0.2}>
      <motion.div
        className="rounded-2xl bg-background/40 relative border border-border/50"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
      >
        <MagicCard
          gradientFrom="#38bdf8"
          gradientTo="#3b82f6"
          gradientColor="rgba(59,130,246,0.1)"
          className="p-4 lg:p-8 w-full overflow-hidden"
        >
          <div className="space-y-4">
            {/* Card Title and Description */}
            <h3 className="text-xl font-semibold">{title}</h3>
            <p className="text-sm text-muted-foreground">{description}</p>

            {/* Metric Display */}
            <div className="flex justify-between items-baseline">
              <div>
                <div className="text-3xl font-semibold">{metricValue}</div>
                <div
                  className={`text-sm flex items-center gap-1 mt-2 ${
                    metricChangeType === "positive" ? "text-green-500" : "text-red-500"
                  }`}
                >
                  <TrendingUpIcon className="w-4 h-4" />
                  {metricChange}
                </div>
              </div>
              <div className="flex gap-2">
                <Button size="icon" variant="ghost">
                  <FilterIcon className="w-5 h-5" />
                </Button>
                <Button size="icon" variant="ghost">
                  <DownloadIcon className="w-5 h-5" />
                </Button>
              </div>
            </div>

            {/* Data Table */}
            <div className="space-y-2">
              <div className="grid grid-cols-4 text-sm text-muted-foreground py-2">
                {columns.map((column, index) => (
                  <div key={index}>{column}</div>
                ))}
              </div>
              {data.map((row, index) => (
                <div
                  key={index}
                  className="grid grid-cols-4 text-sm py-2 border-t border-border/50"
                >
                  {Object.values(row).map((value, idx) => (
                    <div key={idx} className={idx === columns.length - 1 ? "font-semibold" : ""}>
                      {value}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </MagicCard>
      </motion.div>
    </Container>
  );
};
