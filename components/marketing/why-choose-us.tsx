"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, MessageSquare, BugPlay, Lightbulb, Bell, BarChart } from "lucide-react";
import { cn } from "@/lib/utils";

type FeatureType = "feedback" | "alerts" | "analysis" | "custom";

interface FeatureContent {
    title: string;
    icon: JSX.Element;
    formTitle: string;
    description: string;
    codeSnippet: string;
    color: string;
}

const featureContents: Record<FeatureType, FeatureContent> = {
    feedback: {
        title: "Customizable Feedback Components",
        icon: <MessageSquare className="h-5 w-5" />,
        formTitle: "Feedback Form",
        description: "Collect user feedback with customizable forms",
        codeSnippet: `<FeedbackForm
  theme="light"
  position="bottom-right"
/>`,
        color: "bg-blue-500",
    },
    alerts: {
        title: "Alerts and Notifications",
        icon: <Bell className="h-5 w-5" />,
        formTitle: "Notification Center",
        description: "Stay updated with real-time alerts",
        codeSnippet: `<AlertSystem
  channels={["email", "slack"]}
  frequency="realtime"
/>`,
        color: "bg-blue-500",
    },
    analysis: {
        title: "Real-Time Analysis",
        icon: <BarChart className="h-5 w-5" />,
        formTitle: "Analytics Dashboard",
        description: "Track and analyze feedback patterns",
        codeSnippet: `<AnalyticsDashboard
  metrics={["sentiment", "volume"]}
  interval="live"
/>`,
        color: "bg-red-500",
    },
    custom: {
        title: "Advanced Customization",
        icon: <Lightbulb className="h-5 w-5" />,
        formTitle: "Custom Configuration",
        description: "Effortlessly deploy with just 2 lines of code",
        codeSnippet: `<CustomFeedback
  config={yourConfig}
  branding={false}
/>`,
        color: "bg-orange-500",
    },
};

const FeatureBar = ({
    title,
    color = "bg-blue-500",
    delay = 0,
    isActive = false,
    onClick,
    icon,
}: {
    title: string;
    color?: string;
    delay?: number;
    isActive?: boolean;
    onClick?: () => void;
    icon: JSX.Element;
}) => (
    <motion.div
        initial={{ opacity: 0, x: -20 }}
        whileInView={{ opacity: 1, x: 0 }}
        whileHover={{ x: 10 }}
        transition={{ duration: 0.5, delay }}
        className={cn(
            "flex items-center space-x-4 cursor-pointer p-4 rounded-xl transition-colors",
            isActive ? "bg-gray-100 dark:bg-gray-800" : "hover:bg-gray-200 dark:hover:bg-gray-700"
        )}
        onClick={onClick}
    >
        <div className={cn("w-1 h-12", color)} />
        <div className="flex items-center space-x-3">
            <div
                className={cn(
                    "p-2 rounded-lg",
                    isActive ? "bg-gray-900 dark:bg-gray-50 text-white dark:text-black" : "bg-gray-100 dark:bg-gray-700"
                )}
            >
                {icon}
            </div>
            <h3 className="text-xl font-medium text-gray-900 dark:text-gray-100">{title}</h3>
        </div>
    </motion.div>
);

const CodeSnippet = ({ code }: { code: string }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.5 }}
        className="font-mono text-sm bg-gray-200 dark:bg-gray-800 rounded-lg p-4"
    >
        <pre className="text-blue-600 dark:text-blue-300">{code}</pre>
    </motion.div>
);

const FeedbackForm = ({ title }: { title: string }) => (
    <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        transition={{ duration: 0.5 }}
        className="bg-white dark:bg-gray-900 rounded-xl shadow-xl p-6 max-w-md"
    >
        <div className="flex justify-between items-center mb-6">
            <div className="flex space-x-2">
                <div className="w-3 h-3 rounded-full bg-red-500" />
                <div className="w-3 h-3 rounded-full bg-yellow-500" />
                <div className="w-3 h-3 rounded-full bg-green-500" />
            </div>
            <button className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                <X className="h-4 w-4" />
            </button>
        </div>

        <div className="space-y-4">
            <div className="p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors cursor-pointer flex items-center space-x-3">
                <div className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                    <MessageSquare className="h-4 w-4 text-gray-600 dark:text-gray-400" />
                </div>
                <div>
                    <h4 className="font-medium text-gray-900 dark:text-gray-100">{title}</h4>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Configure your settings</p>
                </div>
            </div>
        </div>

    </motion.div>
);

export function WhyChooseUs() {
    const [activeFeature, setActiveFeature] = useState<FeatureType>("feedback");

    const featureTypes: FeatureType[] = ["feedback", "alerts", "analysis", "custom"];

    const switchFeature = useCallback(() => {
        setActiveFeature((prevFeature) => {
            const currentIndex = featureTypes.indexOf(prevFeature);
            const nextIndex = (currentIndex + 1) % featureTypes.length;
            return featureTypes[nextIndex];
        });
    }, []);

    useEffect(() => {

        const intervalId = setInterval(switchFeature, 2000);
        return () => clearInterval(intervalId);

    }, []);

    const handleFeatureClick = (feature: FeatureType) => {
        setActiveFeature(feature);
    };

    return (
        <section className="py-24 overflow-hidden">
            <div className="container mx-auto px-4">
                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="text-center text-sm font-medium text-gray-600 dark:text-gray-400 mb-4"
                >
                    WHY CHOOSE US
                </motion.p>

                <motion.h2
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.1 }}
                    className="text-center text-4xl md:text-5xl font-bold text-gray-900 dark:text-gray-100 mb-16"
                >
                    Unlock the Full<br />Potential of Your Feedback
                </motion.h2>

                <div className="grid md:grid-cols-2 gap-12 items-center">
                    <div className="relative">
                        <motion.div
                            initial={{ opacity: 0, rotate: -5 }}
                            animate={{ opacity: 1, rotate: 0 }}
                            transition={{ duration: 0.5 }}
                            className="absolute inset-0 bg-gradient-to-br from-orange-100 to-orange-50 dark:from-orange-800 dark:to-orange-700 rounded-3xl transform -rotate-3"
                        />
                        <div className="relative">
                            <AnimatePresence mode="wait">
                                <FeedbackForm key={activeFeature} title={featureContents[activeFeature].formTitle} />
                            </AnimatePresence>
                            <div className="absolute top-1/2 right-0 transform translate-x-1/2 -translate-y-1/2">
                                <AnimatePresence mode="wait">
                                    <CodeSnippet key={activeFeature} code={featureContents[activeFeature].codeSnippet} />
                                </AnimatePresence>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-6">
                        {featureTypes.map((feature, index) => (
                            <FeatureBar
                                key={feature}
                                title={featureContents[feature].title}
                                color={featureContents[feature].color}
                                delay={index * 0.1}
                                isActive={activeFeature === feature}
                                onClick={() => handleFeatureClick(feature)}
                                icon={featureContents[feature].icon}
                            />
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
